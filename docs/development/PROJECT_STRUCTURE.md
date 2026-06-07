# Project Structure

Reference for the ClassroomLY codebase layout. Last updated: **June 7, 2026**.

---

## Root Layout

```
classroomly_mvp/
├── app/                    # Next.js 14 App Router (pages & API)
├── components/             # Shared React components
├── docs/                   # All project documentation
├── hooks/                  # Custom React hooks
├── lib/                    # Utilities, Supabase, email, timezone
├── services/               # Domain services (classroom, whiteboard)
├── supabase/migrations/    # SQL migrations (apply manually in Supabase)
├── types/                  # TypeScript types & Supabase generated types
├── __tests__/              # Unit tests (timezone only today)
├── public/                 # Static assets
├── env.example             # Environment variable template
├── middleware.ts           # Next.js middleware (Supabase session refresh)
├── README.md               # Project overview
└── DOCUMENTATION_INDEX.md  # Pointer to docs/INDEX.md
```

---

## App Router (`app/`)

```
app/
├── (auth)/                 # Login, signup, forgot/reset password
├── (dashboard)/
│   ├── admin/              # Admin dashboard
│   ├── student/            # Student dashboard, bookings, profile
│   └── tutor/              # Tutor dashboard, classes, bookings, availability
├── api/                    # Server API routes
│   ├── availability/       # Timezone availability conversion
│   ├── check-conflicts/    # Booking conflict detection
│   ├── daily/              # Daily.co room & token management
│   ├── send-booking-confirmation/
│   ├── test-email/
│   ├── timezone/           # Timezone detect & set
│   └── upload/             # Avatar & material file uploads
│       ├── avatar/route.ts
│       └── material/route.ts
├── auth/                   # Auth callback & debug pages
├── book/[bookingLink]/     # Public booking page
├── classroom/[roomUrl]/    # Video classroom
├── globals.css
├── layout.tsx              # Root layout (PostHog, Analytics, Toaster)
└── page.tsx                # Landing page
```

---

## Components (`components/`)

Feature components live flat at the top level (no `ui/` shadcn folder yet):

| Component | Purpose |
|-----------|---------|
| `DashboardLayout.tsx` | Sidebar layout for dashboards |
| `ProtectedRoute.tsx` | Client-side role-based route guard |
| `AvailabilitySelector.tsx` | Tutor availability picker |
| `Whiteboard.tsx` / `WhiteboardToggle.tsx` | In-session whiteboard |
| `SessionNotesForm.tsx` / `SessionNotesView.tsx` | Session notes |
| `MaterialsList.tsx` / `FileUpload.tsx` | Session materials |
| `RescheduleModal.tsx` / `RescheduleRequests.tsx` | Rescheduling |
| `OnboardingFlow.tsx` | Tutor onboarding checklist |

---

## Libraries (`lib/`)

```
lib/
├── api/
│   └── auth.ts             # requireAuth, booking access helpers
├── supabase/
│   ├── client.ts           # Browser Supabase client
│   ├── server.ts           # Server component client
│   ├── admin.ts            # Service-role client (storage uploads)
│   └── middleware.ts       # Middleware session helper
├── storage.ts              # File validation; uploadFile() → /api/upload/material
├── email/                  # Resend + HTML templates
├── timezone/               # Detection & conversion
├── analytics/              # PostHog provider
├── availability.ts         # Slot generation
├── sessions.ts             # Session CRUD helpers
├── calendar.ts             # ICS calendar export
├── daily.ts                # Daily.co helpers
├── storage.ts              # Supabase storage uploads
└── utils.ts                # Shared utilities
```

---

## Services (`services/`)

| File | Purpose |
|------|---------|
| `classroomService.ts` | Load classroom, validate access, start sessions |
| `whiteboardService.ts` | Whiteboard session persistence |

---

## Hooks (`hooks/`)

| Hook | Purpose |
|------|---------|
| `useAuth.tsx` | Auth state, sign in/up/out, profile |
| `useDailyCall.ts` | Daily.co video call lifecycle |
| `useTimezone.ts` | User timezone detection & storage |
| `useAnalytics.ts` | PostHog event tracking |

---

## Database (`supabase/migrations/`)

Migrations are numbered `001`–`019` plus `999_fix_avatars_rls.sql`. Some early migrations overlap (001 has two versions). Apply in order via Supabase SQL Editor — see [MIGRATION_INSTRUCTIONS.md](../development/MIGRATION_INSTRUCTIONS.md).

---

## Documentation (`docs/`)

All markdown docs except `README.md` live under `docs/`. See [INDEX.md](../INDEX.md).

---

## Conventions vs Reality

The `.cursorrules` file describes target conventions (React Query, RHF + Zod, shadcn/ui). Current code uses direct Supabase calls in client components and manual form state. See [FULL_APPLICATION_AUDIT.md](../audit/FULL_APPLICATION_AUDIT.md) for the full gap analysis.
