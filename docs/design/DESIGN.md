# RoboSkin visual system

Design goal, 20 December 2026. Let an engineer reach a relevant comparison, download or primary source from the first screen. Keep existing pages, evidence, attribution, consent and search contracts.

## Layout

Use the pressure pattern itself as the visual identity. A blue fingerprint symbol and a blue silicone pad connect the header with the concept illustration. Put the two research tasks next to the subject. A full, structured directory link follows each task. Latest research comes before the broader reading map.

```
[mark  RoboSkin.ai]   Sensors   Datasets   Research   Resources   Topics    [Search]  [Paid reports]
[research context                ]      [articulated fingertip                      ]
[title                           ]      [                                           ]
[summary                         ]      [contact with a deforming sensor grid       ]
[compare sensors] [find datasets]       [                                  credit   ]
[sensors + count]        [datasets + count]        [research + count]        [benchmarks + count]
[latest research                                              ]     [view library   ]
```

On smaller screens put the first actions before the illustration. The art remains full width. Group destinations in pairs and keep the logo, search and menu on one line. Use a single left edge for headline, actions, reading links and main sections. Keep the reading column narrower than the comparison space. The design uses our existing evidence and usable links in place of decorative dashboards or simulated readings.

## Components

- White #ffffff, ice #f5f8fc, ink #101c31, supporting text #40516a, cobalt #164dd9, dividers #dce4ef. Color helps people recognize an action. Filmed material and code samples can retain dark surfaces with their own text colors.
- Manrope for UI, body and display. Reserve IBM Plex Mono for identifiers, technical metadata, code and keyboard shortcuts. Large, compact display headings, 16–18 px reading copy, 14 px or greater for ordinary table data and short navigation text.
- An 8 px spacing rhythm with 4 px small adjustments. Use rounded corners for controls and media. Thin separators and aligned columns keep dense data easy to scan. Avoid nested floating panels and ambient animation.
- The primary navigation collapses at 1100 px. Give controls a 44 px target where possible. Retain strong visible focus, keyboard dismissal and focus return. Reflow the home composition and record tables on narrow displays. Keep real table headers, link targets and document order.
- Search and filters need a usable initial state, a clear empty state, a route back and keyboard access. Do not send search strings to third parties. Preserve download feedback, explicit consent, contact and billing states. Do not autoplay the film. Respect reduced motion.
- Aim for 4.5:1 body contrast and 3:1 focus and large type contrast. Inspect phone, tablet and desktop browser captures as well as the production build. Check deep links with JavaScript off, and filtering, export, keyboard navigation and form controls with JavaScript on. Do not submit real inquiries, purchases or test analytics.

## Directories and reading

The library search opens from the header or Control / Command + K. It fetches a static catalog once per session in the mounted header. The browser matches titles, routes, sensor principles and dataset device names locally. A failed catalog fetch leaves quick links and a retry action. At build time the export check compares its page destinations with the sitemap and its individual records with HTML anchors.

When a user follows an individual record link that conflicts with their current filters, clear the filters and retain the selected datasets. Keep the evidence in the HTML and use native disclosure controls. Put all details below the record name on narrower screens. Show the comparison on request. Align the same attributes across the selected datasets on a wider screen and put their values together under each attribute on phones. The CSV always exports the selected records independently of the active filter.

On long pages, place the section list and a return link in the desktop gutter or in the mobile header. Use actual heading targets so the page and the list stay in sync. Without JavaScript, expose the footer menu, downloadable resources, direct anchors, disclosure controls and all records. Omit JavaScript-only filters and copy buttons from Markdown. Keep the original authors, source links, inspection dates and limitations.
