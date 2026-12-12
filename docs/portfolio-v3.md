# Engineering journal design review

The opening pairs Aman's name with a manually selected project figure. Macro Pad connects native software to switch input. Tether's subject is playback synchronization. NeonOS connects its physical bridge with Apple Home. A caption, real image and project link give each figure a useful first frame before hydration.

The baseline at `3429c56` includes nine projects and seven articles. Directory thumbnails inherit their source aspect ratios. Homepage project features repeat the same layout and recent posts have text-only previews. The journal design gives the media consistent display sizes while leaving composition and captions specific to the project.

## Interaction choices

The existing CardSwap and LogoLoop provide autoplay discovery. Direct figure selection lets readers control pace, while project-specific technology labels explain where each tool was used. Real imagery and captions carry the information previously framed by SpotlightCard. Give editorial headlines steady brand ink, keep SplitText selective on links and reserve FuzzyText's canvas for the 404 page. The existing Magic UI lens, text highlights, theme switch and reading progress each support a specific reader action.

## Candidate source review

The complete catalog includes text, animation, component, micro-interaction and background libraries, installation variants, dependencies and the separate Pro offerings. The comparison below uses the free TypeScript + CSS sources and individual demo implementations. [Catalog](https://reactbits.dev/llms.txt) · [Implementations](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default) · [Examples and prop documentation](https://github.com/DavidHDev/react-bits/tree/main/src/demo)

| Candidate | Mechanism and design decision |
| --- | --- |
| Scroll Expand | React and CSS. The landscape demo varies start dimensions, zoom, scroll distance and hold distance. Direct selection makes three projects easier to compare. |
| Animated Content | GSAP and ScrollTrigger. The demos expose opacity, wipe, stagger, threshold and scrub. Existing motion support covers the editorial transitions. |
| Blur Text | Motion. Word and letter reveals support view, load, click and hover triggers. Prerendered headlines benefit from immediate legibility. |
| Magnet | React spring simulation with damping, strength and maximum offset. The repository already implements fine-pointer magnetic links. |
| Variable Proximity | React and CSS. The per-letter variable-font treatment exposes radius, falloff and smoothing. Fixed headline metrics keep the masthead easy to scan. |
| Chroma Grid | React and CSS. The demo varies grayscale, radius, reveal mode and glow. The hardware's and software's original colors convey project details. |
| Scroll Stack | React and CSS. The example pins pictures and exposes scale, tilt, hold distance and snapping. Ordinary scrolling keeps the collection browsable. |
| Accordion Gallery | GSAP. Configurable expansion, orientation, parallax and click/hover selection. A native figure selector delivers selection on smaller screens with less runtime code. |

## Reviewing milestones

Each completed portion targets `master` as requested. Compare the series from `3429c56`. The repository's existing deployment workflow listens for pushes to `master`. Install the locked dependencies with Bun 1.4.4, run `bun run build`, then `bun run preview` to inspect the prerendered site locally.
