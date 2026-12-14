# Aman Sanoj’s engineering journal

The portfolio is built with Bun, React, TypeScript, Vite and Sharp. The production build prerenders the homepage, About, both directories, every Markdown entry and the 404 page. React hydrates the interactive controls.

## Development

Use Bun 1.4.4 and the checked-in lockfile.

```sh
bun install --frozen-lockfile
bunx playwright install chromium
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

Follow the [editorial guide](EDITORIAL.md) when writing or updating an entry. Put articles in `posts/YYYY-MM-DD-post-slug/README.md` and case studies in `projects/project-slug/README.md`. Start each file with its title as a level-one Markdown heading. Keep inline media in the same folder and reference it by relative path. The folder names define the permanent URLs.

Projects can provide `category`, `order`, `kind`, `period`, `stack` and `links` in `project.json`. Use `Hardware`, `Web` or `Tools` for category. Uncategorized projects remain in All. The first paragraph introduces the project. Each resource link has a `label` and `url`. Put the primary action first. The homepage gallery is curated in `src/components/Orbit.tsx`. The Projects directory includes every published project.

The GitHub Pages workflow syncs the published brand, checks TypeScript, runs the production build and build tests, and deploys pushes to `master`. It also runs on a schedule. Local development uses the vendored brand. The custom domain, verification file and canonical URLs are part of the deployed site.

## Project and blog covers

Place a **2560 × 1920 PNG (4:3, sRGB)** named `cover.png` in `projects/<slug>/` or `posts/<dated-slug>/`. Leave at least 128 pixels of internal safe padding on every edge and keep the outer corners square. The site applies its own corner radius. Replace an existing `cover.png` in place. For an entry using `cover.jpg`, `cover.webp` or a legacy `source` setting, adding `cover.png` selects the new file automatically. Update the optional description if the subject changes. The viewer opens the unchanged original.

Sharp generates 4:3 WebPs with preview targets of 384, 768 and 1200 pixels wide and feature targets of 640, 960 and 1440 pixels wide. It caps and deduplicates candidates using the source dimensions, preserves the entire image and adds transparent space to derivative edges only when legacy proportions require it. Embedded media keeps its native ratio. The 1200 × 630 Open Graph JPEG contains the complete cover on an opaque brand background.

Describe the image in an optional `media.json` file.

```json
{
  "alt": "NeonOS running on an ESP32 next to its OLED display"
}
```

Legacy `source` is used only when no cover exists. Older `alternate` files still get responsive variants. The builder ignores legacy crop, padding and background instructions. Entries without source imagery use a text-only layout and share the NeonOS social image.

The first page in a browser tab eagerly loads its own images, including offscreen gallery slides and embedded media. After those images settle, a generated, content-versioned manifest warms the remaining published artwork, responsive variants and full-size originals with three low-priority image requests at a time. Successful preloads stay referenced for that document; later navigations reuse the browser HTTP cache. A session marker skips a completed warmup for the same asset version; failures can retry on later pages. Browser cache eviction and HTTP freshness still apply; no offline storage or loading overlay is introduced.

Generated JSON, responsive media and prerendered pages live under ignored output directories. Edit the Markdown, source media and metadata to publish changes.

## Design and accessibility

See the [design system](docs/design-system.md) for component roles, interaction states and responsive behavior.

Colors, semantic roles, radius and typography come from `@amansanoj/brand`. The deployment script verifies the package archive before refreshing the vendored CSS and tokens. The web build serves licensed Instrument Sans and Geist locally in WOFF2 format. The source font files also support offline social image generation.

Native links and form controls support browsing, project selection and reading before hydration. The theme switch follows the OS until a reader selects a preference. The full-size image dialog supports touch and keyboard controls. Fine pointers and keyboards can use the optional magnifier. The site retains article highlights, reading progress, visible focus states and reduced-motion behavior.

Component sources, design decisions and the React Bits catalog review are documented in [the design review](docs/portfolio-v3.md). Third-party licenses are kept in `public/assets/vendor/`.

The editorial inventory and Stage 5 research notes are in [the handoff](docs/stage-5-handoff.md). The separate [Stage 4.5 history plan](docs/stage-4.5-history-plan.md) records measured repository sizes, dates and identities that need review, and the deferred history-cleanup procedure.

Article folders can include a `post.json` with a `topic` string and a `tags` array of strings. Reuse established labels when they describe the article accurately. The Blog filters use those labels and the publication year from the folder name.

Projects can add a `completed` field in `YYYY-MM` format when the completion month is documented. The build separately refreshes `lastUpdated` from the default branch of each project’s GitHub repository. An optional `lastUpdated` date in project metadata is reserved for independently verified updates when repository activity is unavailable. CI uses `GITHUB_TOKEN` and restores the last successful date cache. The verified seed provides an offline baseline for a fresh checkout. Both activity sorts leave undated projects after dated projects.

## Personal activity and review

About ranks public repositories by the number of distinct commits authored
by `amansanoj` (account ID 72658023) with Git committer timestamps in the
rolling 24 hours preceding the refresh. It displays the newest verified
commit from the highest-count repository. Ties favor the latest commit,
then repository name. A SHA repeated across branches counts once per
repository. Issues, reviews and pull-request events are not commits and
are not included in this ranking.
Commit search can find work across owners but indexes default branches.
Public events can reveal recent pushes to other refs, but GitHub delays
and caps that feed. GraphQL contributions with authentication discover
additional repositories, subject to GitHub's contribution rules.
Direct REST histories on discovered repositories and branches can find
commits before search indexes them. The same authorship and anonymous
SHA checks apply to forks, archived repositories and the portfolio itself.

Production uses the read-only public-repository fine-grained PAT named
`portfolio-prod-public-activity-ro`. Create it with a one-year expiration
and store the value as the repository Actions secret
`PORTFOLIO_PROD_PUBLIC_ACTIVITY_RO`. Only the activity refresh step exports
the environment variable of the same name. To rotate, create a replacement
with the same access and expiration policy, update the secret, verify a
workflow run and revoke the old credential. An unavailable or rejected
token leaves a smaller anonymous REST budget.

GitHub offers no exhaustive account-wide index of all commits across every
public ref. The scan pages through up to 1,000 matching search results, three pages
each of public events and personal repositories, up to 100 contribution
repositories, and paginated branches and 24-hour histories in discovered
repositories. Request budgets and a 60-second discovery deadline can
reduce coverage; the ranking is based on discovered commits, not a
guarantee of an exhaustive account-wide count. Anonymous verification
tries the latest commit in up to 12 ranked repositories. The cached item
helps rediscover a repository and is eligible as a labeled fallback only
when no new candidates are found and its commit is still in the window.
It must pass renewed anonymous verification. If no eligible recent commit
can be verified, the site shows only the profile link.

Pages refreshes on pushes to master and every six hours. Each scheduled
run rebuilds the static Pages artifact. A separately served activity
snapshot could avoid rebuilding, but would require another published
endpoint and a browser fetch. Project timestamps remain independent.

For changes to the masthead, About or reading layout, the Visual review
pull request check compares two static builds. Download its artifact and
open index.html locally. To reproduce it, serve the base and proposed
dist directories at 127.0.0.1 ports 4301 and 4303, install Playwright Chromium
and run `node scripts/visual-review.mjs ../review`. Captures stay outside Git.

## Search discovery

Prerendering emits canonical metadata and JSON-LD in the initial HTML. The sitemap contains the public trailing-slash routes only. Filtered directories share the base directory canonical. The 404 page is excluded and marked noindex.

The Pages checkout includes Git history so the build can date changes to article and case study folders. Shallow and exported builds omit unverified modification dates. Project repository activity remains separate. The masthead and favicons use the AS initials in Geist Bold. Content preparation generates transparent 128px PNGs from the synced light and dark primary tokens, a true ICO fallback, and an opaque 180px Apple touch icon using the light theme background. The tab icons follow the browser color scheme.

After publishing, confirm access to the amansanoj.com property in Google Search Console. If necessary, add the HTTPS URL-prefix property and verify with the existing HTML file or meta tag if the supplied verification value matches. Otherwise install the new verification value from Search Console. Submit `https://amansanoj.com/sitemap.xml` under Sitemaps. Use URL Inspection on the home page, About, an article and a case study to check crawling and Google's chosen canonical.

