# MeridianSquare — Frontend Assessment

React + Vite + TypeScript investor platform built for the MeridianSquare frontend assessment.

---

## Submission note — GitHub repository

The assessment requires a GitHub repository link. To publish this:

```bash
git init
git add .
git commit -m "feat: MeridianSquare frontend assessment"
gh repo create meridiansquare-platform --public --source=. --push
# or: git remote add origin https://github.com/<you>/meridiansquare-platform.git && git push -u origin main
```

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite 5 |
| Language | TypeScript (strict) |
| Styling | Bootstrap 5.3 + Bootstrap Icons |
| Routing | React Router v6 |
| API | Mock service layer (`src/services/mockApi.ts`) |

---

## Quick start

```bash
npm install
npm run dev
# → http://localhost:5173
```

**Build for production**
```bash
npm run build && npm run preview
```

---

## Complete scope coverage

### Required (Part 1 — Onboarding)
| Screen | Route | File |
|---|---|---|
| Sign Up | `/signup` | `pages/SignUpPage.tsx` |
| OTP Verification | `/verify-email` | `pages/VerifyEmailPage.tsx` |
| Login | `/login` | `pages/LoginPage.tsx` |

### Required (Part 2 — Property Listing)
| Screen | Route | File |
|---|---|---|
| Property grid + filters | `/properties` | `pages/PropertiesPage.tsx` |

Filters: **location** (text search), **asset type**, **status**, **target yield** (preset bands), **deal size / price range**, **minimum investment**.

### Optional scope (all completed)
| Screen | Route | File |
|---|---|---|
| Forgot Password | `/forgot-password` | `pages/ForgotPasswordPage.tsx` |
| KYC Entry + Status | `/kyc` | `pages/KYCPage.tsx` |
| Property Detail | `/properties/:id` | `pages/PropertyDetailPage.tsx` |

### Required components (all built)
| Component | File |
|---|---|
| `PropertyCard` | `components/property/PropertyCard.tsx` |
| `FilterPanel` | `components/property/FilterPanel.tsx` |
| `FinancialSummaryCard` | `components/property/FinancialSummaryCard.tsx` |
| `KYCStatusCard` | `components/ui/KYCStatusCard.tsx` |
| `DocumentList` | `components/ui/DocumentList.tsx` |

---

## User flow

```
/signup → /verify-email → /login → /properties → /properties/:id
                                              ↓
                                           /kyc
```

### Mock credentials
| Action | Input | Behaviour |
|---|---|---|
| Sign up | Any valid email | Navigates to OTP |
| OTP | Any 6 digits | Verifies and logs in |
| OTP | `000000` | Simulates error |
| Login | Any email + any password | Succeeds |
| Login | Any email + `wrong` | Simulates error |

All `/properties*` and `/kyc` routes redirect unauthenticated users to `/login`, preserving the intended destination in router state.

---

## Project structure

```
src/
├── components/
│   ├── layout/
│   │   ├── AppNavbar.tsx            # Top nav (auth + authenticated states)
│   │   └── AuthLayout.tsx           # Centred card wrapper for auth pages
│   ├── property/
│   │   ├── PropertyCard.tsx         # Individual listing card
│   │   ├── FilterPanel.tsx          # Sidebar filters (price, location, yield + more)
│   │   └── FinancialSummaryCard.tsx # Reusable KPI grid
│   └── ui/
│       ├── AppButton.tsx            # btn wrapper with loading state
│       ├── FormInput.tsx            # label + input + validation
│       ├── OTPInput.tsx             # 6-box digit input with keyboard nav
│       ├── StepIndicator.tsx        # Multi-step progress bar
│       ├── AlertBanner.tsx          # API-level feedback banners
│       ├── SkeletonCard.tsx         # Loading placeholder
│       ├── KYCStatusCard.tsx        # KYC status display (4 states)
│       └── DocumentList.tsx         # Reusable document download list
├── pages/
│   ├── SignUpPage.tsx
│   ├── VerifyEmailPage.tsx
│   ├── LoginPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── PropertiesPage.tsx
│   ├── PropertyDetailPage.tsx
│   └── KYCPage.tsx
├── services/
│   └── mockApi.ts       # Mock async API — swap for real fetch() with no component changes
├── hooks/
│   └── useAsync.ts      # useAsync + useCountdown generic hooks
├── types/
│   └── index.ts         # All TypeScript interfaces and types
└── styles/
    └── theme.css        # Bootstrap overrides — single source of truth for all design tokens
```

---

## Environment variables

None required for mock mode. For real backend:

```env
VITE_API_BASE_URL=https://api.meridiansquare.global
VITE_THEME=default   # swap to clientB etc. for white-label builds
```

