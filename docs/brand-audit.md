# Portfolio brand audit

Baseline `e87cc8e` on master. References include [Brand](https://brand.amansanoj.com/), [brand source](https://github.com/amansanoj/brand/tree/1e4ed8e), the integrity-checked npm release 4.0.2, [Asset Studio](https://studio.amansanoj.com/) and [renderer 7ff0649](https://github.com/amansanoj/asset-studio/tree/7ff06491431b0e8da0f532eb1435ebb8baaa685e). The public tokens endpoint and vendored tokens matched byte for byte.

## Compliance matrix

| Area | Baseline | Result |
| --- | --- | --- |
| Color and type | 4.0.0 with compatibility accent aliases | 4.0.2 primary family for interactions and diagrams, secondary for supporting details. Local Instrument Sans, Geist and Geist Mono WOFF2. |
| Layout | Repeated gaps, media radii and custom shadows | Vite reads the package type sizes, spacing, radius and shadow scales. Existing optical adjustments, control heights, article measure and responsive gallery geometry remain site specific. |
| Personal identity | Desktop wordmark and mobile AS | Both retained. The package provides the AS vector. Five-color art appears only in publication exports. |
| Application identity | Locally typeset initials | Portfolio SVG in light and dark using Studio’s 104-unit inset, 208-unit mark and 208-unit type scale. The maskable variant uses Studio’s safe-zone transform. |
| Delivery | 128px favicons and a touch PNG | System-aware AS SVG tabs with 16/32/48/128px PNG and ICO fallbacks. Portfolio artwork for Apple 180px and separate 192/512px standard and maskable PNGs. Browser-mode manifest follows the Studio bundle. |
| Publication | Letterboxed photos and a shared NeonOS fallback | 18 distinct PNGs for Open Graph and Twitter, 1200 × 630 with 750px text region and 450px artwork. Tests read the embedded layout and reject clipped titles and captions. |
| Metadata | Article and project schema with conditional imagery | The same page-specific preview is referenced by both social tags and the page graph. The 17 canonical pages are in the sitemap. The 404 stays noindex. |
| Reproducibility | Pango initials, redundant TTF files and a separate JPEG pipeline | All removed. The two tab SVGs match the live Brand assets. Studio provides the five native app PNGs and 18 publication PNGs. No legacy generation URLs were found in tracked content. |
| Interaction | Curved gallery, shared collection controls, search, navigation and reading tools | Interaction code unchanged. Browser coverage includes keyboard, touch, history, reduced motion, image zoom and hydration. |

## Cover inventory

The portfolio uses a 4:3 frame for responsive images. It fits the entire source on transparent padding with the same centered placement at each size. Publication geometry applies separately to the social card. The gallery and reader retain original artwork and accessible descriptions.

| Entries | Source | Visual decision |
| --- | --- | --- |
| Cardputer Now Playing, NeonOS, Terminal Portfolio, Tether | 1448 × 1086 | Native 4:3. Preserve hardware, interface and screen colors. |
| Falak Academy, GardenX | 960 × 480 | Preserve each product’s wordmark, typography and color. Center with equal vertical space. |
| Macro Pad | 1500 × 621 | Preserve the complete controller interface with vertical space. |
| eMudhra article | 1080 × 1350 | Center the portrait screenshot with horizontal space. Keep warning text intact. |
| Sadu Studio and the GardenX, ClarityAI and CBSE articles | No cover | Retain text-led entries. Each has an independent publication card. |

The three non-4:3 source ratios and the embedded product identities remain deliberate exceptions. Cropping or redrawing them would change the evidence in the case studies. The 16–128px favicon sizes are transparent, aspect-preserving derivatives of the AS mark.

## Verification scope

Use the production build with Chromium and the commands in the [README](../README.md). The build tests check internal links, metadata, schema, sitemap, media dimensions, icon purposes and embedded Studio construction data. Review previews after changing copy. Neither a local crawler nor an automated accessibility check establishes how external caches, assistive technology or every device will behave.

### Release results

- Production build and TypeScript passed. All 22 build and unit tests and 113 Playwright tests passed.
- Chromium 156 at 390 × 844 and 1280 × 900 in light and dark produced 72 before/after pairs. No horizontal overflow occurred. The eMudhra page measured one pixel shorter in two captures. Fixed bottom blur was hidden for full-page screenshots. Motion was reduced for stills and tested separately.
- Axe 4.14.1 reported zero violations over 72 route states using WCAG A and AA tags through 2.2. The interactive suite also checks link contrast, keyboard actions and focus restoration.
- The homepage publication matched the live Studio API byte for byte. All 98 production images decoded for dimension inventory. The ICO container was checked separately.
- Combined gzip size across 19 CSS and JS bundles changed from 173,319 to 173,681 bytes. In four cold Chromium homepage samples per build, local uncompressed transfer increased by 5,529 bytes. CLS stayed at zero. LCP ranged from 104–140 ms before and 136–152 ms after. These single local samples cannot predict field performance.
- The About activity feed can quote a retired hostname in a historical GitHub commit subject. No asset URL uses it. The feed preserves the original commit text.
