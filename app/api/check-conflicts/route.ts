import { NextRequest, NextResponse } from 'next/server'
import {
  requireAuth,
  validateConflictCheck,
} from '@/lib/api/auth'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    const { classId, tutorId, selectedSlots } = await request.json()

    if (!Array.isArray(selectedSlots) || selectedSlots.length === 0) {
      return NextResponse.json(
        { error: 'selectedSlots must be a non-empty array' },
        { status: 400 }
      )
    }

    const isValid = await validateConflictCheck(auth.supabase, tutorId, classId)
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid tutor or class' },
        { status: 400 }
      )
    }

    let query = auth.supabase
      .from('bookings')
      .select('scheduled_slots, class_id')
      .in('status', ['confirmed', 'rescheduled'])

    if (tutorId) {
      query = query.eq('tutor_id', tutorId)
    } else if (classId) {
      query = query.eq('class_id', classId)
    }

    const { data: bookings, error } = await query

    if (error) throw error

    const conflicts: string[] = []

    if (bookings) {
      bookings.forEach((booking: { scheduled_slots: unknown }) => {
        const bookedSlots = booking.scheduled_slots as Array<{
          day: string
          time: string
        }>

        selectedSlots.forEach((newSlot: { day: string; time: string }) => {
          const hasConflict = bookedSlots.some(
            (booked) =>
              booked.day === newSlot.day && booked.time === newSlot.time
          )

          if (hasConflict) {
            conflicts.push(`${newSlot.day} at ${newSlot.time}`)
          }
        })
      })
    }

    return NextResponse.json({
      hasConflicts: conflicts.length > 0,
      conflicts,
    })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to check conflicts'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
