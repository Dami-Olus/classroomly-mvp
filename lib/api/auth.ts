import { NextResponse } from 'next/server'
import type { User } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createRouteClient } from '@/lib/supabase/route-handler'
import { Database } from '@/types/supabase'

type AuthSuccess = {
  user: User
  supabase: SupabaseClient<Database>
  error: null
}

type AuthFailure = {
  user: null
  supabase: null
  error: NextResponse
}

export type AuthResult = AuthSuccess | AuthFailure

interface BookingAccessRow {
  student_id: string | null
  student_email: string
  class: {
    tutor: { user_id: string }
  } | null
}

export async function requireAuth(): Promise<AuthResult> {
  const supabase = createRouteClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return {
      user: null,
      supabase: null,
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    }
  }

  return { user, supabase, error: null }
}

export function isDevelopmentOnly(): boolean {
  return process.env.NODE_ENV === 'development'
}

interface ClassroomAccessResult {
  hasAccess: boolean
  isOwner: boolean
}

export async function verifyClassroomAccess(
  supabase: SupabaseClient<Database>,
  user: User,
  roomName: string
): Promise<ClassroomAccessResult> {
  const { data: classroomData } = await supabase
    .from('classrooms')
    .select('booking_id')
    .eq('room_url', roomName)
    .single()

  const classroom = classroomData as { booking_id: string } | null

  if (!classroom?.booking_id) {
    return { hasAccess: false, isOwner: false }
  }

  const { data: booking } = await supabase
    .from('bookings')
    .select(`
      student_id,
      student_email,
      class:classes(
        tutor:tutors(user_id)
      )
    `)
    .eq('id', classroom.booking_id)
    .single()

  if (!booking) {
    return { hasAccess: false, isOwner: false }
  }

  const bookingRow = booking as unknown as BookingAccessRow
  const isTutor = bookingRow.class?.tutor?.user_id === user.id
  if (isTutor) {
    return { hasAccess: true, isOwner: true }
  }

  if (bookingRow.student_id === user.id) {
    return { hasAccess: true, isOwner: false }
  }

  const { data: profileData } = await supabase
    .from('profiles')
    .select('email')
    .eq('id', user.id)
    .single()

  const profile = profileData as { email: string } | null

  if (
    profile?.email &&
    bookingRow.student_email?.toLowerCase() === profile.email.toLowerCase()
  ) {
    return { hasAccess: true, isOwner: false }
  }

  return { hasAccess: false, isOwner: false }
}

export async function verifyBookingEmailAccess(
  supabase: SupabaseClient<Database>,
  user: User,
  bookingId: string
): Promise<boolean> {
  const { data: booking } = await supabase
    .from('bookings')
    .select(`
      student_id,
      student_email,
      class:classes(
        tutor:tutors(user_id)
      )
    `)
    .eq('id', bookingId)
    .single()

  if (!booking) return false

  const bookingRow = booking as unknown as BookingAccessRow

  if (bookingRow.class?.tutor?.user_id === user.id) return true
  if (bookingRow.student_id === user.id) return true

  const { data: profileData } = await supabase
    .from('profiles')
    .select('email')
    .eq('id', user.id)
    .single()

  const profile = profileData as { email: string } | null

  return (
    !!profile?.email &&
    bookingRow.student_email?.toLowerCase() === profile.email.toLowerCase()
  )
}

export async function validateConflictCheck(
  supabase: SupabaseClient<Database>,
  tutorId: string | undefined,
  classId: string | undefined
): Promise<boolean> {
  if (!tutorId && !classId) return false

  if (classId) {
    const { data: classData } = await supabase
      .from('classes')
      .select('id, tutor_id, is_active')
      .eq('id', classId)
      .single()

    const row = classData as { tutor_id: string; is_active: boolean } | null
    if (!row?.is_active) return false
    if (tutorId && row.tutor_id !== tutorId) return false
    return true
  }

  const { data: tutorData } = await supabase
    .from('tutors')
    .select('id, is_active')
    .eq('id', tutorId!)
    .single()

  const row = tutorData as { is_active: boolean } | null
  return !!row?.is_active
}
