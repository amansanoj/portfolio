# UI Components

`@amansanoj/ui` is a React 19 component library with a playground and a shared stylesheet. It uses the CSS variables from my separate brand package for colors, typefaces and corner radii.

## What’s in the package

The repository exports nine component groups: buttons, badges, cards, inputs, text areas, dialogs, dropdown menus, separators and containers. Dialogs and dropdown menus use Base UI primitives. The playground shows those components together and loads the brand styles and component CSS.

The build provides ES modules, CommonJS and TypeScript declarations, with a separate CSS import. Dialog and dropdown-menu subpath builds explicitly mark their client entry points. The repository’s Changesets workflow builds the workspace and handles package versioning and npm publishing.
