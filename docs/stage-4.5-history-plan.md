# Stage 4.5 Historical Date and Git Cleanup Plan

Prepared against `origin/master` at `fcfce8d4f0dcc531aa1e013790796a5e37d4c8c2` on 13 December 2026. This is a review document. No Git history has been rewritten, no remote refs have been deleted, and no historical dates have been changed.

## Measured baseline

| Measure | Before the working-tree cleanup | Method |
| --- | ---: | --- |
| Current packed Git object store | 15,248,981 bytes (14.54 MiB; `git count-objects -vH` rounds to 14.60 MiB) | `.git/objects/pack/*.pack` |
| Loose / packable objects | 0 / 0 | `git count-objects -vH` |
| Packed objects | 2,205 | `git count-objects -vH` |
| Reachable commits on `master` | 227 | `git rev-list --count origin/master` |
| Tracked files | 209 | `git ls-files` |
| Tracked file contents | 12,036,078 bytes (11.48 MiB) | Sum of unique blob sizes in `HEAD` tree |
| Checkout working files, excluding `.git` | about 13 MiB | `du -sh --exclude=.git .`, before dependency installation/build |
| Production build output | 7,256,619 bytes (6.92 MiB), 150 files | `du -sb dist` and `find dist -type f | wc -l` after the baseline production build |

After the working-tree cleanup, before committing: 170 tracked files / 4,835,158 bytes of tracked content; the checkout uses 4,926,593 bytes when `.git`, dependencies, build output, and generated caches are excluded. `dist/` measured 7,256,641 bytes across the same 150 files, a 22-byte difference from baseline; no application code, route, or production source asset changed. The Git pack remains 15,248,981 bytes because deleting files from the current tree does not remove their historical objects.

These are measurements of the pre-cleanup `master` tree. A history-rewritten pack has not been made, so post-rewrite savings are estimates only.

## Historical review artifacts

The following files were checked against tracked source, README links, build scripts, and GitHub workflows. They were visual QA captures; production, prerendering, CI, and active documentation do not consume them. The written visual-review record and design notes are retained.

| Path | Current bytes before cleanup | Distinct historical blobs | Logical blob bytes in history |
| --- | ---: | ---: | ---: |
| `docs/review/` (screenshots only; keep `README.md`) | 772,852 | 10 | 772,852 |
| `docs/next/` | 452,616 | 8 | 857,964 |
| `docs/finish/` | 1,272,274 | 12 | 1,272,274 |
| `docs/motion/` | 3,239,877 | 10 | 3,239,877 |
| `docs/stage-2/` | 1,499,216 | 5 | 1,499,216 |
| **Working-tree artifacts removed** | **7,236,835** | **45** | **7,642,183** |

The working-tree figure excludes the retained 2,998-byte `docs/review/README.md`. The history figure is the unique uncompressed blob content for the 45 removed capture files, including both versions of the four revised `docs/next` images. Git pack accounting identifies 7,517,883 bytes (7.17 MiB) of currently stored compressed blob data for these capture paths; this is a direct object measurement, not a promised post-repack saving.

The active `.github/workflows/visual-review.yml` captures comparisons into temporary workflow artifacts with 30-day retention. It does not read the checked-in `docs/*` captures. `docs/portfolio-v3.md`, `README.md`, and the text in `docs/review/README.md` remain useful; the last now records the old review’s scope and local metrics without links to deleted screenshots.

## Other historical objects for a later compaction

| Historical path | Finding | Measured distinct blob content |
| --- | --- | ---: |
| `assets/certificates/` | Removed from the current tree by commit `a7db6e8` (“chore: remove certificates and associated automation”); no current route or build consumes it. It contains old certificate images/automation. This plan does not reproduce or expose their content. | 14 distinct blobs; 2,840,078 logical bytes across its history |
| Earlier `assets/` implementation files | The 2026-11-10 Vite/React/Bun migration removed the old game script, old font, backgrounds, icons, and previous asset paths. Some vendor files were moved to `public/assets/vendor`; shared blob IDs will remain stored when referenced at their current paths. Review exact OIDs at compaction time so live assets are not removed. | Not included in the estimate above |
| Project and blog covers | Artwork is scheduled for replacement after this pass. Keep the replacement work out of the rewrite until all final art is committed; then inventory every superseded cover object and include only the old blobs. New artwork must remain in the rewritten tree. | Not included in the estimate above; recalculate after replacement |

