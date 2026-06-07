# Classroomly Pilot Metrics (30 Days)

## Core question

> Do tutors complete the core loop without your help?

**Core loop:**
```
Create class → Get/import booking → Run session → Save notes → Return to booking
```

---

## Success criteria

| Metric | Event name | Goal |
|--------|------------|------|
| Demo video views | Manual (Loom/YouTube) | 20+ |
| Tutor signups | `tutor_signed_up` | 10+ |
| Tutors who create a class | `class_created` | 5+ |
| Tutors who get a booking | `booking_received` | 3+ |
| Tutors who save session notes | `session_notes_saved` | 2+ |
| Tutors who revisit a booking | `booking_viewed` (same user, 7+ days apart) | 2+ |

---

## PostHog events wired in app

| Event | Trigger |
|-------|---------|
| `tutor_signed_up` | Signup success |
| `user_signup` | Signup success (legacy alias) |
| `availability_set` | Tutor saves availability |
| `class_created` | Tutor creates a class |
| `booking_completed` | Student completes booking flow |
| `booking_received` | Booking created or CSV import |
| `booking_viewed` | Tutor opens booking detail page |
| `session_started` | User joins video classroom |
| `session_notes_saved` | Tutor saves session notes |
| `sessions_imported` | CSV import completes |
| `note_added` | Session or class note saved |

---

## 30-day decision tree

| Outcome | Action |
|---------|--------|
| **Yes** — 2+ tutors complete loop unaided | Double down on acquisition (LinkedIn, outreach) |
| **No** — signups but no loop completion | Fix onboarding friction only — not new features |
| **Unclear** | Talk to 3 tutors; no big redesign |

---

## PostHog funnel (suggested)

1. `tutor_signed_up`
2. `class_created`
3. `availability_set`
4. `booking_received`
5. `session_started`
6. `session_notes_saved`
7. `booking_viewed` (filter: days since first `booking_received` ≥ 7)
