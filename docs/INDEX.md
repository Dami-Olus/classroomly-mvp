# ClassroomLY Documentation

Central index for all project documentation. Last updated: **June 7, 2026**.

---

## Start Here

| Document | Audience | Description |
|----------|----------|-------------|
| [README.md](../README.md) | Developers | Project overview, setup, commands |
| [QUICKSTART.md](guides/setup/QUICKSTART.md) | Developers | Fast local setup |
| [FULL_APPLICATION_AUDIT.md](audit/FULL_APPLICATION_AUDIT.md) | Team | **Latest health & security audit** |
| [ONBOARDING_GUIDE.md](guides/user/ONBOARDING_GUIDE.md) | Tutors & students | 15-minute product walkthrough |
| [WIKI.md](guides/user/WIKI.md) | End users | Complete feature reference |

---

## Documentation Map

```
docs/
├── INDEX.md                          ← You are here
├── audit/
│   └── FULL_APPLICATION_AUDIT.md     ← App health, security, priorities
├── guides/
│   ├── user/                         ← Tutor & student guides
│   ├── setup/                        ← Installation & service setup
│   └── features/                     ← Feature-specific how-tos
├── development/                      ← Dev workflow, migrations, debugging
├── deployment/                       ← Production deploy guides
├── product/                          ← Roadmaps, feedback, summaries
│   └── prd/                          ← Product requirement documents
├── sprints/                          ← Sprint history
├── troubleshooting/                  ← Known issues & fixes
└── archive/                          ← Deprecated backups
```

---

## Pilot & Marketing (`marketing/`)

| Document | Description |
|----------|-------------|
| [DEMO_SCRIPT.md](marketing/DEMO_SCRIPT.md) | 2–3 min demo video shot list |
| [PILOT_METRICS.md](marketing/PILOT_METRICS.md) | 30-day activation metrics & PostHog events |
| [OUTREACH.md](marketing/OUTREACH.md) | LinkedIn & reactivation message templates |
| [QA_CHECKLIST.md](marketing/QA_CHECKLIST.md) | Pre-outreach smoke test checklist |

---

## Audit & Health

| Document | Description |
|----------|-------------|
| [FULL_APPLICATION_AUDIT.md](audit/FULL_APPLICATION_AUDIT.md) | Build health, security gaps, dependency audit, action plan |

---

## User Guides (`guides/user/`)

| Document | Description |
|----------|-------------|
| [ONBOARDING_GUIDE.md](guides/user/ONBOARDING_GUIDE.md) | Quick start for new tutors |
| [WIKI.md](guides/user/WIKI.md) | Full product wiki & FAQ |
| [BETA_RELEASE_NOTES.md](guides/user/BETA_RELEASE_NOTES.md) | Beta feature highlights |
| [IMPORT_SESSIONS_GUIDE.md](guides/user/IMPORT_SESSIONS_GUIDE.md) | Bulk session import |
| [SESSION_NOTES_GUIDE.md](guides/user/SESSION_NOTES_GUIDE.md) | Session notes feature |
| [RESCHEDULING_GUIDE.md](guides/user/RESCHEDULING_GUIDE.md) | Reschedule workflow |

---

## Setup Guides (`guides/setup/`)

| Document | Description |
|----------|-------------|
| [SETUP.md](guides/setup/SETUP.md) | Full environment setup |
| [QUICKSTART.md](guides/setup/QUICKSTART.md) | Minimal setup steps |
| [MATERIALS_SETUP.md](guides/setup/MATERIALS_SETUP.md) | File uploads & materials |
| [EMAIL_CONFIRMATION_SETUP.md](guides/setup/EMAIL_CONFIRMATION_SETUP.md) | Supabase email confirm |
| [PASSWORD_RESET_SETUP.md](guides/setup/PASSWORD_RESET_SETUP.md) | Password reset flow |
| [ADMIN_SETUP.md](guides/setup/ADMIN_SETUP.md) | Admin role setup |
| [AVATARS_BUCKET_SETUP.md](guides/setup/AVATARS_BUCKET_SETUP.md) | Supabase avatars bucket |
| [ANALYTICS_SETUP_INSTRUCTIONS.md](guides/setup/ANALYTICS_SETUP_INSTRUCTIONS.md) | Analytics configuration |
| [POSTHOG_SENTRY_SETUP.md](guides/setup/POSTHOG_SENTRY_SETUP.md) | PostHog & Sentry |
| [SUPABASE_CLI.md](guides/setup/SUPABASE_CLI.md) | Supabase CLI, migrations, storage buckets |

---

## Feature Guides (`guides/features/`)

| Document | Description |
|----------|-------------|
| [AVAILABILITY_FEATURE.md](guides/features/AVAILABILITY_FEATURE.md) | Tutor availability |
| [TIME_RANGES_FEATURE.md](guides/features/TIME_RANGES_FEATURE.md) | Time range slots |
| [TIMEZONE_IMPLEMENTATION_GUIDE.md](guides/features/TIMEZONE_IMPLEMENTATION_GUIDE.md) | Timezone system |
| [GLOBAL_AVAILABILITY_MIGRATION.md](guides/features/GLOBAL_AVAILABILITY_MIGRATION.md) | Global availability migration |
| [TESTING_CONFLICT_DETECTION.md](guides/features/TESTING_CONFLICT_DETECTION.md) | Booking conflict tests |
| [IMPORT_SESSIONS_FIX.md](guides/features/IMPORT_SESSIONS_FIX.md) | Import sessions fix notes |

