# Pilot QA Checklist

Run after P0 security fixes, before outreach.

## Auth & signup

- [ ] Tutor can sign up and reach `/tutor/dashboard`
- [ ] Student can sign up and reach `/student/dashboard`
- [ ] Email confirmation flow works (if enabled in Supabase)

## Tutor core loop

- [ ] Set availability on `/tutor/availability`
- [ ] Create class on `/tutor/classes/create`
- [ ] Copy booking link from `/tutor/classes`
- [ ] CSV import creates bookings (optional)
- [ ] Demo data setup works from onboarding

## Booking & sessions

- [ ] Student can book via `/book/[link]` (authenticated)
- [ ] Conflict check works during booking
- [ ] Booking confirmation email sends (if Resend configured)

## Classroom

- [ ] Tutor can join classroom from session page
- [ ] Student can join same classroom
- [ ] Unauthenticated user cannot call `/api/daily/create-room`
- [ ] Unauthenticated user cannot call `/api/check-conflicts`

## Session history

- [ ] Tutor can save session notes on session detail page
- [ ] Notes persist on reload
- [ ] Booking detail shows sessions list

## Security (production)

- [ ] `/auth/debug` redirects to home in production
- [ ] `/api/test-email` returns 404 in production
- [ ] API routes return 401 without session

## Analytics

- [ ] PostHog receives `class_created` after creating a class
- [ ] PostHog receives `session_notes_saved` after saving notes
