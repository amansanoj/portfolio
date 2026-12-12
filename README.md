# Aman Sanoj’s engineering journal

The portfolio is built with Bun, React, TypeScript, Vite and Sharp. The production build prerenders the homepage, About, both directories, every Markdown entry and the 404 page. React hydrates the interactive controls.

## Development

Use Bun 1.4.4 and the checked-in lockfile.

```sh
bun install --frozen-lockfile
bun run dev
```

Restart the development server after changing content. To check the production version locally:

```sh
bun run check
bun run build
bun run preview
bun run test
bunx playwright install chromium
bun run test:e2e
```

## Publishing

Put articles in `posts/YYYY-MM-DD-post-slug/README.md` and case studies in `projects/project-slug/README.md`. Start each file with its title as a level-one Markdown heading. Keep inline media in the same folder and reference it by relative path. The folder names define the permanent URLs.

Projects can provide `order`, `kind`, `period`, `stack` and `links` in `project.json`. Each resource link has a `label` and `url`. The homepage in `src/components/Home.tsx` features NeonOS, Macro Pad and Tether. The Projects directory includes every published project.

The GitHub Pages workflow syncs the published brand, checks TypeScript, runs the production build and build tests, and deploys pushes to `master`. It also runs on a schedule. Local development uses the vendored brand. The custom domain, verification file and canonical URLs are part of the deployed site.

## Art direction

Add a full-resolution `cover.jpg`, `cover.png` or `cover.webp`. The original is available in the image viewer. The builder produces 16:10 WebP directory images at 384, 768 and 1200 pixels wide, 16:9 feature images at 640, 960 and 1440 pixels wide, and a 1200 × 630 sharing image from the supplied media. Entries without source imagery use a text-only layout. Their social cards share the portfolio’s NeonOS project photo.

Optional `media.json` controls the preview composition:

```json
{
  "alt": "NeonOS running on an ESP32 next to its OLED display",
  "fit": "cover",
  "focal": [0.55, 0.48]
}
```

Focal coordinates run from zero to one across the oriented original. For a screenshot with important details at its edges, use `"fit": "contain"`. Select `ink`, `paper`, `blue` or `edge` as the background and optional fractional padding from zero to 0.2. Use `source` for an alternative local preview filename and `alternate` for a second feature rendition. The Macro Pad entry demonstrates a real two-profile comparison.

Generated JSON, responsive media and prerendered pages live under ignored output directories. Edit the Markdown, source media and metadata to publish changes.

## Design and accessibility

Colors, semantic roles, radius and typography come from `@amansanoj/brand`. The deployment script verifies the package archive before refreshing the vendored CSS and tokens. The web build serves licensed Instrument Sans and Geist locally in WOFF2 format. The source font files also support offline social image generation.

Native links and form controls support browsing, project selection and reading before hydration. The theme switch follows the OS until a reader selects a preference. The magnifier is available inside the full-size image dialog, with touch and keyboard support. The site retains article highlights, reading progress, visible focus states and reduced-motion behavior.

Component sources, design decisions and the React Bits catalog review are documented in [the design review](docs/portfolio-v3.md). Third-party licenses are kept in `public/assets/vendor/`.
