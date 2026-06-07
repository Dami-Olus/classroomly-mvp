-- Store tutor onboarding dismissal in Supabase instead of localStorage

ALTER TABLE tutors
ADD COLUMN IF NOT EXISTS onboarding_dismissed_at TIMESTAMPTZ;

COMMENT ON COLUMN tutors.onboarding_dismissed_at IS 'When the tutor dismissed the onboarding checklist';
