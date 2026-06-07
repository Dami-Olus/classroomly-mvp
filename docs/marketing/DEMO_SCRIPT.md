# Classroomly Demo Video Script

**Target length:** 2–3 minutes  
**Audience:** Independent K–12 tutors with 5–50 students  
**Replace `#demo` on the landing page** with your Loom/YouTube URL when ready.

---

## Pre-recording checklist

- [ ] Logged in as a tutor with a class already created
- [ ] At least one booking exists (real or demo data)
- [ ] Browser zoom at 100%, notifications off
- [ ] Use a test student account for the booking step (optional)

---

## Shot list

| Time | Scene | Route | Narration (draft) |
|------|-------|-------|---------------------|
| 0:00–0:20 | Problem hook | — | "If you tutor independently, you probably use five different apps — calendar, Zoom, spreadsheets, Google Drive, maybe WhatsApp. Nothing talks to each other." |
| 0:20–0:45 | Create class | `/tutor/classes/create` | "In Classroomly, you start by creating a class — subject, duration, and your availability." |
| 0:45–1:00 | Copy booking link | `/tutor/classes` | "You get a booking link to share with students. Or import your existing roster from a spreadsheet." |
| 1:00–1:20 | Student books | `/book/[link]` | "Students create a free account, pick times, and book. You get a confirmed schedule instantly." |
| 1:20–1:50 | Join classroom | `/classroom/[roomUrl]` | "When it's time to teach, join the built-in classroom — video and whiteboard, no separate Zoom link." |
| 1:50–2:20 | Session notes | `/tutor/bookings/[id]/sessions/[sessionId]` | "After the lesson, add session notes, topics covered, and homework. It's all saved to the booking." |
| 2:20–2:40 | Booking history | `/tutor/bookings/[id]` | "Next week, open the same booking and pick up exactly where you left off." |
| 2:40–3:00 | CTA | Landing page | "Stop jumping between five apps. Start free at Classroomly." |

---

## What NOT to show

- Unified student timeline (not built yet)
- In-classroom chat (coming soon)
- Payments
- Fake testimonials or user counts

---

## After recording

1. Upload to Loom or YouTube (unlisted is fine for pilot).
2. Set `DEMO_VIDEO_URL` in `app/page.tsx` or add `NEXT_PUBLIC_DEMO_VIDEO_URL` to env.
3. Track demo clicks in PostHog (optional: add `demo_clicked` event on the Watch Demo button).
