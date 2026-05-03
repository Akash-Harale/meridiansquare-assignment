# CSS / Theme Governance Plan — MeridianSquare

## The core principle

One file, `src/styles/theme.css`, is the single source of truth for every visual decision. The UI designer exports token values from Figma into this file; React consumes it. Neither side can drift without the other noticing.

---

## How the theme file is structured and imported

`theme.css` is organised in three sections:

1. **CSS custom properties on `:root`** — Every Bootstrap variable (`--bs-primary`, `--bs-body-bg`, etc.) is overridden here using the exact values the UI designer names in Figma. Alongside Bootstrap variables, MeridianSquare-specific tokens use a `--ms-` prefix to distinguish platform concerns from Bootstrap's defaults. Examples: `--ms-card-shadow`, `--ms-navbar-height`, `--ms-financial-positive`.

2. **Global element overrides** — Typography rules that cannot be expressed as Bootstrap variables (e.g., serif headings for editorial gravitas, sans-serif for all UI chrome) live as element selectors in this file. This gives us a clean two-font typographic system without touching any component.

3. **Bootstrap component overrides** — Where Bootstrap's default component styles need adjustment (card headers, button hover states, badge text size), the overrides are written here using the same Bootstrap class names. Components are never restyled from within React component files.

**Import order in `main.tsx`:**
```
bootstrap/dist/css/bootstrap.min.css   ← Bootstrap base
bootstrap-icons/font/bootstrap-icons.css
bootstrap/dist/js/bootstrap.bundle.min.js
./styles/theme.css                      ← our overrides (must come last)
```
Because `theme.css` is imported after Bootstrap, CSS variable declarations on `:root` win the cascade without `!important`. Bootstrap's own components reference `var(--bs-primary)` internally — when we redefine that variable, every Bootstrap component inherits the new colour automatically.

---

## How React consumes the shared CSS

React components use only Bootstrap utility classes and component classes (`btn btn-primary`, `form-control`, `card`, `badge bg-success`). They never declare colours, spacing, or typography inline or in component-scoped CSS. When a component needs a value that doesn't map to a Bootstrap utility, it reads a CSS variable: `style={{ color: 'var(--ms-financial-positive)' }}`. This is the only permitted pattern for accessing design tokens in JSX.

---

## How we align implementation with Figma

The UI designer maintains a Bootstrap-based Figma library where each token (colour, radius, shadow, spacing) is named identically to its CSS variable counterpart. For example, Figma's "Primary/600" maps to `--bs-primary: #1B3A6B` in `theme.css`. When the designer updates a token in Figma, they also update the corresponding variable in `theme.css` — one file, one PR. Because all components reference variables rather than hard-coded values, the entire UI updates from that single change.

Figma component names map directly to React component names: Figma's "PropertyCard" → `PropertyCard.tsx`, Figma's "FilterPanel" → `FilterPanel.tsx`. This 1:1 mapping makes design-to-code handoff mechanical, not interpretive.

---

## How we prevent CSS drift as the codebase grows

**Structural enforcement — no local CSS files.** The project has no `Component.module.css` files and no `styled-components`. All styling flows through Bootstrap classes + `theme.css`. When there is no mechanism for local styles, local styles cannot be added accidentally.

**ESLint + code review.** A custom ESLint rule (or PR template checklist) enforces: (a) no inline `style` props except for consuming CSS variables or layout-specific dynamic values, (b) no colour hex codes outside `theme.css`, (c) no font-family declarations outside `theme.css`.

**Component primitives as the guardrail.** Because all buttons go through `AppButton`, all inputs through `FormInput`, and all feedback through `AlertBanner`, a developer cannot inadvertently create a differently-styled button by writing `<button className="btn btn-warning">`. They must use `<AppButton variant="warning">`, which routes through the established pattern.

**Periodic design token audits.** Before each release, `theme.css` is compared against the Figma token export. Any divergence is treated as a bug, not a style preference.

---

## How we enforce consistency across multiple developers

1. **The `ui/` primitives directory is the only approved source of UI elements.** New developers are onboarded to this rule on day one: "if it doesn't exist in `components/ui/`, propose it there — don't invent it inline."

2. **PR checklist.** Every PR touching UI includes a check: does this PR introduce any colour, font, or spacing value outside `theme.css`? Does it use `AppButton` instead of raw buttons?

3. **Storybook (planned).** Each primitive in `components/ui/` would have a Storybook story. This creates a living component catalogue developers browse before building, reducing duplication.

---

## How we support white-label theming for different clients

The architecture already supports white-labelling because `theme.css` is the only place design values live.

For a second client (e.g., a partner fund operating the same platform under their brand), the process is:

1. Create `src/styles/theme-clientB.css` with the client's palette, typography, and spacing.
2. In `vite.config.ts`, expose a build-time environment variable `VITE_THEME`.
3. In `main.tsx`, dynamically import the correct theme file:
   ```ts
   const theme = import.meta.env.VITE_THEME ?? 'default';
   await import(`./styles/theme-${theme}.css`);
   ```
4. Build with `VITE_THEME=clientB npm run build`.

Every React component continues to use the same Bootstrap class names. The new theme file redefines the CSS variables, and Bootstrap's internal references to those variables do the rest. No component file changes. No component re-testing. The entire product reskins from a single CSS file swap.

This approach scales to N clients with N theme files and zero component duplication — the ideal white-label architecture.
