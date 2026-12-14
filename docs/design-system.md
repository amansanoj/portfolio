# Portfolio design system

Use the published `@amansanoj/brand` tokens through the vendored stylesheet. The 3.0.9 package's globals and JSON matched both vendor files byte for byte at this review. Keep synchronization in the deployment workflow. Local font faces supply Geist and Instrument Sans. Monospace content follows the brand's Geist Mono stack with the system fallback.

## Color and state

The approximate 60/30/10 balance applies to deliberate chromatic emphasis. Reading surfaces stay neutral. The base colors follow the theme. Numbered ramps retain their lightness order, so use the semantic aliases in `src/styles.css` for surfaces.

| Role | Earlier use | Current rule |
| --- | --- | --- |
| Primary | Headings, calls to action, core nodes | Use primary on the background for hierarchy, repositories, result titles and confirmation. Pair solid actions with primary foreground. Use primary 50 / 900 for inline code, retry and core nodes. |
| Secondary | Links, dates and isolated icons | Keep supporting links and metadata gold. Use secondary 50 / 900 for technical headers, the technology pause control and supporting nodes. Use secondary 800 / base secondary on gold tints. Supporting edges use secondary 600. |
| Accent | Active controls, all strong text, first project even without a preview | Use interaction for focus, hover, active navigation, progress, selected controls and important emphasis. Selection uses 50 / 900. Matches use 100 / 800. Solid selections use accent foreground. |
| Neutral | Separate modal backgrounds and backdrops | Both dialogs use popover and popover foreground, one backdrop, media radius and overlay shadow. Use muted foreground for summaries, captions and disabled controls. Retain labels, native disabled behavior and a non-color indicator. |

On an accent tint, use `--highlight-primary` for titles, `--highlight-secondary` for supporting text and `--highlight-icon` for interactive icons. The shared surface rules resolve these to accent, standard foreground and accent respectively. Keep neutral text on its existing neutral token, including muted summaries. Give the role variables their usual semantic colors as fallbacks so they return automatically when the tint clears. Use accent foreground on solid accent fills. Native select menus use the operating system's selection colors. Navigation links with only an underline or focus outline retain their existing treatment.

Underline inline links. Visited prose links may use the deeper supporting ink. Keep navigation colors stable across visits. Hover and keyboard focus use interaction ink. Maintain a 2px outline with room to draw, inset where scroll containers clip it. Focus on the carousel group rings the current photo. Disable the edge mask while focus is inside.

Copy link and code both announce “Copied” with a check and reset after three seconds. If clipboard access fails, select the original value and explain manual copying. Keep errors legible in foreground text with an alert or status and a recovery path. Reserve destructive for destructive operations. Warnings require explanatory text. A transient success or warning does not imply selection.

## Type, controls and layout

- The masthead home mark is AS in Geist Bold, using primary ink in each theme. Generate the browser icons from the same vendored font and brand primary colors; do not add a badge, border or decorative background to the tab mark.
- Use Instrument Sans and display tracking for titles. Use Geist for controls, reading, summaries and captions. Use the shared caption size for standard metadata and media captions. Keep time and date figures tabular.
- Use the journal gutter, width and reading measure. Case studies keep the wider figure span and desktop side headings. Use body weight for marked text and ordinary bold for supporting facts. In the current Markdown renderer, double asterisks opt into the marker. Use inline b markup for unmarked visual emphasis.
- Size standard touch controls with the 44px control token. Outlined collection fields add two border pixels. Use brand radius for actions, media radius for artwork and dialogs. Preserve native selects, the reset action and live result counts. Filters and view state remain in the URL.
- Use compact project rows below 840px. Only a visible inspector warrants a selected row. Gallery retains its separate 720px stacking threshold. Preserve text-led entries when artwork is unavailable.
- Use one site-wide footer on every route. Group navigation and discovery links by purpose, provide a direct email and social profiles, reuse the existing search dialog, and link to the generated HTML sitemap. Keep copyright and back-to-top utilities quiet. Use the journal gutter and normal document flow; no duplicated homepage contact block or filler links.
- Use native details for article contents. Open the rail from 1050px. Track sections against the document scroll padding and respect clamped targets at the bottom. Progress starts at prose and completes when its end is visible. A cover edge effect may run only inside the bounds of artwork continuing below the viewport.
- Load every current-page image eagerly, preserving high priority only for the primary artwork. Once those images settle, warm remaining site media with a bounded, low-priority queue; keep responsive image selection and native viewer originals. Use the browser cache, not a render-blocking loading screen.
- The original image loads independently of optional magnification. Show busy text until load, support retry on error or timeout, and restore focus on close. Search uses the latest input when its module arrives and announces loading, counts, no results or failure.
- Micro transitions use the 190ms token for feedback and standard transitions use 320ms for changes of state with ease-out. Preserve the carousel spring and the in-head cross-document opt-in. Under reduced motion, provide immediate navigation and stable focus.

## Cover artwork

Use the [project and blog cover specification](../README.md#project-and-blog-covers) for new masters. The gallery geometry and shared cover component follow the same 4:3 format as the Sharp pipeline. Ordinary inline media and the original in the viewer keep their own proportions. Coverless entries use their existing text layout.

## Technical diagrams

Use core nodes and solid primary connectors for normal execution. Use supporting nodes and explicit Mermaid edge IDs prefixed with `support_` for auxiliary relationships. The renderer maps these to a safe class before stripping generated IDs. Use corrective nodes and dashed accent edges for conditional intervention. Retain accessible titles, descriptions and the source fallback.

Tether's comparison can leave the rate unchanged. The bypass to the next heartbeat follows the [server drift logic](https://github.com/amansanoj/tether/blob/eeae868ee3b01c23ac19db7b2389b0aff866bd66/src/sync/engine.ts#L104-L133) and [client heartbeat interval](https://github.com/amansanoj/tether/blob/eeae868ee3b01c23ac19db7b2389b0aff866bd66/client/src/lib/sync.ts#L49-L52).

## Release checks

Run `bun run check`, `bun run test` and `bun run test:e2e`. For repeated navigation use `bunx playwright test motion.spec.ts -g "Gallery supplies" --repeat-each=100`. Inspect light and dark layouts around the collection and reading breakpoints. Capture pending, failed and decoded media separately. Keep visual artifacts outside Git.