The combined candidate screenshot and certificate set is 59 removed capture/certificate images or videos plus one retained review README. Excluding that retained README, the selected objects contain 10,482,261 logical bytes and occupy 10,094,980 bytes as distinct packed blob entries at the measured baseline. A rewritten and repacked repository will not necessarily shrink by this exact amount: commit/tree objects, delta dependencies, GitHub’s server repack, and any objects shared with retained paths affect the final result. The actual saving can only be reported after a trial rewrite and repack.

### Proposed future filter scope

After cover replacement and author approval, remove historical versions of:

- Capture files under `docs/review/` except `docs/review/README.md`, plus all content formerly under `docs/next/`, `docs/finish/`, `docs/motion/`, and `docs/stage-2/`.
- `assets/certificates/` including its obsolete automation and images.
- Any superseded cover blobs confirmed by the post-replacement object inventory.
- Other deleted legacy paths only when a source/workflow and object-ID review confirms no current production use and no need for historical recovery.

Do not remove `docs/portfolio-v3.md`, current published assets, active scripts, source repositories, or new replacement artwork. Check whether an old blob is also referenced by a retained path before claiming it will be reclaimed.

## Date correction map

No correction is proposed from the evidence currently in this repository. “Current date” below is the publication or completion date currently asserted in content. Slugs and the generated `post.date` agree, but the posts were migrated to this repository together and their migration commits do not prove their original publication dates. A blank correction is deliberate; do not infer a date from project-repository activity.

| Entry / affected field | Current date | Proposed corrected date | Evidence and status |
| --- | --- | --- | --- |
| GardenX school-farm article publication (`posts/2025-06-07-…`; `post.date` derived from slug) | 2025-06-07 | No change proposed | Migration commit `78ed33b` is dated 2026-11-09 and does not establish the earlier publication date. Article text documents project activity but not publication evidence. Verify against original publication records. |
| CBSE PVR report publication | 2026-05-22 | 2026-06-02 (approved) | Completed case study dated to the documented CERT-In appreciation; historical Git dates remain unchanged. |
| ClarityAI article publication | 2026-07-02 | No change proposed | Same migration commit; event participation is not publication evidence. |
| VLC transfer article publication | 2026-07-11 | No change proposed | Same migration commit; no independent publication record. |
| iPhone recovery article publication | 2026-07-19 | No change proposed | Same migration commit; verify device/version chronology separately from publication date. |
| NeetCode routine article publication | 2026-08-28 | No change proposed | Same migration commit; current text may be stale, but that does not establish a different publication date. |
| eMudhra article publication | 2026-11-09 | No change proposed | First current-tree commit `08c0a1a` is dated 2026-11-09; the folder date and source event chronology agree at day level, but no separate publication record is present. |
| Falak Academy completion (`projects/falak-academy/project.json`) | 2024-08 | No change proposed | Explicit `completed` field and `period: June 2024 - August 2024`; the old portfolio-v1 source note is linked. Confirm with original project records if a day-level date is needed. |
| GardenX completion (`projects/gardenx/project.json`) | 2025-03 | No change proposed | Explicit `completed` field and `period: December 2024 - March 2025`; article text gives the same period. No day-level completion date asserted. |
| Seven other project completion dates | Not recorded | None | No `completed` values. `lastUpdated`/seed dates are GitHub default-branch activity only and must not be substituted for completion. |

Git audit results: there are 227 commits on `master`. No author-date/committer-date difference exceeds 24 hours in the current reachable history; that check cannot prove an earlier rewrite did not change both dates. Articles were introduced in migration commits on 2026-11-09 and project README files together on 2026-11-10, so original publication/completion dates cannot be reconstructed from those migration timestamps alone. Preserve existing dates until primary evidence is supplied or recovered from original repositories/platforms.

## Historical Git identity audit

The requested identity for all new commits is **Aman Sanoj `<72658023+amansanoj@users.noreply.github.com>`**. The checkout’s prior local Git configuration did not match that identity; the new cleanup commit uses the requested name and email.

Existing reachable history contains these author/committer identity groups (counts are commits):

