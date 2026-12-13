# Portfolio 3.0 review record

This records a historical comparison of the Portfolio 3.0 build with its production predecessor. Both versions were served from static production builds and opened with Chromium on the same computer. Screenshots used system light or dark mode and reduced motion. The capture files were removed in the Stage 4.5 repository cleanup because they were review artifacts, not production assets. The measurements below describe that local review and are not measurements of the current site.

## Page coverage

The historical visual review covered homepage, project directory, Macro Pad, Tether, NeonOS, blog directory, long and short articles, About, and 404 at desktop and mobile sizes in both themes. The image sheets are no longer retained.

## Production build comparison

The table uses the median of three fresh Chromium contexts per route at 1440 × 900. Requests were served locally with no CPU or network throttling. Transfer sizes include uncompressed HTTP response bodies and headers. Timing figures describe this local run and will vary on deployed devices.

| Route | Transfer KiB, before → after | Requests, before → after | LCP ms, before → after | CLS, before → after |
| --- | ---: | ---: | ---: | ---: |
| `/` | 2284 → 941 | 9 → 11 | 304 → 288 | 0.000 → 0.004 |
| `/projects/` | 718 → 752 | 13 → 7 | 380 → 180 | 0.000 → 0.000 |
| `/blog/` | 674 → 770 | 7 → 7 | 264 → 132 | 0.001 → 0.000 |

Gzipped JavaScript and CSS sizes sum all top-level build chunks, including lazy routes.

- JS 200.0 → 171.5 KiB
- CSS 8.7 → 10.8 KiB

## Browser coverage

All 21 prerendered route URLs were opened in light and dark mode at 320, 375, 768, 1440, and 1920 pixels.
Final scan recorded 0 horizontal overflow cases and 0 browser errors (console, runtime, requests or HTTP failures).

## Lighthouse

Lighthouse 12.8.2 ran against a clean local static server using its default simulated mobile throttling and desktop preset. Each score is a single local lab result.

| Preset | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| mobile | 51 → 77 | 100 → 100 | 100 → 100 | 100 → 100 |
| desktop | 87 → 99 | 100 → 100 | 100 → 100 | 100 → 100 |

## Visual review findings

On desktop, the hero photograph sits beside the introduction. At 375 pixels the photograph moves directly under the name, with touch controls beneath it. The project index pairs a list with a large selected work on desktop and puts the selected work first on mobile. The long certificate article wraps within the reading column in both themes. The shorter NeetCode article opens directly with the writing. The 404 route keeps its recovery links visible in the first viewport.

Review passes widened the project previews, separated case-study headings from their introductions on larger screens, and added clearance around the hero photograph controls.
