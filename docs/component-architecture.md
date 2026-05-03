# Component Architecture — MeridianSquare

## Component hierarchy

```
App (router)
├── AuthLayout (wrapper)
│   ├── StepIndicator
│   ├── FormInput
│   ├── AppButton
│   ├── OTPInput
│   └── AlertBanner
│
├── AppNavbar
│
└── PropertiesPage
    ├── FilterPanel
    ├── SkeletonCard (×N, loading)
    └── PropertyCard (×N)
        └── FinancialSummaryCard (on detail page)

PropertyDetailPage
├── AppNavbar
├── FinancialSummaryCard
└── DocumentList (inline, can be extracted)
```

---

## Component categorisation

### Layout components (`components/layout/`)

These own structure, not content. They wrap pages but hold no business logic.

- **`AppNavbar`** — Renders differently based on `isAuthenticated` prop. Stateless regarding data; receives user info as props. This makes it trivially testable and reusable across authenticated and public page shells.
- **`AuthLayout`** — Centred card wrapper shared by Sign Up, OTP, and Login. The brand header and footer regulatory links live here once, not three times.

### UI primitives (`components/ui/`)

Pure, stateless building blocks. No API calls, no router awareness.

- **`AppButton`** — Wraps `<button>` with Bootstrap `.btn`, a loading spinner, and disabled-while-loading behaviour. Every interactive button in the app uses this component — no raw `<button>` tags. This guarantees consistent focus rings, disabled states, and accessible `aria` attributes in one place.
- **`FormInput`** — Combines Bootstrap `.form-label`, `.form-control`, `.invalid-feedback`, and an optional left icon into one component. Eliminates the repetitive boilerplate that causes CSS drift when developers write their own ad-hoc fields.
- **`OTPInput`** — A controlled component rendering N digit boxes with keyboard navigation (arrow keys, backspace auto-focus), paste handling, and accessibility labels. The parent owns the value string — OTPInput never manages its own digit state.
- **`StepIndicator`** — Accepts an array of `{ label }` objects and a `currentStep` index. Adding a step to the onboarding flow requires one array entry change, not a HTML restructure.
- **`AlertBanner`** — API-level feedback (not form validation). Separate from `FormInput`'s inline `is-invalid` pattern because they serve different UX purposes.
- **`SkeletonCard`** — Pixel-matches `PropertyCard` dimensions to prevent cumulative layout shift (CLS) during loading. Driven by CSS `@keyframes shimmer` in `theme.css`.

### Domain components (`components/property/`)

Contain business-domain knowledge but remain presentation-only (no API calls).

- **`PropertyCard`** — Receives a single `Property` object and an `onViewDetails` callback. Renders status badges, financial highlights, funding progress, and the CTA button. The parent (`PropertiesPage`) owns the array and the navigation callback.
- **`FilterPanel`** — Controlled component. Receives `filters` and `onChange` — it never owns state. This pattern means filter state can be lifted, URL-synced, or persisted to localStorage without touching `FilterPanel` itself.
- **`FinancialSummaryCard`** — Accepts a generic `metrics: Metric[]` array. Currently used on the property detail page; could equally power a portfolio overview card or fund-level dashboard without modification.

---

## Reusability strategy

**Controlled over uncontrolled.** Every interactive component (filters, OTP, forms) is controlled — state lives in the page, not the component. This is the single most important pattern for reusability: components become interchangeable building blocks rather than stateful silos.

**Props-driven variation over prop drilling through variants.** `AppButton` accepts a `variant` prop that maps directly to Bootstrap `.btn-{variant}`. Adding a new button style requires zero component changes — just pass a new variant string.

**No API calls inside UI components.** Only pages (`pages/`) call the service layer. Components receive data as props. This means every component can be rendered in Storybook or tests with mock props, no network required.

**Generic over specific.** `FinancialSummaryCard` accepts `metrics: Metric[]` rather than a `FinancialHighlights` object. This one decision makes it reusable on portfolio, fund, and property detail pages without modification.

---

## How the structure scales

**Adding a new page** — create a file in `pages/`, register a route in `App.tsx`. Existing components are immediately available.

**Adding KYC screens** — the `StepIndicator` already accepts any `Step[]` array. The KYC flow would add steps to that array and introduce a `KYCStatusCard` in `components/auth/` or `components/kyc/`. No existing component needs modification.

**Adding an institutional dashboard** — introduce a `components/dashboard/` directory with `PortfolioSummaryCard`, `AllocationChart`, and `TransactionTable`. All would use `FinancialSummaryCard` as their metric display primitive.

**Adding a design system** — the `ui/` primitives are the design system. When MeridianSquare's UI designer delivers Figma components, each maps to one file in `components/ui/`. Consistency is structural, not aspirational.

**Scaling the team** — new developers add components to the established directories and import primitives from `components/ui/`. Code review can enforce: "does this use `AppButton` or a raw `<button>`?" — a checkable rule, not a style guide footnote.

**White-label clients** — swap `src/styles/theme.css`. Every Bootstrap class in every component inherits the new tokens. Zero component-level changes required (see CSS Governance Plan for full detail).