---

## Development (`development/`)

| Document | Description |
|----------|-------------|
| [DEVELOPMENT_WORKFLOW.md](development/DEVELOPMENT_WORKFLOW.md) | Git branches & workflow |
| [MIGRATION_INSTRUCTIONS.md](development/MIGRATION_INSTRUCTIONS.md) | Database migrations |
| [PROJECT_STRUCTURE.md](development/PROJECT_STRUCTURE.md) | Codebase layout |
| [DEBUG_SIGNUP.md](development/DEBUG_SIGNUP.md) | Signup debugging |
| [ANALYTICS_MONITORING_GUIDE.md](development/ANALYTICS_MONITORING_GUIDE.md) | Monitoring setup |

---

## Deployment (`deployment/`)

| Document | Description |
|----------|-------------|
| [DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md) | Full Vercel deployment |
| [DEPLOYMENT_INSTRUCTIONS.md](deployment/DEPLOYMENT_INSTRUCTIONS.md) | Step-by-step deploy |
| [FINAL_DEPLOYMENT_SUMMARY.md](deployment/FINAL_DEPLOYMENT_SUMMARY.md) | Deployment summary |

---

## Product & Planning (`product/`)

| Document | Description |
|----------|-------------|
| [IMPLEMENTATION_ROADMAP.md](product/IMPLEMENTATION_ROADMAP.md) | Feature roadmap |
| [NEW_STRUCTURE_PLAN.md](product/NEW_STRUCTURE_PLAN.md) | Sessions architecture |
| [FEATURES_IMPLEMENTATION_SUMMARY.md](product/FEATURES_IMPLEMENTATION_SUMMARY.md) | Implementation details |
| [ALL_FEATURES_COMPLETE.md](product/ALL_FEATURES_COMPLETE.md) | Feature completion summary |
| [MVP_COMPLETE_SUMMARY.md](product/MVP_COMPLETE_SUMMARY.md) | MVP milestone summary |
| [POLISH_PLAN.md](product/POLISH_PLAN.md) | UI/UX polish plan |
| [DEMO_FEEDBACK.md](product/DEMO_FEEDBACK.md) | Demo feedback notes |
| [DEMO_FEEDBACK_ANALYSIS.md](product/DEMO_FEEDBACK_ANALYSIS.md) | Feedback analysis |

### PRDs (`product/prd/`)

| Document | Description |
|----------|-------------|
| [WHITEBOARD_FEATURE_PRD.md](product/prd/WHITEBOARD_FEATURE_PRD.md) | Whiteboard feature |
| [TIMEZONE_FEATURE_PRD.md](product/prd/TIMEZONE_FEATURE_PRD.md) | Timezone feature |
| [EXCALIDRAW_INTEGRATION_PRD.md](product/prd/EXCALIDRAW_INTEGRATION_PRD.md) | Excalidraw integration |

---

## Sprint History (`sprints/`)

| Document | Sprint |
|----------|--------|
| [SPRINT1_SUMMARY.md](sprints/SPRINT1_SUMMARY.md) | Foundation & auth |
| [SPRINT2_SUMMARY.md](sprints/SPRINT2_SUMMARY.md) | Profiles & classes |
| [SPRINT3_SUMMARY.md](sprints/SPRINT3_SUMMARY.md) | Booking & email |
| [SPRINT3_SETUP.md](sprints/SPRINT3_SETUP.md) | Sprint 3 setup |
| [SPRINT4_SUMMARY.md](sprints/SPRINT4_SUMMARY.md) | Video classroom |
| [SPRINT4_SETUP.md](sprints/SPRINT4_SETUP.md) | Sprint 4 setup |
| [SPRINT5_PLAN.md](sprints/SPRINT5_PLAN.md) | Chat & files plan |
| [SPRINT5_REVISED.md](sprints/SPRINT5_REVISED.md) | Sprint 5 revised |

---

## Troubleshooting (`troubleshooting/`)

| Document | Description |
|----------|-------------|
| [KNOWN_ISSUES.md](troubleshooting/KNOWN_ISSUES.md) | Active limitations |
| [CRITICAL_FIXES_NEEDED.md](troubleshooting/CRITICAL_FIXES_NEEDED.md) | Migration fixes |
| [TROUBLESHOOT_500.md](troubleshooting/TROUBLESHOOT_500.md) | 500 error debugging |
| [TESTING_CHECKLIST.md](troubleshooting/TESTING_CHECKLIST.md) | Manual test checklist |

---

## Quick Lookup

| I want to… | Read |
|------------|------|
| See app health & security status | [FULL_APPLICATION_AUDIT.md](audit/FULL_APPLICATION_AUDIT.md) |
| Onboard a new tutor | [ONBOARDING_GUIDE.md](guides/user/ONBOARDING_GUIDE.md) |
| Deploy to production | [DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md) |
| Fix database / RLS issues | [CRITICAL_FIXES_NEEDED.md](troubleshooting/CRITICAL_FIXES_NEEDED.md) |
| Run migrations | [MIGRATION_INSTRUCTIONS.md](development/MIGRATION_INSTRUCTIONS.md) |
| Understand the codebase | [PROJECT_STRUCTURE.md](development/PROJECT_STRUCTURE.md) |
| Check known bugs | [KNOWN_ISSUES.md](troubleshooting/KNOWN_ISSUES.md) |

---

**Maintained by:** ClassroomLY Team
