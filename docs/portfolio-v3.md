# Portfolio 3.0 interaction review

[See the rendered site, before and after](review/README.md) · [Compare the full series](https://github.com/amansanoj/portfolio/compare/3429c56...master)

Move over the name to shift the weight of Instrument Sans. Drag the hardware photographs or select a numbered control to change projects. Open the photograph’s caption to follow that same image into the case study in browsers with cross-document view transitions. The browser still owns navigation, scrolling and history.

On the homepage, try the Macro Pad profile selector to inspect how the same switches map to different apps. In Projects, move through the index with Tab or a pointer to inspect each build, then switch to Gallery to compare them. About lets you step through the workbench. The blog retains a narrower reading measure.

The first iteration used a static editorial opening and generated covers. The shipped version uses only supplied images. Sharp prepares responsive previews and features using the [shared cover specification](../README.md#project-and-blog-covers), keeps originals for zoom, and reuses the NeonOS photograph for shared social metadata. Eight entries with no image use a text layout. No cover artwork is synthesized.

## Interaction choices

The hand-controlled photo stack replaces the autoplay CardSwap. Project-specific technology labels replace LogoLoop. SpotlightCard and ShinyText are absent from the active landing experience. SplitText remains on navigation links and FuzzyText runs only on the 404 page. Magic UI handles theme changes, image inspection, marker strokes and reading progress.

## Candidate source review

The complete catalog includes text, animation, component, micro-interaction and background libraries, installation variants, dependencies and the separate Pro offerings. The comparison below uses the free TypeScript + CSS sources and individual demo implementations. [Catalog](https://reactbits.dev/llms.txt) · [Implementations](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default) · [Examples and prop documentation](https://github.com/DavidHDev/react-bits/tree/main/src/demo)

| Candidate | Mechanism and design decision |
| --- | --- |
| Scroll Expand | React and CSS. The landscape demo varies start dimensions, zoom, scroll distance and hold distance. Adapted for case-study images with native scrolling, offscreen suspension and a full-frame reduced-motion state. |
| Animated Content | GSAP and ScrollTrigger. The demos expose opacity, wipe, stagger, threshold and scrub. Existing motion support covers the editorial transitions. |
| Blur Text | Motion. Word and letter reveals support view, load, click and hover triggers. Prerendered headlines benefit from immediate legibility. |
| Magnet | React spring simulation with damping, strength and maximum offset. The repository already implements fine-pointer magnetic links. |
| Variable Proximity | React and CSS. The per-letter variable-font treatment exposes radius, falloff and smoothing. Adapted for the name with fixed glyph slots, a Gaussian falloff and no idle loop. |
| Chroma Grid | React and CSS. The demo varies grayscale, radius, reveal mode and glow. The hardware's and software's original colors convey project details. |
| Scroll Stack | React and CSS. The example pins pictures and exposes scale, tilt, hold distance and snapping. Ordinary scrolling keeps the collection browsable. |
| Accordion Gallery | GSAP. Configurable expansion, orientation, parallax and click/hover selection. A native figure selector delivers selection on smaller screens with less runtime code. |

## Reviewing milestones

Each completed portion targets `master` as requested. Compare the series from `3429c56`. The repository's existing deployment workflow listens for pushes to `master`. Install the locked dependencies with Bun 1.4.4, run `bun run build`, then `bun run preview` to inspect the prerendered site locally.

## Verification

The release pass ran `bun run check`, `bun run build`, `bun run test` and `bun run test:e2e`. All 21 routes prerendered. Eight build tests and 30 Chromium tests passed. The browser tests include pointer dragging, touch, keyboard navigation, reduced motion, view-transition identity, full-resolution viewing, content integrity and no-script access.

The main JavaScript chunk exceeds Vite’s 500 kB minified warning threshold. The [measurements](review/README.md) are single-run local lab results. Real devices and networks will vary. Cross-document transitions require browser support and fall back to regular navigation.
