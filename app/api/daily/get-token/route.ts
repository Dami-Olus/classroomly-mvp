import { NextRequest, NextResponse } from 'next/server'
import {
  requireAuth,
  verifyClassroomAccess,
} from '@/lib/api/auth'

const DAILY_API_KEY = process.env.DAILY_API_KEY
const DAILY_API_URL = 'https://api.daily.co/v1'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    if (!DAILY_API_KEY) {
      return NextResponse.json(
        { error: 'DAILY_API_KEY is not configured' },
        { status: 500 }
      )
    }

    const { roomName, userName } = await request.json()

    if (!roomName || !userName) {
      return NextResponse.json(
        { error: 'roomName and userName are required' },
        { status: 400 }
      )
    }

    const access = await verifyClassroomAccess(auth.supabase, auth.user, roomName)
    if (!access.hasAccess) {
      return NextResponse.json(
        { error: 'Forbidden: no access to this room' },
        { status: 403 }
      )
    }

    const response = await fetch(`${DAILY_API_URL}/meeting-tokens`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        properties: {
          room_name: roomName,
          user_name: userName,
          is_owner: access.isOwner,
          enable_screenshare: true,
          enable_recording: access.isOwner,
        },
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      return NextResponse.json(
        { error: error.error || 'Failed to create token' },
        { status: response.status }
      )
    }

    const tokenData = await response.json()

    return NextResponse.json({
      token: tokenData.token,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create token'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
