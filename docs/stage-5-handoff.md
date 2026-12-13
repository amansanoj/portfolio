# Stage 5 Editorial Handoff

Use the [project and blog cover specification](../README.md#project-and-blog-covers) for the artwork pass. The asset filenames in the inventory record the current originals.


Audit baseline: `origin/master` at `fcfce8d4f0dcc531aa1e013790796a5e37d4c8c2` (13 December 2026). This inventory describes the editorial source in `posts/` and `projects/`; the site generates public routes from these directory names. No public slug, canonical URL, or article prose was changed during this pass.

## Repository conventions

- Each entry has a `README.md` with one H1 title. The folder name is its permanent slug.
- Posts use `posts/YYYY-MM-DD-slug/` and optional `post.json` fields `topic` and `tags`. The date in the folder name is the published date used for routes and Article metadata. There is no separate modified-date field.
- Projects use `projects/slug/` and `project.json` for order, summary, category, kind, completion or display period, stack, and links. A `completed` month is distinct from automatic repository activity (`lastUpdated`). Activity is fetched from the GitHub default branch, with `scripts/project-dates.seed.json` as offline fallback.
- `media.json` supplies cover alt text and display settings where present. Source artwork and any inline media live in the same entry folder. The build creates responsive derivatives under ignored `public/blog/` and `public/projects/`; do not hand-edit those outputs.
- Mermaid diagrams use fenced `mermaid` blocks. Rendering and SVG sanitization happen during preparation. Internal links use canonical site routes. Code fences should keep explicit language identifiers.
- The repository already uses these conventions consistently. No CMS or content-framework migration is recommended.

## Projects

| Current title | Slug / directory | Completion | Current index summary | Source repository / other references | Cover / embedded media | Category and stack |
| --- | --- | --- | --- | --- | --- | --- |
| Macro Pad | `macro-pad` | Not recorded | A four-switch Bluetooth controller with a native macOS app. | [Repository](https://github.com/amansanoj/macro-pad); [releases](https://github.com/amansanoj/macro-pad/releases) | `cover.png`; embedded `profiles.png` | Hardware; SwiftUI, AppKit, CoreBluetooth, C++, ESP32 |
| Tether | `tether` | Not recorded | A watch-party server with synchronized playback and chat. | [Repository](https://github.com/amansanoj/tether) | `cover.jpg` | Web; TypeScript, Bun, WebSockets, HLS |
| NeonOS | `neon-os` | Not recorded | An ESP32 bridge from Apple Home to a Bluetooth RGB light. | [Repository](https://github.com/amansanoj/neon-os); [OTA design](https://github.com/amansanoj/neon-os/blob/main/docs/OTA.md) | `cover.jpg` | Hardware; C++, ESP32, HomeSpan, NimBLE, Mbed TLS |
| Cardputer Now Playing | `cardputer-now-playing` | Not recorded | An Apple Music display and remote for the M5Stack Cardputer-Adv. | [Repository](https://github.com/amansanoj/cardputer-now-playing); [releases](https://github.com/amansanoj/cardputer-now-playing/releases) | `cover.jpg`; embedded `demo.gif` | Hardware; C++, Python, ESP32-S3, BLE, PlatformIO |
| Falak Academy | `falak-academy` | 2024-08 | A school platform for publishing lessons and tracking course progress. | Original notes in [portfolio-v1](https://github.com/amansanoj/portfolio-v1/blob/main/src/content/projects/academy.mdx); no project-repository link in metadata | `cover.jpg` | Web; Next.js, Supabase |
| GardenX | `gardenx` | 2025-03 | Produce ordering and counter sales for a school farm. | Related [article](/blog/2025-06-07-building-gardenx-for-a-school-farm/); [Gulf News farm coverage](https://gulfnews.com/uae/dubai-school-grows-100000kg-of-fruits-and-vegetables-in-a-year-1.500153182); no source-repository link | `cover.jpg` | Web; Next.js, Supabase |
| Terminal Portfolio | `terminal-portfolio` | Not recorded | An SSH-accessible portfolio built in Go and backed by Notion. | [Repository](https://github.com/amansanoj/tui-portfolio) | `cover.jpg` | Tools; Go, Bubble Tea, Wish, Lip Gloss, Notion API |
| NanoLink | `nanolink` | Not recorded | A URL-shortening API built with Bun, Hono and SQLite. | [Repository](https://github.com/amansanoj/nanolink-api) | No entry cover | Web; TypeScript, Bun, Hono, SQLite, Zod |
| UI Components | `ui-components` | Not recorded | A React UI library and playground built around shared brand tokens. | [Repository](https://github.com/amansanoj/ui) | No entry cover | Tools; React, TypeScript, Base UI, Bun, Changesets |

Each project page has an editorial first paragraph and a `directorySummary`; these overlap by design because the directory summary is a shorter index description. Keep the distinction clear when rewriting. GitHub activity dates are repository activity, not completion dates. Only Falak Academy and GardenX currently state completion months.

### Project claims to recheck against source repositories

- **Macro Pad:** BLE packet fields and firmware responsibilities; app-specific profiles, button debounce, and which actions are run on macOS.
- **Tether:** authoritative clock and correction thresholds, linked-room behavior, provider support, disconnect and empty-room grace periods, host permissions, and what its tests actually cover.
- **NeonOS:** supported light hardware and HomeSpan controls; signed OTA verification, trust/key handling, rollback behavior, and the scope of the documented OTA design.
- **Cardputer Now Playing:** exact M5Stack model, macOS companion requirements, Apple Music metadata/art handling, BLE transport, and controls that are supported.
- **Falak Academy:** recover the original repository/history if available; verify school-only enrollment, course/module/lesson publishing, and completion tracking against the cited original notes.
- **GardenX:** verify the December 2024–March 2025 period, roles, payment and counter workflows, sales total and its measurement window. The linked Gulf News article reports the farm’s annual production; do not imply that the software produced that quantity.
- **Terminal Portfolio:** check SSH access, Notion API behavior, current public availability, and security/rate-limiting claims in the repository.
- **NanoLink:** inspect current route behavior, custom/generated slugs, expiry, click limits, validation, and persistence semantics in `amansanoj/nanolink-api`.
- **UI Components:** verify the package’s current exports/formats, React peer support, client-component boundaries, Base UI use, number of suites, Changesets flow, and release/provenance claims in `amansanoj/ui`.

## Articles

| Current title | Slug / directory | Published date | Current summary | Topic / tags; media and external references |
| --- | --- | --- | --- | --- |
| Building GardenX for a School Farm | `2025-06-07-building-gardenx-for-a-school-farm` | 2025-06-07 | A school-farm ordering and point-of-sale system that replaced paper ledgers for orders, payments, and stock. | Software; GardenX, School projects. No cover or embedded media. [Gulf News](https://gulfnews.com/uae/dubai-school-grows-100000kg-of-fruits-and-vegetables-in-a-year-1.500153182) |
| Reporting an Authorization Vulnerability in the CBSE PVR Portal | `2026-06-02-reporting-an-authorization-vulnerability-in-the-cbse-pvr-portal` | 2026-06-02 | Responsible disclosure of unauthorized access to another student's personal information, remediation verification and formal CERT-In recognition. | Security; Authorization, Disclosure. No cover or embedded media. [OWASP IDOR guidance](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) |
| Building ClarityAI at the USAII Hackathon | `2026-07-02-building-clarityai` | 2026-07-02 | A multilingual document-to-action-plan PWA prototype built for the USAII Global AI Hackathon. | Software; OCR, Hackathon. No cover or embedded media. [pypdf extraction](https://pypdf.readthedocs.io/en/latest/user/extract-text.html), [pytesseract](https://github.com/madmaze/pytesseract) |
| Transferring Files to an iPhone with VLC | `2026-07-11-transferring-files-to-an-iphone-with-vlc` | 2026-07-11 | A single local VLC Wi-Fi upload observation, with caveats about file type, network conditions, and comparison limits. | Devices; iPhone, VLC. No cover or embedded media. [fallocate manual](https://github.com/util-linux/util-linux/blob/master/sys-utils/fallocate.1.adoc), [LocalSend protocol](https://github.com/localsend/protocol) |
| Recovering My iPhone After a Beta Update | `2026-07-19-recovering-my-iphone-after-a-beta-update` | 2026-07-19 | A personal recovery using Windows/Apple Devices after Linux restore attempts failed, followed by restoring a local backup. | Devices; iPhone, Recovery. No cover or embedded media. [idevicerestore](https://github.com/libimobiledevice/idevicerestore), [idevicebackup2](https://github.com/libimobiledevice/libimobiledevice/blob/master/tools/idevicebackup2.c) |
| A Daily Coding Routine with NeetCode | `2026-08-28-a-daily-coding-routine-with-neetcode` | 2026-08-28 | A dated plan to solve one NeetCode 250 question per day using free alternatives and a public roadmap. | Software; Algorithms, Learning. No cover or embedded media. [NeetCode practice](https://neetcode.io/practice), [roadmap gist](https://lnkd.in/d2A7wmCh) |
| The eMudhra Certificate Compromise: Why Updating Your Browser Isn’t Enough | `2026-11-09-the-emudhra-certificate-compromise-why-updating-your-browser-isnt-enough` | 2026-11-09 | An explanation of why browsers, tunnels, API clients, and container trust stores can respond differently to certificate revocation. | Security; TLS, Certificates. `cover.jpg`, no embedded media. [Cloudflare incident post](https://blog.cloudflare.com/emudhra-certificate-compromise/), [Cloudflare remediation](https://blog.cloudflare.com/emudhra-patching), [Cloudflare changelog](https://developers.cloudflare.com/changelog/post/2026-10-22-emudhra-certificates/), [incident test site](https://dv-g3b-emudhra.we-have-a-problem.com/), [incident site](https://we-have-a-problem.com/) |

### Article claims and editorial notes

- **GardenX:** clarify that AED 30,000+ is software-recorded sales during the stated four-month project period, not annual school-farm revenue. Confirm the amount and time window with original records. The production figure in Gulf News is a separate farm-wide claim.
- **CBSE PVR:** maintain the distinction between observed unauthorized access, total records accessible, and prior exploitation (both latter points are expressly unknown). Confirm report/escalation sequence, fix timing, and whether the portal remains available; do not include personal data or a live exploit.
- **ClarityAI:** verify the event name, judge score, team outcome, model/provider/version and supported languages from project records. Explain that source sentences and confidence scores are review aids, not correctness guarantees. Recheck current model name/version and third-party privacy terms before publication.
- **VLC:** the 133 Mbps (about 16.6 MB/s) figure is one observation on a local network using a 5 GB `fallocate` test file, not a controlled comparison or representative real-file benchmark. Keep the Mbps/MB/s distinction and protocol-source limitation.
- **iPhone recovery:** the reported iOS 27 beta and iOS 26.5.2 are historical context, not current recommendations. Verify device/version chronology from the original notes. Preserve the distinction between DFU/recovery states, firmware restore, and restoring the local backup.
- **NeetCode:** wording is a dated intention (“I’m starting”) and may be stale. Ask for current completion/progress, whether the gist still maps questions, and whether the free alternatives remain available.
- **eMudhra:** recheck incident dates, affected certificate chains, browser/platform revocation behavior, `cloudflared` versions and Cloudflare patch chronology against the linked vendor sources. The `we-have-a-problem.com` links are incident test/support references; confirm they are still active and safe to direct readers to.

## Dates and migration evidence

- Article routes derive their `date` from the `YYYY-MM-DD` directory prefix. All seven dates currently feed `article:published_time` and structured `datePublished`; there is no independent publication-date metadata field.
- Git first introduces six articles together in migration commit `78ed33b` (“Publish seven posts from project and technical history”, 2026-11-09); the eMudhra article first appears in `08c0a1a` on the same date. Those commit dates therefore do not verify the earlier article publication dates.
- All nine case-study README files first appear together in `adf2254` (“Add project directory and nine detailed project pages”, 2026-11-10). That migration commit does not establish project completion dates.
- Only the `completed` fields for Falak Academy (2024-08) and GardenX (2025-03) assert completion months. Seven projects have no completion date. The activity dates refreshed from repositories are separate and must not be copied into completion fields.
- Preserve the seven article dates and the two recorded completion months pending primary-source evidence. The standalone date/identity correction map and history plan is `docs/stage-4.5-history-plan.md`.

## Content inconsistencies and priorities

At the time of this audit, 24 of 26 unique external HTTPS references returned HTTP 200 to a HEAD request. The two eMudhra incident domains (`dv-g3b-emudhra.we-have-a-problem.com` and `we-have-a-problem.com`) returned HTTP 503; treat them as temporarily unavailable or stale until verified in a browser. The existing build test checks internal routes, local image targets, and anchors and passed on baseline.

1. Confirm original publication dates and project completion dates from source records or original repositories before changing any metadata.
2. Reconcile claims against linked repositories, incident/vendor sources, event records, and contemporaneous notes. Prioritize security, device recovery, model/privacy, quantified sales, and certificate-revocation claims.
3. Refresh the NeetCode progress note and any time-sensitive software/version references.
4. Add a project repository link for GardenX and a direct source link or explicit archive note for Falak Academy if one can be verified. Do not guess missing repositories.
5. Keep directory summaries, project introductions, the four homepage feature cards (Macro Pad, Tether, NeonOS, Cardputer Now Playing), About’s GardenX/Falak/Tether/Macro Pad/Cardputer examples, and related articles distinct enough that the same paragraph is not repeated across routes.
6. Retain local relative media references, image alt text, Mermaid accessibility titles/descriptions, explicit code-fence languages, and canonical internal routes. Build tests currently check generated routes, metadata, Mermaid sanitization, local links, and image targets.

## Open decisions for the author

- Provide original evidence or preferred date corrections for any article date or project completion month that differs from the current values.
- Confirm current status and preferred wording for the NeetCode routine and any product/repository claims that have changed since the article was written.
- Confirm whether historic project and blog cover artwork will be replaced in Stage 5; the history compaction plan is deliberately scheduled after that artwork change.
- Decide whether to retain private/local recovery ref `work` after review. It is an ancestor of `master` and has no unique commits, but is kept in this checkout for now.
