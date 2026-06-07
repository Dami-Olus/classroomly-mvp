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

    const { roomName } = await request.json()

    if (!roomName) {
      return NextResponse.json(
        { error: 'Room name is required' },
        { status: 400 }
      )
    }

    const access = await verifyClassroomAccess(auth.supabase, auth.user, roomName)
    if (!access.isOwner) {
      return NextResponse.json(
        { error: 'Forbidden: only the tutor can delete this room' },
        { status: 403 }
      )
    }

    const response = await fetch(`${DAILY_API_URL}/rooms/${roomName}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${DAILY_API_KEY}`,
      },
    })

    if (!response.ok && response.status !== 404) {
      const error = await response.json()
      return NextResponse.json(
        { error: error.error || 'Failed to delete room' },
        { status: response.status }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete room'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
