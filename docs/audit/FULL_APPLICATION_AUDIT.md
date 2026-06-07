# ClassroomLY — Full Application Audit

**Date:** June 6, 2026  
**Branch:** `develop`  
**Auditor:** Cursor AI (automated codebase review)

---

## Executive Summary

| Area | Status | Notes |
|------|--------|-------|
| **Build** | Pass | Production build succeeds |
| **TypeScript** | Pass | `tsc --noEmit` clean |
| **Lint** | Warnings only | 25 `react-hooks/exhaustive-deps` + 2 `<img>` warnings |
| **Security** | Critical gaps | Several API routes are unauthenticated |
| **Tests** | Minimal | 2 timezone tests; no `npm test` script |
| **Dependencies** | 37 vulnerabilities | 1 critical, 16 high, 17 moderate, 3 low |
| **Roadmap alignment** | Partial | Core tutoring flows exist; payments/SMS missing |
| **Conventions** | Drift | README/rules don't match actual implementation |

**Bottom line:** The app is deployable and feature-rich for an MVP (auth, booking, video classroom, rescheduling, materials, timezone). The biggest risks are **unprotected API routes**, **client-only auth guards**, and **dependency/security debt**. Several documented issues (RLS, migrations) may still affect production if not applied in Supabase.

---

## 1. Build & Runtime Health

### What Passes

- `npm run type-check` — exit 0
- `npm run lint` — exit 0 (warnings only)
- `npm run build` — exit 0, 29 routes generated

### Build Warnings

- **Sentry setup is outdated** — build warns that `sentry.server.config.ts`, `sentry.edge.config.ts`, and `sentry.client.config.ts` should move to Next.js `instrumentation` files
- **No global error handler** — recommended `global-error.js` for React render errors
- **Edge runtime** — Supabase client in middleware uses Node APIs (`process.version`) on Edge
- **Outdated browserslist** — `caniuse-lite` is ~8 months old

### Bundle Size (Notable)

| Route | First Load JS |
|-------|---------------|
| `/classroom/[roomUrl]` | **282 kB** (Daily.co + whiteboard) |
| Middleware | **181 kB** |
| Most dashboard pages | 220–250 kB |

The classroom route is expected to be heavy; middleware size is worth watching.

---

## 2. Security Audit (Highest Priority)

### Unauthenticated API Routes

Most API routes do **not** verify the caller:

| Route | Risk |
|-------|------|
| `/api/daily/create-room` | Anyone can create Daily.co rooms using your API key |
| `/api/daily/get-token` | Anyone can get meeting tokens; `isOwner` is client-controlled |
| `/api/daily/delete-room` | Room deletion without auth |
| `/api/check-conflicts` | Uses **service role key** with no auth — exposes booking data |
| `/api/send-booking-confirmation` | Email spam / abuse vector via Resend |
| `/api/test-email` | Sends arbitrary test emails in production |

Only `/api/timezone/set` properly checks auth via `supabase.auth.getUser()`.

**Recommended:** Add server-side auth + authorization to every mutating/sensitive route. Rate-limit public endpoints. Remove or gate `/api/test-email` in production.

### Service Role Fallback

In `app/api/check-conflicts/route.ts`:

