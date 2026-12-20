/** @typedef {[string, string, string, string?]} LibraryEntry */

/** @param {unknown} value @returns {value is LibraryEntry[]} */
export function isLibraryCatalog(value) {
  if (!Array.isArray(value) || !value.length) return false;
  const paths = new Set();
  for (const entry of value) {
    if (!Array.isArray(entry) || entry.length < 3 || entry.length > 4 ||
        !entry.every((field) => typeof field === 'string' && field.trim().length)) return false;
    const [path] = entry;
    if (!/^\/(?!\/)[a-z0-9./-]*(?:#[a-z0-9-]+)?$/i.test(path) ||
        path.includes('..') || paths.has(path)) return false;
    paths.add(path);
  }
  return true;
}

/** @param {string} value */
export function normalizeQuery(value) {
  return value.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '');
}

/** @param {string} query @param {LibraryEntry[]} entries */
export function searchLibrary(query, entries) {
  const terms = query.trim().split(/\s+/).map(normalizeQuery).filter(Boolean);
  if (!terms.length) return [];
  const phrase = terms.join('');
  return entries.flatMap((entry) => {
    const [href, title, kind, tags = ''] = entry;
    const heading = normalizeQuery(title);
    const fields = [heading, normalizeQuery(href), normalizeQuery(kind), normalizeQuery(tags)];
    if (!terms.every((term) => fields.some((field) => field.includes(term)))) return [];
    const score = heading === phrase ? 0 : heading.startsWith(phrase) ? 1 :
      heading.includes(phrase) ? 2 : terms.every((term) => heading.includes(term)) ? 3 : 4;
    return [{ score, entry }];
  }).sort((a, b) => a.score - b.score || a.entry[1].length - b.entry[1].length).map(({ entry }) => entry);
}
