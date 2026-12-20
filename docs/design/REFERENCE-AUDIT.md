# RoboSkin interface review

Reviewed 20 December 2026 against the production code at `2f1f6d1`. This is an internal design review. References below are our own pages and assets. No external layouts, fonts or images were copied.

| Observed page | Reader task | What worked | Problem to address |
| --- | --- | --- | --- |
| [Home](https://roboskin.ai/) | Choose an instrument or a dataset | The fingertip makes touch concrete. Real counts and source links give readers a starting point. | At 390 × 844 the primary button starts around y=800 and the two most useful routes sit inside a paragraph. Three different introductory labels compete with the headline. |
| [Sensor comparison](https://roboskin.ai/sensors) | Shortlist by grasp or slip, then read measurement conditions | Task filter and per-channel evidence are useful in combination. | On desktop the large image and links push the first action below the fold. The wide table loses context when panning on a phone. |
| [Dataset directory](https://roboskin.ai/datasets) | Find a name, compare files and licenses, export | Selection survives filtering, so two different searches can feed one CSV. | At 1440 × 900 the explorer starts about 7,282 px down. An unfiltered table adds much more scrolling. |
| [Index](https://roboskin.ai/research-index) | Look up a paper and cite the right edition | Real links, filtering and versioned exports. | Too many actions compete with the search field. |
| [Optical sensor guide](https://roboskin.ai/guides/gelsight-vs-digit) | Get a price or download a protocol | Good links, review notes and citations. | Multi-date revision notes precede the first action. Small grey body text and capitalized labels are tiring on long pages. |

The comparison and direct-navigation patterns in the local Awwwards task reference informed the order of work. We used the site's own working controls and examined them at 1440 and 390 px. This was not an external gallery survey.

The original generated artwork remains available at its existing URLs. The responsive home illustration shows an articulated finger pressing a blue sensor grid. Two companion illustrations show separated sensor layers and a sequence of contact patterns. All three are original AI-generated concepts, labeled on the page. They have no commercial product identity or experimental status. The home set offers 480, 900, 1200 and 1536 px widths. Each companion set offers 540 and 1080 px widths. WebP assets were encoded with Sharp. The project already distributes Manrope and IBM Plex Mono with OFL notices in `src/app/fonts`.