```typescript
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

If `SUPABASE_SERVICE_ROLE_KEY` is missing, this silently falls back to the anon key — or bypasses RLS when the service key is present, with no caller verification.

### Middleware Does Not Protect Routes

`lib/supabase/middleware.ts` reads the session but never uses it for redirects or blocking. All protection is client-side via `ProtectedRoute`.

### Client-Only Route Protection

`ProtectedRoute` redirects after render — content can flash, and it is not a server security boundary. Dashboard pages use it consistently, but `/classroom/[roomUrl]` and `/book/[bookingLink]` rely on service-layer checks instead.

### Debug Page in Production

`/auth/debug` exposes full Supabase session and user objects in the browser. Remove or restrict to development.

### Daily.co Room Configuration

Rooms are created with `privacy: 'public'`. Combined with unauthenticated token generation, room access depends on obscurity of room names.

### Admin Dashboard

Uses `ProtectedRoute requiredRole="admin"` on the client. Effectiveness depends on Supabase RLS preventing non-admins from reading aggregate data.

---

## 3. Database & Supabase

### Migration Hygiene

There are **21 SQL migrations** with overlapping history:

- Run all numbered migrations in `supabase/migrations/` in order on a fresh project
- Multiple fix migrations: `002`, `003`, `004`, `005`, `006`
- Numbered migrations through `019` plus `999_fix_avatars_rls.sql`

New environments need careful, ordered application — not a simple `supabase db push`.

### Known Active Issue: Anonymous Booking

From `docs/troubleshooting/KNOWN_ISSUES.md`:

- Anonymous users cannot create bookings (RLS blocks `anon` inserts)
- Workaround: students must sign up first
- Migration `006_force_public_booking.sql` did not fully resolve it

### Auth Stack Is Deprecated

The app uses `@supabase/auth-helpers-nextjs` (deprecated). `@supabase/ssr` is in `package.json` but unused. Migration to `@supabase/ssr` is recommended for Next.js 14+.

---

## 4. Feature Completeness vs Roadmap

### Implemented

- Email/password auth (signup, login, reset, callback)
- Tutor & student dashboards
- Class creation & shareable booking links
- Global tutor availability & conflict detection
- Session scheduling, rescheduling, notes, materials
- Daily.co video classroom + whiteboard
- Timezone detection/conversion
- Email via Resend (booking confirmation)
- PostHog, Sentry, Vercel Analytics

### Not Implemented (Despite Project Rules/Roadmap)

| Feature | Status |
|---------|--------|
| **Stripe / Paystack payments** | Zero code references |
| **SMS (Twilio / Termii)** | Not implemented |
| **React Query** | Not used — direct Supabase in components |
| **React Hook Form + Zod** | Not used — manual form state |
| **shadcn/ui** | No `components/ui/` directory |
| **Zustand** | In dependencies, unused in code |

### Partially Implemented

- **Email** — routes exist but depend on `RESEND_API_KEY`; domain verification issues documented in code
- **Anonymous booking** — blocked by RLS

---

## 5. Code Quality & Architecture

### Data Fetching Pattern

Almost all pages fetch directly from Supabase in client components with `useEffect` + local state. This causes duplicated loading/error logic, ESLint warnings on missing effect dependencies (25 instances), and no caching or optimistic updates.

### Form Validation

Forms use manual state (`useState`) instead of the documented React Hook Form + Zod pattern. Example: `app/book/[bookingLink]/page.tsx` is **900+ lines**.

### Type Safety

Widespread `any` usage (~50+ occurrences), especially in admin dashboard, services, and hooks.

### Logging

Heavy `console.log` usage across the codebase. Problematic for production and may leak PII (emails, booking details).

### localStorage Usage (Violates Project Rules)

Used in:

- `hooks/useTimezone.ts` — timezone persistence
- `components/OnboardingFlow.tsx` / tutor dashboard — onboarding dismissal

Project rules say to use Supabase for persistence, not browser storage.

### Documentation Drift

- README references `video.co`, `tutorlink-mvp/`, `.env.local.example` (actual file is `env.example`)
- README claims React Query, Zod, shadcn/ui — not present in code

---

## 6. Testing

| Item | Status |
|------|--------|
| Unit tests | 2 files (`__tests__/timezone/`) |
| `npm test` script | **Missing** |
| E2E (Playwright) | Not configured |
| CI test gate | None evident |

Critical flows (signup, booking, video, rescheduling) have no automated coverage.

---

## 7. Dependency Audit

```
37 vulnerabilities (3 low, 17 moderate, 16 high, 1 critical)
```

Notable packages:

- **Next.js 14.1.0** — several high-severity issues via transitive deps
- **@sentry/nextjs ^10.19.0** — moderate advisory (header leak when `sendDefaultPii: true`)
- **react-email** — pulls in vulnerable transitive deps

Fixing everything may require major version bumps. Plan a staged upgrade, not blind `npm audit fix --force`.

---

## 8. Observability

| Tool | Status |
|------|--------|
| Sentry | Configured but deprecated file layout |
| PostHog | Provider in root layout |
| Vercel Analytics + Speed Insights | Enabled |

Sentry may not capture all server/edge errors until migrated to the instrumentation pattern.

---

## 9. Priority Action Plan

### P0 — Do Before Wider Production Use

1. **Authenticate all API routes** — especially Daily.co, email, and conflict check
2. **Remove or protect `/auth/debug` and `/api/test-email`** in production
3. **Stop service-role fallback** in `check-conflicts` — fail closed if key is missing
4. **Verify Supabase RLS** for admin queries and sensitive tables
5. **Apply pending migrations** (012, 013, etc.) if not already run in production

### P1 — Stability & Maintainability

6. Migrate from `@supabase/auth-helpers-nextjs` → `@supabase/ssr`
7. Add server-side route protection in middleware (at least dashboard routes)
8. Fix Sentry instrumentation per Next.js 14+ guidance
9. Add `npm test` script and tests for booking/auth/conflicts
10. Run `npm audit fix` for safe patches; plan Next.js upgrade

### P2 — Align With Project Standards

11. Introduce React Query for server state
12. Introduce RHF + Zod for forms
13. Replace `localStorage` with Supabase profile/preferences
14. Remove or gate production `console.log` (especially PII)
15. Consolidate migrations into a clean baseline for new environments
16. Update README to match reality

### P3 — Product Gaps

17. Payment integration (Stripe/Paystack)
18. Fix anonymous booking RLS (or document auth-only booking permanently)
19. SMS reminders
20. Split large pages (booking page, admin dashboard) into smaller modules

---

## 10. What's Working Well

- **Production build is green** — the app compiles and deploys
- **Feature breadth is strong for an MVP** — booking, sessions, video, materials, rescheduling, timezone
- **Role-based dashboards** — tutor/student/admin flows with `ProtectedRoute`
- **Classroom access control** — `classroomService.validateRoomAccess()` adds a layer beyond public URLs
- **Conflict detection** — global tutor availability is a thoughtful design
- **Analytics stack** — PostHog + Sentry + Vercel wired in root layout

---

## Appendix: Route Inventory

### App Routes (29)

| Route | Type | Notes |
|-------|------|-------|
| `/` | Static | Landing |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | Static | Auth |
| `/auth/callback`, `/auth/debug` | Static | Auth callback + debug (remove debug in prod) |
| `/book/[bookingLink]` | Dynamic | Public booking |
| `/classroom/[roomUrl]` | Dynamic | Video classroom (282 kB) |
| `/tutor/*`, `/student/*`, `/admin/*` | Static/Dynamic | Role dashboards |
| `/api/*` | Dynamic | 9 API routes — see security section |

### API Routes

| Route | Auth | Notes |
|-------|------|-------|
| `/api/availability/convert` | None | Low risk — timezone math |
| `/api/check-conflicts` | None | **High risk** — service role |
| `/api/daily/create-room` | None | **High risk** |
| `/api/daily/delete-room` | None | **High risk** |
| `/api/daily/get-token` | None | **High risk** |
| `/api/send-booking-confirmation` | None | **High risk** |
| `/api/test-email` | None | **Remove in prod** |
| `/api/timezone/detect` | Partial | Server client |
| `/api/timezone/set` | Yes | Properly authenticated |

---

**Next review recommended:** After P0 security fixes are applied.
