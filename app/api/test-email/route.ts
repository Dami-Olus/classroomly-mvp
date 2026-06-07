import { NextRequest, NextResponse } from 'next/server'
import { resend, FROM_EMAIL, FROM_NAME } from '@/lib/email/resend'
import { isDevelopmentOnly, requireAuth } from '@/lib/api/auth'

export async function POST(request: NextRequest) {
  if (!isDevelopmentOnly()) {
    return NextResponse.json(
      { error: 'Not available in production' },
      { status: 404 }
    )
  }

  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'placeholder') {
      return NextResponse.json(
        {
          error: 'Email service not configured',
          details: 'RESEND_API_KEY is missing or not set properly',
          configured: false,
        },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { testEmail } = body

    if (!testEmail) {
      return NextResponse.json(
        { error: 'testEmail is required' },
        { status: 400 }
      )
    }

    const result = await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: testEmail,
      subject: 'ClassroomLY Email Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Email Test Successful</h1>
          <p>This is a test email from ClassroomLY to verify that email sending is working correctly.</p>
          <p><strong>Configuration:</strong></p>
          <ul>
            <li>From: ${FROM_NAME} &lt;${FROM_EMAIL}&gt;</li>
            <li>To: ${testEmail}</li>
            <li>Timestamp: ${new Date().toISOString()}</li>
          </ul>
        </div>
      `,
    })

    return NextResponse.json({
      success: true,
      message: 'Test email sent successfully',
      result,
      configuration: {
        from: FROM_EMAIL,
        fromName: FROM_NAME,
        hasApiKey: !!process.env.RESEND_API_KEY,
      },
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to send test email'
    return NextResponse.json(
      {
        error: message,
        configured: false,
      },
      { status: 500 }
    )
  }
}
