# ![Portfolio](https://studio.amansanoj.com/amansanoj/portfolio?format=banner)

A personal portfolio and engineering journal covering software, electronics and cybersecurity. The homepage exhibits selected projects in a curved gallery. Projects and Blog share searchable, filterable collections with URL-backed state. Reset clears search, filters and sorting while preserving the selected project layout. About includes verified public GitHub activity.

## Run locally

Use Bun 1.4.4. Chromium renders Mermaid diagrams during preparation and runs the browser tests.

```sh
bun install --frozen-lockfile
bunx playwright install chromium
bun run dev
```

Restart the development server after editing Markdown or metadata. To use an existing Chromium installation, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable.

| Command | Purpose |
| --- | --- |
| `bun run check` | Prepare content and type-check the project |
| `bun run build` | Generate the static site in `dist/` |
| `bun run preview` | Serve the most recent production build |
| `bun run test` | Build and verify static output, media, metadata and activity ranking |
| `bun run test:e2e` | Build and run Playwright against the production preview |

## Architecture

- `scripts/prepare.ts` parses Markdown with Marked, prepares media with Sharp, renders diagrams and generates local content and search data.
- Vite bundles React and TypeScript. `src/App.tsx` resolves routes for both `scripts/prerender.tsx` and client hydration. Each published URL has static HTML, including navigation, headings and metadata. The build also emits the HTML and XML sitemaps and a custom 404.
- `src/components/` contains the shared shell, collection controls, reading tools and page layouts. `src/lib/` handles search, navigation restoration, images and browser behavior.
- [Design system](docs/design-system.md) documents the vendored brand, locally served fonts, CSS and interaction conventions. Tailwind supplies utility classes for selected components.

## Publish content

Follow [EDITORIAL.md](EDITORIAL.md). Add an article under `posts/YYYY-MM-DD-slug/` or a case study under `projects/slug/`. Start its `README.md` with one H1. Keep media beside the source and use relative paths. Directory names define permanent URLs.

Use `post.json` for topics and tags and `project.json` for category, technology stack, links and ordering. Keep documented completion months separate from repository update dates. The gallery sequence lives in `src/components/Orbit.tsx`.

### Project and blog covers

Prefer native 4:3 artwork. Keep the original cover and its `media.json` description. The build generates 4:3 WebP previews and features without cropping or adding colored backgrounds, preserves originals for enlargement and uses 1200 × 630 Studio cards for social previews. Entries without covers use text layouts. After eager images settle, the browser warms at most one preview per entry per session and skips background loading on reported constrained connections. Generated directories are ignored by Git.

## Deployment

[GitHub Actions](.github/workflows/render-blog.yml) builds on pushes to `master`, manual dispatch and a six-hour schedule. It verifies the published brand archive, refreshes repository dates and public activity, runs type and build checks, and deploys `dist/` to GitHub Pages. Keep the domain, verification files and DNS configuration intact.

About ranks public repositories by distinct authored commits in the previous 24 hours. The latest commit breaks ties. The build uses public discovery and cached evidence with visibility and freshness checks. The optional `PORTFOLIO_PROD_PUBLIC_ACTIVITY_RO` secret enables authenticated discovery. Credentials stay in CI. The browser receives only the public result.

The [visual review workflow](.github/workflows/visual-review.yml) compares production builds for qualifying same-repository pull requests. Run browser tests locally before a direct release. Third-party licenses are kept under `public/assets/vendor/` and `public/assets/fonts/`.

### Brand assets

Run `bun scripts/sync-brand.ts` to verify and sync @amansanoj/brand 4.0.2. The build reads local Studio exports, with no runtime requests to an image service. [Portfolio icon](https://studio.amansanoj.com/manual?title=Portfolio&format=icon&output=svg) and [publication playground](https://studio.amansanoj.com/playground/) use the same renderer. The wordmark and AS masthead remain independent of the application icon.

The Markdown H1 supplies the title. Set an optional plain-text `description` in the entry’s `post.json` or `project.json`. If it is missing or blank, the build uses the complete first paragraph. Keep the directory name stable when editing a title. Adding an entry requires no route registration.

Headings, listings, search, metadata and publication cards all read this same content. Only document, Open Graph and Twitter titles add ` | Aman Sanoj` outside the homepage. The six top-level pages use `src/lib/pages.ts`. The homepage and 404 share the default card with the homepage description. The other fixed-page cards use titles alone.

After adding an entry or changing card text, refresh from a clean sibling checkout using the revision pinned in `scripts/lib/studio.ts`.

```sh
git clone https://github.com/amansanoj/asset-studio.git ../asset-studio
(cd ../asset-studio && git checkout 7ff06491431b0e8da0f532eb1435ebb8baaa685e && bun install --frozen-lockfile)
ASSET_STUDIO=../asset-studio bun run build
```

After the refresh, remove superseded hashed PNGs in `public/assets/studio` before running `bun run test`. Commit the updated images with their source entries. The build rejects missing snapshots or incomplete text. If Studio cannot fit an entry, revise the H1 or description at its source.
