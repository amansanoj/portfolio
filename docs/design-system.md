# Portfolio design system

The version, archive and SHA-512 integrity of `@amansanoj/brand@4.0.2` are pinned in [sources.json](../public/assets/vendor/sources.json). Run `bun scripts/sync-brand.ts` to verify and extract the unmodified globals and tokens. Vite omits the remote font import at build time. Local WOFF2 files supply Instrument Sans for display, Geist for text and controls, and Geist Mono for technical metadata and code. The Latin variable Mono face comes from `@fontsource-variable/geist-mono@5.3.1` under the bundled OFL.

## Layout and color

Use the shared gutter and 76rem canvas for the masthead, page layouts and footer. Constrain article text to 66ch. Let whitespace and rules separate entries. Reserve the 8px media radius for artwork and dialogs. Use the 44px control height and 46px bordered collection fields.

Neutral surfaces carry body text. Primary blue identifies links, actions and technical graphics. Use gold for supporting relationships, editorial marks, recognition, dates and search matches. Primary blue remains the selection and focus color. The homepage About action uses secondary with secondary-foreground. Use secondary-800 for gold text on light surfaces and secondary on dark backgrounds. Pair filled controls with the corresponding foreground. Diagram corrections use dashed blue paths so the distinction survives color changes.

## Ownership

- `styles.css` defines shared measures, type, state colors, focus, dialogs and page structure.
- `identity.css` owns the masthead, footer, About, sitemap and error state. Search owns its dialog content in `components/search.css`.
- `landing.css` and `orbit.css` own homepage composition and gallery geometry.
- `components/collection.css` supplies shared controls. Project-specific layouts live in `projects.css`. Shared entry typography, articles, code and figures live in `journal-pages.css`.

Keep native links usable before hydration. Preserve keyboard focus, touch targets, reduced motion, dialog dismissal and focus return. Test both themes at narrow widths, with enlarged text and with keyboard input. Check text on selected surfaces separately from the base palette.

## Interaction and motion

`src/motion.css` is the shared timing and interaction layer. Press feedback uses 100ms, state changes and overlays 180ms, selection indicators and previews 280ms, and the theme reveal and reading marker 400ms. Use the same deceleration curve and token values for CSS and the theme API. Keep focus outlines immediate and visible throughout transitions.

Use the shared 3px lift for hoverable artwork and the same press feedback for action buttons. Collection results change as one group, keyed by ordered slugs. Search, image dialogs and filter popovers share an entrance and dismiss immediately. The curved gallery owns drag physics and snapping. Reduced motion keeps the final selected state, direct navigation and static reading marks without animated transitions.

## Browser and application icons

Browser tabs use the package AS mark in the system color scheme’s primary color. The two SVG media links work without JavaScript. The theme bootstrap also listens for system changes independently of the site theme. Keep the square Portfolio artwork for Apple touch and manifest icons.

## Mobile and editorial conventions

At 640px and below the home link shows the official AS silhouette from the verified package (`assets/logo.svg`) in primary ink. Larger screens show the full name. Both use the same navigation, 44px targets and active indicator. The header can wrap with enlarged text.

Use `formatDate` from `src/lib/date.ts` for publication, disclosure and repository dates. Keep machine-readable dates in ISO format. Internal entry links use a right arrow, and outbound links use a northeast arrow. The homepage writing list is text-only. Collection thumbnails retain the artwork’s own background and transparent edges. Supply native 4:3 artwork for a full frame.

## Content and publication

`scripts/prepare.ts` discovers entries by folder. It extracts the Markdown H1 and resolves the optional JSON description once, falling back to the first paragraph as plain text. Generated posts and projects supply the UI, search and prerenderer. The six fixed pages share `src/lib/pages.ts`. Slugs determine permanent links and post dates independently of headings.

The prerenderer adds the site name only to non-home document and social metadata titles. It passes the unmodified title to Studio. Projects and articles pass their descriptions to Studio. The homepage and 404 share the default card with the homepage description. About, Projects, Blog and Sitemap use title-only cards. Page descriptions stay in metadata. The 404 remains unindexed and outside the sitemap.

The build compares Studio’s embedded layout text with the requested wording. Refresh local images using the [publishing instructions](../README.md#brand-assets). Keep brand geometry and automatic sizing intact.

## Editorial composition

The homepage masthead uses a five-to-three split. Deep blue holds the wordmark and the warm supporting surface holds the introduction and outbound links. On narrow screens the cells stack before the curved gallery. The writing and biography sections share the same column rhythm. Projects and Blog use a related split above the shared collection controls. The Projects index gives the artwork the wider column, while the Gallery keeps a consistent frame for original covers.

## Shared page and interaction patterns

About, Projects, Blog and Sitemap use the same unboxed page masthead. Its heading and introduction share a left edge. An optional second column accommodates context such as education. The homepage retains a wider display heading and uses the gold foreground token for its supporting introduction.

Primary navigation actions use the same filled link treatment across the homepage, project resources and 404. Icon controls share a target size, radius and feedback. The gallery arrows retain borders so they remain easy to find next to the artwork. Text links retain native navigation and focus.

Directory artwork uses a shared 4:3 frame. Inset regions retain the project or article artwork’s original colors and proportions. Hover lift follows an actual enlargement button. Static thumbnails and explanatory illustrations stay still.
