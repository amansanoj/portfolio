# Portfolio 3.0 visual review

Both versions were served from their static production builds and opened with Chromium on the same Cloud computer. Screenshots use system light or dark mode and reduced motion to make the frames repeatable.

## Homepage comparison

- [Desktop, light](home-desktop-light.webp)
- [Desktop, dark](home-desktop-dark.webp)
- [Mobile, light](home-mobile-light.webp)
- [Mobile, dark](home-mobile-dark.webp)

## Page captures

Each sheet includes the homepage, project directory, Macro Pad, Tether, NeonOS, blog directory, a long article, a short article, About, and 404.

- [1440px, light](pages-1440-light.webp)
- [1440px, dark](pages-1440-dark.webp)
- [768px, light](pages-768-light.webp)
- [768px, dark](pages-768-dark.webp)
- [375px, light](pages-375-light.webp)
- [375px, dark](pages-375-dark.webp)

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
