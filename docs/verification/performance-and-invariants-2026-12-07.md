# RoboSkin performance and invariant checks

Baseline: `94c96e9054522e975c4d74f0db8161d873af065f`. The baseline tracks 981 files. The 390 tracked paths in `src`, `scripts` and `tests` contain 75,599 lines, including embedded editorial content and local font assets. Two tracked root build transcripts were disposable. A commit-message search on main found 68 non-merge repair candidates among 427 non-merge commits. This heuristic can miss repairs and can include ordinary feature work.

## Verified properties

| Scope | Invariant or counterexample | Check |
| --- | --- | --- |
| Knowledge graph | Permuting records with unique identities does not affect graph validity. | Deterministic rotations of all four collections and reversal of edge order. |
| Relation vocabulary | The cardinality of a set of names alone does not prove each name occurred once. Appending a second copy of an existing definition preserved the original cardinality and passed the old check. | Duplicate each actual relation in turn. Require rejection. |
| Review dates | A string such as 2025-02-29 fits the old pattern. A canonical review date must denote an actual day. | Valid and invalid leap days, dates beyond the last day of a month, and month 13. |
| Agent Markdown, related to aa785d2 | Both `datasets.html` and `datasets/index.html` can declare the same public canonical and resolve to `datasets.md`. The previous generator wrote both and silently kept one. | Three slugs exercise the collision. The previous output remains readable after rejection. |
| News sitemap, related to 66dad7e | A post is eligible on the closed interval from its UTC publication midnight through the instant 48 hours later. Publication time determines eligibility, and source order is preserved. | 48 clock positions straddling boundaries across a year change, plus the existing rendered XML test. |

## Arguments for the changed algorithms

An edge key is the decimal length of the source followed by a colon and the source, then the decimal length of the relation followed by a colon and the relation, then the destination. Reading the lengths determines the boundaries even if the fields contain colons or pipes. Equal keys therefore imply equal source, relation and destination. The index stores the first edge under that key and rejects additional matches. For an edge in the indexed graph, lookup returns the same first match a scan would return. The inventory check's edge lookups go from O(E × R) scans to O(E + R) average time for E graph edges and R required relations, assuming average constant-time map operations and bounded key lengths.

After processing each edge, the count for its relation increases by one. All other counts stay the same. Inductively, at the end of the pass each count equals an independent filter's cardinality, and summing counts across distinct relation types gives the corresponding group total.

The Markdown generator checks each resolved destination before recording it. Starting from an empty map, insertion only at a fresh key maintains a unique mapping for every accepted source path. A collision throws during collection, before the previous output is removed. This applies to exact resolved path strings on the export filesystem. The write phase still requires a working filesystem.

These are scoped correctness arguments and property tests. The remaining repair inventory and sitewide performance targets require additional evidence.

## Local performance measurement

The old and new builders produced deeply equal graph objects (203 entities, 622 edges). On Node 24.22.3, after warming both validators, an alternating benchmark of seven groups of 200 validations per implementation gave medians of 2.973 ms before and 1.216 ms after per validation, about 2.44× faster. Module loading, HTML rendering, client interactions and network latency were outside the measurement. The repository's deployment target is Node 22, so CI and deployment measurements are separate from this local result.