| Count | Author identity | Committer identity |
| ---: | --- | --- |
| 44 | Aman Sanoj `<72658023+amansanoj@users.noreply.github.com>` | Same |
| 10 | Aman Sanoj `<72658023+amansanoj@users.noreply.github.com>` | GitHub `<noreply@github.com>` |
| 27 | Aman `<amansanoj@users.noreply.github.com>` | Same |
| 99 | Aman Sanoj `<amansanoj@users.noreply.github.com>` | Same |
| 34 | Aman Sanoj (legacy Gmail identity; address omitted) | GitHub `<noreply@github.com>` |
| 7 | Aman Sanoj (legacy Gmail identity; address omitted) | Same |
| 3 | Aman Sanoj `<72658023+AmanSanoj@users.noreply.github.com>` | GitHub `<noreply@github.com>` |
| 1 | Aman Sanoj (machine-local address; value omitted) | Same |
| 2 | `github-actions[bot] <github-actions[bot]@users.noreply.github.com>` | Same |

These historical identities are recorded for review only; this pass does not rewrite them. Correcting identities requires the same history rewrite and external coordination as object cleanup.

## Branch, tag, and reference audit

- Remote: `origin` is `https://github.com/amansanoj/portfolio.git`; only remote branch discovered is `origin/master`, the production branch. `origin/HEAD` points to it.
- Local branches before this pass: `work` at `c4ce454` and the new `master` tracking `origin/master`. `work` is an ancestor of current `master`, with no unique commits. It is retained locally as a recovery convenience; no remote branch or tag was deleted.
- Tags: none found locally or remotely after `git fetch --all --tags --prune`.
- No other stale remote development branch, unmerged branch, or tag was visible in the fetched refs. Recheck the live remote’s refs and open pull requests immediately before any future rewrite.
- Recommendation: leave `master` as the sole production branch. The old local `work` branch can be removed after the author confirms it is no longer useful. Do not delete any remote branch or tag without explicit approval.

## History rewrite impact and recovery

This remains a later operation, after all replacement cover artwork is committed and this plan is reviewed. It requires a force update of `master`; this pass does not perform it.

- Affected GitHub branch: `master`; local `master` and `origin/master` tracking ref must be updated to the rewritten history. There are no tags to rewrite at this baseline. Preserve `work` until its use is confirmed.
- Commit IDs: every descendant commit whose tree or parent changes after a removed object was introduced receives a new SHA. This includes merges, release/action commit references, and subsequent commits whose parents change. The rewritten commit graph must be compared before publishing.
- Pull requests and external references: open PRs based on old SHAs may need rebasing or may become stale. Closed/merged PR records may remain on GitHub, but old commit links, copied SHA references, forks, local clones, CI caches, and third-party mirrors can continue to point at old objects. Contributors will need to rebase or reclone. Check current PR/ref state and communicate the rewrite before pushing.
- Recovery: before rewrite, create a fresh mirror clone and `git bundle create` backup containing every ref; checksum both and store them outside this checkout. Record `git show-ref` output and current production SHA. Freeze writes during rewrite. If verification or deployment fails, restore `master` from the saved ref/bundle with an approved force update.
- Verification after a trial rewrite: inspect all intended refs, `git fsck --full`, prove the excluded old paths and old cover blobs are absent while replacements and retained README exist, measure pack/working-tree/build sizes, run TypeScript/build/unit/browser checks, verify all prerendered routes and local images/Mermaid/SEO outputs, and compare the rewritten site with the pre-rewrite build. After the approved push, verify `origin/master`, GitHub Pages workflow completion and `https://amansanoj.com` deployment.

## Build and regression baseline

The baseline build produced 21 prerendered routes. The original package scripts are `check`, `test` (production build plus 15 build tests), and `test:e2e` (production build plus 86 Playwright cases).

### Production architecture audit

