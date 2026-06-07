# ClassroomLY MVP

ClassroomLY is a web-based platform for independent tutors to create shareable booking links, manage students and sessions, and run integrated video classrooms.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database & Auth | Supabase |
| Video | Daily.co |
| Email | Resend |
| Analytics | PostHog, Vercel Analytics |
| Monitoring | Sentry |
| Deployment | Vercel |

## Project Structure

```
classroomly_mvp/
├── app/                    # Pages & API routes
├── components/             # React components
├── docs/                   # All documentation
├── hooks/                  # Custom hooks (auth, video, timezone)
├── lib/                    # Supabase, email, timezone, utilities
├── services/               # Classroom & whiteboard services
├── supabase/migrations/    # Database migrations
├── types/                  # TypeScript types
└── __tests__/              # Unit tests
```

See [docs/development/PROJECT_STRUCTURE.md](docs/development/PROJECT_STRUCTURE.md) for the full layout.

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9
- Supabase project
- Daily.co account (for video)

### Installation

```bash
cd classroomly_mvp
npm install
cp env.example .env.local
# Fill in Supabase, Daily.co, and other keys in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For detailed setup, see [docs/guides/setup/QUICKSTART.md](docs/guides/setup/QUICKSTART.md).

### Database (Supabase CLI)

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
npm run db:push
```

Full CLI guide: [docs/guides/setup/SUPABASE_CLI.md](docs/guides/setup/SUPABASE_CLI.md).

## Development Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm run type-check   # TypeScript check
npm run db:push      # Apply migrations to linked Supabase project
npm run db:reset     # Reset local Supabase DB (requires Docker)
```

## Environment Variables

Copy `env.example` to `.env.local` and configure:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service role — required for file/avatar uploads via API routes |
| `DAILY_API_KEY` | Yes | Daily.co API key |
| `RESEND_API_KEY` | Optional | Email sending |
| `NEXT_PUBLIC_APP_URL` | Yes | App URL (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_POSTHOG_KEY` | Optional | PostHog analytics |
| `NEXT_PUBLIC_SENTRY_DSN` | Optional | Sentry error tracking |

## API Routes (uploads)

| Route | Method | Description |
|-------|--------|-------------|
| `/api/upload/avatar` | POST | Profile picture upload (multipart form, field: `file`) |
| `/api/upload/material` | POST | Session material upload (fields: `file`, `bookingId`) |

## Documentation

All docs live in [`docs/`](docs/). Key entry points:

| Document | Description |
|----------|-------------|
| [docs/INDEX.md](docs/INDEX.md) | Full documentation index |
| [docs/audit/FULL_APPLICATION_AUDIT.md](docs/audit/FULL_APPLICATION_AUDIT.md) | Latest app health & security audit |
| [docs/guides/user/ONBOARDING_GUIDE.md](docs/guides/user/ONBOARDING_GUIDE.md) | User quick start |
| [docs/deployment/DEPLOYMENT_GUIDE.md](docs/deployment/DEPLOYMENT_GUIDE.md) | Production deployment |
| [docs/troubleshooting/KNOWN_ISSUES.md](docs/troubleshooting/KNOWN_ISSUES.md) | Known limitations |

## Core Features

**Tutors:** profiles, classes, availability, booking links, video sessions, materials, session notes, rescheduling.

**Students:** book via link, manage bookings, join classrooms, view notes and materials.

**Admin:** platform metrics dashboard.

## License

Proprietary and confidential.

---

Built with Next.js, Supabase, Daily.co, and Resend.
