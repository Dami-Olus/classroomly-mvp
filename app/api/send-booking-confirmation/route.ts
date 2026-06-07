import { NextRequest, NextResponse } from 'next/server'
import { resend, FROM_EMAIL, FROM_NAME } from '@/lib/email/resend'
import {
  generateBookingConfirmationEmail,
  generateTutorBookingNotificationEmail,
} from '@/lib/email/templates-html'
import { requireAuth, verifyBookingEmailAccess } from '@/lib/api/auth'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'placeholder') {
      return NextResponse.json(
        { error: 'Email service not configured. RESEND_API_KEY is missing.' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const {
      studentName,
      studentEmail,
      tutorName,
      tutorEmail,
      className,
      subject,
      duration,
      scheduledSlots,
      bookingId,
      notes,
    } = body

    if (!bookingId) {
      return NextResponse.json(
        { error: 'bookingId is required' },
        { status: 400 }
      )
    }

    const hasAccess = await verifyBookingEmailAccess(
      auth.supabase,
      auth.user,
      bookingId
    )

    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Forbidden: no access to this booking' },
        { status: 403 }
      )
    }

    const studentEmailHtml = generateBookingConfirmationEmail({
      studentName,
      tutorName,
      className,
      subject,
      duration,
      scheduledSlots,
      bookingId,
    })

    const studentEmailResult = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: studentEmail,
      subject: `Booking Confirmed: ${className}`,
      html: studentEmailHtml,
    })

    const tutorEmailHtml = generateTutorBookingNotificationEmail({
      tutorName,
      studentName,
      studentEmail,
      className,
      scheduledSlots,
      notes,
    })

    const tutorEmailResult = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: tutorEmail,
      subject: `New Booking: ${studentName} for ${className}`,
      html: tutorEmailHtml,
    })

    return NextResponse.json({
      success: true,
      studentEmail: studentEmailResult,
      tutorEmail: tutorEmailResult,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send emails'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
