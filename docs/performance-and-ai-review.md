# Performance Considerations — MeridianSquare

## Rendering optimisation

**`useMemo` for derived data.** In `PropertiesPage`, the sorted property array is wrapped in `useMemo(() => sortProperties(properties, sort), [properties, sort])`. Sorting is O(n log n) — memoisation ensures it only re-runs when the data or sort key changes, not on every render triggered by unrelated state (e.g., the mobile filter toggle).

**`useCallback` for stable references.** The `loadProperties` function in `PropertiesPage` is wrapped in `useCallback`. Without this, it would be recreated on every render and invalidate the `useEffect` dependency array, causing unnecessary API calls. The same pattern is applied to event handlers in `OTPInput` to prevent child re-renders from parent state changes.

**300ms debounce on filter changes.** `PropertiesPage` uses a `setTimeout` in `useEffect` to debounce filter application:
```ts
useEffect(() => {
  const timer = setTimeout(() => loadProperties(filters), 300);
  return () => clearTimeout(timer);
}, [filters, loadProperties]);
```
This prevents an API call on every keystroke in the location search field. In production with a real backend, this is the difference between 1 request and 15 requests per search interaction.

**Skeleton loading (no layout shift).** `SkeletonCard` matches `PropertyCard`'s exact dimensions. The grid renders 6 skeletons during loading, so the page doesn't collapse and re-expand — zero cumulative layout shift (CLS). This is a Core Web Vital metric that affects both UX and SEO.

**Lazy image loading.** All `<img>` tags in `PropertyCard` use `loading="lazy"`, deferring off-screen image loads. On a page with 6–12 property cards, this reduces initial network payload significantly, especially on mobile connections.

**CSS-only hover animation.** The image zoom on `PropertyCard` hover is handled with `style.transform` toggled in `onMouseEnter`/`onMouseLeave`. This triggers only the compositor thread (no layout recalculation), giving 60fps animation without a JavaScript animation library.

---

## API data handling with mock APIs

The mock API (`src/services/mockApi.ts`) is structured identically to how a real REST client would be organised:

- Each function is `async` and returns a typed `Promise<ApiResponse<T>>`.
- Simulated network latency (`delay()`) reflects realistic response times (400–900ms).
- Functions accept the same filter parameters that would be passed as query strings to a real endpoint.

**Replacing mocks with real calls requires changes only in `mockApi.ts`.** All page components call `fetchProperties(filters)` — they are agnostic to whether the implementation is a mock or a real `fetch()` to `https://api.meridiansquare.global/v1/properties`. This clean boundary means the switch to production requires zero changes in UI code.

**Error handling is explicit.** Every API call in pages is wrapped in try/catch, with user-facing error messages surfaced via `AlertBanner`. The loading state and error state are separate — a failed request shows an error banner, not an empty grid.

---

## Handling large property datasets

The current mock returns all properties and filters client-side. For a production dataset of hundreds or thousands of properties, the following changes apply — all in `mockApi.ts` and `PropertiesPage`, with zero component changes:

1. **Server-side filtering.** Pass `PropertyFilters` as query parameters to the API. The server returns a filtered page of results. Client-side filter logic in `mockApi.ts` is replaced with URL parameter construction.

2. **Pagination or infinite scroll.** `PropertiesPage` adds a `page` state variable. Each filter change resets `page` to 1. Scrolling to the bottom increments `page` and appends results. The `PropertyCard` component is entirely unaffected.

3. **Virtual rendering.** If rendering thousands of cards simultaneously, `react-window` or `react-virtual` can be introduced to render only the visible DOM nodes. The `property-grid` CSS class switches from `display: grid` to a virtualised list. Again, `PropertyCard` is unchanged.

4. **Request caching.** A lightweight cache in `mockApi.ts` (a `Map<string, Property[]>` keyed by serialised filters) prevents refetching for a filter combination the user has already seen. In production, React Query or SWR would handle this with stale-while-revalidate semantics.

---

# AI Usage Review

## Tools used

- **Claude (Anthropic)** — primary tool for code generation and architectural reasoning.

## Key prompts

1. "Build a React + Vite + TypeScript + Bootstrap investor onboarding flow (sign up, OTP verify, login) with a shared theme file as the single source of truth for all CSS."
2. "Add a property listing page with a sidebar FilterPanel, PropertyCard grid, skeleton loading, and debounced filter application."
3. "Write a comprehensive CSS governance plan explaining how to prevent CSS drift, align with Figma, and support white-label theming."

## What the AI got right

**Architectural patterns.** The controlled-component pattern for `FilterPanel` and `OTPInput`, the `useCallback`/`useMemo` optimisations, and the clean separation between service layer and UI components were all generated correctly. These are the decisions that matter most for maintainability, and they were sound.

**CSS variable strategy.** The approach of importing `theme.css` after Bootstrap so that `:root` overrides cascade without `!important` is technically correct and was generated without prompting.

**TypeScript types.** The `types/index.ts` file with `PropertyFilters`, `DEFAULT_FILTERS`, and discriminated union types for `PropertyStatus` and `PropertyType` was accurate and well-structured.

**OTP input behaviour.** Keyboard navigation (arrow keys, backspace focus management), paste handling via `clipboardData`, and the `inputMode="numeric"` attribute for mobile keyboards were all handled correctly.

## What the AI got wrong / needed revision

**Over-engineered initial component split.** The first draft had separate `PropertyCardImage`, `PropertyCardFinancials`, and `PropertyCardFooter` sub-components — premature decomposition that added indirection with no reusability benefit. I consolidated these into a single `PropertyCard` with clear internal sections.

**`useEffect` dependency array.** An early draft of `PropertiesPage` had `loadProperties` in the dependency array without `useCallback`, which would cause an infinite loop (effect triggers → new function reference → effect triggers). Fixed by wrapping `loadProperties` in `useCallback`.

**Bootstrap import order.** Initial draft imported `theme.css` before `bootstrap.min.css`. This means Bootstrap's own variable declarations would override our customisations. The correct order is Bootstrap first, theme last — I corrected this and documented it explicitly in `main.tsx` with a comment.

**Generic button variants.** The first draft used raw `<button>` tags in several components. I replaced all of them with `<AppButton>` to enforce consistency — the exact CSS drift pattern the governance plan is designed to prevent.

**Overly long component files.** The initial `PropertiesPage` draft embedded the `FilterPanel` and `PropertyCard` inline. I extracted them to separate files following the single-responsibility principle and the established directory structure.

## What I changed and why

- **Simplified component tree** — removed one unnecessary level of sub-components to keep the hierarchy readable without sacrificing reusability.
- **Added `useCountdown` hook** — the OTP resend timer was initially inline state in `VerifyEmailPage`. Extracting it to `useCountdown` in `hooks/useAsync.ts` makes it reusable for rate-limiting other actions (e.g., resend password email).
- **Explicit `--ms-` prefix** — CSS variables that are MeridianSquare-specific were namespaced with `--ms-` to distinguish them from Bootstrap's `--bs-` variables. This prevents accidental collisions and makes the governance audit easier.
- **Dev helper banners** — added inline `alert alert-info` blocks on the OTP and login pages documenting the mock credentials. These are clearly marked for removal in production and remove the need to read source code during a review demo.
