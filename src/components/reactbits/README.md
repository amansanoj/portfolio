# React Bits Components

## Text Effects

- FuzzyText.jsx uses the full JavaScript component pasted from React Bits. The only source adjustment marks the canvas ready after drawing, so the static fallback stays visible until the font and canvas are ready. NotFound.tsx loads it only on the 404 route, uses current brand ink, disables RGB splitting and the intro flash, and unmounts the animation for reduced motion or a hidden tab.
- ShinyText.tsx and ShinyText.css are the original upstream React Bits component and stylesheet. HeadingShine supplies theme-resolved brand primary/secondary colors, a repeating sweep, and a plain text fallback for SSR and reduced motion.
- SplitText adapts the word lift to navigation and project/post title links. It preserves natural wrapping and the accessible text, and runs only on hover/focus with a fine pointer and no reduced-motion preference.

Sources: TextAnimations/FuzzyText, TextAnimations/ShinyText, and TextAnimations/SplitText in the React Bits repository. All licensing remains in the shared React Bits license file.

## Landing Page

CardSwap.jsx/css and LogoLoop.jsx/css are the original JavaScript + CSS sources pasted by the user. SpotlightCard.tsx/css is the original TypeScript + CSS source from https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/Components/SpotlightCard.

The homepage uses LogoLoop with pause, drag and a static scrollable list for reduced motion. The Orbit gallery uses native links and CSS perspective to keep the imagery accessible before hydration. Its adjacent image treatment is inspired by Circular Gallery. CardSwap and SpotlightCard remain available for reference.

[Variable Proximity](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/TextAnimations/VariableProximity) adapts the Gaussian falloff to the local Instrument Sans weight range. Fixed letter slots preserve layout. Pointer events schedule a single animation frame and CSS interpolates the result.

## Case-study media

ScrollExpand adapts the upstream clip-path and smoothstep media zoom to native document scroll. The figure keeps its intrinsic layout and full-resolution viewer. Intersection observation suspends offscreen work, and reduced motion renders the complete image. [Source](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/Animations/ScrollExpand)
