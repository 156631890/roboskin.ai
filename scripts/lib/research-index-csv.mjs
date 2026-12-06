// Read the CSV produced by serializeResearchIndexCsv, including multiline cells.
export function parseCsv(csv) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < csv.length; index++) {
    const char = csv[index];
    if (char === '"') {
      if (quoted && csv[index + 1] === '"') {
        cell += '"';
        index++;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && csv[index + 1] === '\n') index++;
      if (row.length || cell.length) rows.push([...row, cell]);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error('Unclosed quoted research-index CSV cell');
  if (row.length || cell.length) rows.push([...row, cell]);
  const [columns, ...records] = rows;
  return records.map((cells) => {
    if (cells.length !== columns.length) throw new Error('Research-index CSV row width differs from header');
    return Object.fromEntries(columns.map((column, index) => [column, cells[index]]));
  });
}