- The production stack remains React 19, TypeScript, Vite 8, and Bun 1.4.4. The build prepares Markdown and responsive media, creates static HTML for the home, About, both collection pages, nine projects, seven posts, and 404, then publishes the generated `dist/` directory through GitHub Pages. No framework or content-system migration is needed.
- `scripts/sync-brand.ts` verifies and syncs the published brand package into vendored CSS/tokens. `scripts/refresh-activity.ts` queries public repository activity; the workflow schedules it four times daily and isolates its optional read-only secret under `PORTFOLIO_PROD_PUBLIC_ACTIVITY_RO`. Project activity and personal activity have separate caches/paths and are not treated as completion dates.
- `scripts/lib/content-images.ts` handles responsive images, `scripts/lib/mermaid.ts` renders diagrams and sanitizes their SVG, `scripts/lib/seo.ts` generates canonical/social/structured metadata, and `scripts/prerender.tsx` writes the static routes and sitemap. `robots.txt`, custom domain, and Google verification files are retained from `public/`.
- The existing app still provides the homepage gallery and motion, theme control, global and collection search, sorting/filtering with URL state, collection return/scroll restoration, image viewer, reading progress, accessibility/reduced-motion support, and both themes. Tests cover route links, image references, Mermaid, metadata, sitemap/build output, activity privacy and repository-date fallback, keyboard/touch interaction, and responsive layouts.
- I inspected package imports, workflow/script references, lazy-loaded routes, Markdown media, metadata, and public asset paths. Every declared runtime dependency is referenced by source; scripts and helper components are in active build, page, workflow, or documented component use. The imported CSS is wired through `src/main.tsx` or component imports. I found no sufficiently proven unused dependency, React component, stylesheet, CSS rule, or production asset to remove safely, so this pass makes no application-code or dependency changes.
- The only tree removals are review captures in `docs/`; they are not copied from `public/` and are not consumed by the build or deployment. Consequently production assets and routes are unchanged. The build output is 7,256,641 bytes across 150 files after cleanup, compared with the 7,256,619-byte baseline.

- TypeScript/check: passed after installing the lockfile with Bun 1.4.4. Initial diagram warnings were due to missing Playwright Chromium; installed the matching browser and reran.
- Production build and build tests: passed; 15 passed, 0 failed. Build rendered five Mermaid project diagrams and generated 21 static routes.
- Browser suite before cleanup: 85 passed, 1 failed in `tests/browser/motion.spec.ts` (“Gallery supplies the only shared photo for its case study and supports Back”), timing out while waiting for a `::view-transition-old/new(...)` name. After cleanup: 85 passed, 1 failed in `tests/browser/site.spec.ts` (“direct route loads hydrate the original heading and activate delayed features”) because two lazy search scripts were reported as failed requests; running that case alone reproduced the failure. These two runs fail at different browser checks. No app source or test code changed in this pass. The remaining appearance, navigation, search, theme, responsive, accessibility, SEO, image, Mermaid, and route checks passed in those runs.
- GitHub Actions deploy workflow builds with Bun 1.4.4, syncs brand tokens, refreshes public GitHub activity, runs `check` and `test`, then publishes GitHub Pages. The existing E2E suite is not run by that deploy workflow.
- GitHub Actions run [49110936518](https://github.com/amansanoj/portfolio/actions/runs/49110936518) for commit `c151e1e` completed successfully, including the Pages deploy job. After deployment, `https://amansanoj.com/` and `/sitemap.xml` returned HTTP 200; the sitemap contained 20 canonical URLs. The action build/test passed; the separate local Playwright caveat above remains.

## Remaining approval point

Review this date/identity map and the proposed future object paths before any history rewrite or force push. The author should also confirm timing for replacement cover artwork. No history rewrite is part of the current cleanup commit.

## Follow-up: browser regression investigation

Investigated and fixed 13 December 2026:

- **Direct-route lazy search failures were test-induced request cancellations.** `GlobalSearch.open()` intentionally starts `import('../lib/site-search')` asynchronously, so the dialog becomes visible before the `site-search` and shared `search-terms` chunks finish loading. The hydration test closed the dialog and immediately navigated to the next URL; Chromium reported `net::ERR_ABORTED` for the in-flight imports. Both hashed files existed in the generated `dist/assets/`, and the same routes work when navigation waits for search results. The test now searches for GardenX and waits for the option before continuing. It also includes Chromium’s failure reason in any future script-request assertion. This was not a production load failure or stale asset reference.
- **The gallery view-transition failure was a production opt-in timing race.** In failing runs, Chromium emitted `pageswap` with a transition for the outgoing homepage, but the incoming project page’s `pagereveal` had no `viewTransition`, although the stylesheet eventually contained the opt-in and reduced motion was not requested. The browser was discovering `@view-transition { navigation: auto }` from the external CSS too late for some cross-document navigations. The rule now lives in a small inline head style, still conditional on `prefers-reduced-motion: no-preference`; the visual transition styles remain in the stylesheet. The test now records explicit `no-transition`/`transition-error` state so a skipped transition still fails clearly.
- **Verification after the fix:** the gallery cross-document transition case passed 100 consecutive runs; `bun run check`, `bun run test` (15/15), and `bun run test:e2e` (86/86) passed. The inline opt-in changes navigation timing only and do not change page layout or artwork.
