# RoboSkin reader performance, 2026-12-07

Compared the production export from PR #177 with the PR #178 export. Both were served locally with gzip compression and the same Next.js route-payload handling. Each navigation used a fresh Chromium context with an empty cache. Transfer figures count compressed response bodies, including the HTML, for a direct landing on the homepage.

| Viewport and device pixel ratio | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| Desktop, 1440 CSS px, DPR 1 | 974,045 B | 577,208 B | 40.7% |
| Mobile, 390 CSS px, DPR 1 | 464,013 B | 377,128 B | 18.7% |
| Mobile, 390 CSS px, DPR 2 | 464,013 B | 397,412 B | 14.4% |
| Mobile, 390 CSS px, DPR 3 | 464,013 B | 412,590 B | 11.1% |

The desktop homepage requested 13 speculative route payloads before any interaction in the baseline and one after the change. The original 84,640-byte hero is still used on desktop. At 390 CSS pixels Chromium selected 13,394, 33,678 and 48,856-byte images at DPR 1, 2 and 3 respectively. At each viewport it loaded one hero, with matching layout dimensions and alternative text. The keyboard focus and navigation check and the mobile menu open/close check passed on three fresh runs per viewport.

## Mobile largest contentful paint

Five cold paired navigations used Chromium 158.0.8127.0, a 390 × 850 CSS pixel viewport, DPR 2, 100 ms of emulated latency, 1.6 Mbit/s down and 0.8 Mbit/s up. CPU speed was unthrottled. Version order alternated between pairs. Chromium reported the homepage hero as the largest contentful element in each case. Results depend on network, CPU, cache and content.

| LCP in milliseconds | Pair 1 | Pair 2 | Pair 3 | Pair 4 | Pair 5 | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 2,188 | 2,348 | 2,320 | 2,244 | 2,276 | 2,276 |
| Release | 1,516 | 1,336 | 1,316 | 1,076 | 1,320 | 1,320 |

Median LCP fell by 956 ms (42.0%, 1.72×). This experiment measures a direct homepage landing under the network conditions above. Field percentiles, conversion and revenue require their own observations.

## Output equivalence

The sitemap URL sets were compared across both exports. At each of the 225 published URLs a DOM comparison checked the main text and link targets, page heading, title, head metadata, canonical URL and parsed JSON-LD. The 30 consolidated article routes were additionally checked for byte-identical main markup and SEO outputs before changes to shared navigation and image selection.