### Technical diagrams

Use a Mermaid fence in a project or article. For a mobile-friendly flowchart,
start with `flowchart TB`, then add `accTitle:` and `accDescr:` on separate
lines. Describe the important relationships in the description. Choose roles
by what each node does in the depicted system.

- `class A core` uses blue for primary participants, core processing stages
  and ordinary execution. A diagram may use blue throughout.
- `class B supporting` uses gold for auxiliary components, external services
  and independent data sources. A routine stage in the main path is core.
- `class C corrective` uses rose for corrections, decisions, feedback and
  exceptional or conditional behavior. Use this role where the node's
  behavior warrants it, regardless of its prominence.

Ordinary connectors are solid blue. For an auxiliary connection, use a unique
edge ID such as `A support_storage@--> B` to match the supporting node in gold. For a corrective or conditional route, use Mermaid’s dotted arrow syntax
`A -.-> C`. The portfolio renders dotted arrows as dashed rose connectors. Use neutral labels and structural elements. Describe
the relationship in labels or accessible text so the meaning survives
without color. The site's overall color proportions do not set quotas for
individual diagrams.

The Markdown preparation step uses offline Playwright Chromium to lay out
the diagram using the included display font. It strips active content and
keeps an inline vector with its view box, title and description. Repeated
source diagrams share their render within a build. The SVG works without
JavaScript. Hydration adds a button that uses the shared image viewer.
Wide diagrams scroll within the article. Invalid or unsupported markup
falls back to a readable source block and emits a build warning.
Diagram fences cannot override renderer configuration.
