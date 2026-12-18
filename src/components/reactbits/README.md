# React Bits Components

## Text Effects

- FuzzyText.jsx uses the full JavaScript component pasted from React Bits. The only source adjustment marks the canvas ready after drawing, so the static fallback stays visible until the font and canvas are ready. NotFound.tsx loads it only on the 404 route, uses current brand ink, disables RGB splitting and the intro flash, and unmounts the animation for reduced motion or a hidden tab.

Sources: TextAnimations/FuzzyText in the React Bits repository. All licensing remains in the shared React Bits license file.

## Landing Page

The homepage uses the original user-supplied [LogoLoop](https://github.com/DavidHDev/react-bits/tree/main/src/content/Animations/LogoLoop) JavaScript and CSS sources with pause, drag and a static scrollable list for reduced motion. The Orbit gallery uses native links and CSS perspective to keep the imagery accessible before hydration. Its adjacent image treatment is inspired by Circular Gallery.

[Variable Proximity](https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/TextAnimations/VariableProximity) adapts the Gaussian falloff to the local Instrument Sans weight range. Fixed letter slots preserve layout. Pointer events schedule a single animation frame and CSS interpolates the result.
