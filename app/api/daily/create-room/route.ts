import { NextRequest, NextResponse } from 'next/server'
import {
  requireAuth,
  verifyClassroomAccess,
} from '@/lib/api/auth'

const DAILY_API_KEY = process.env.DAILY_API_KEY
const DAILY_API_URL = 'https://api.daily.co/v1'

interface CreateRoomRequest {
  roomName: string
}

interface CreateRoomResponse {
  roomName: string
  roomUrl: string
  config: unknown
}

interface DailyError {
  error: string
  info?: string
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    if (!DAILY_API_KEY) {
      return NextResponse.json(
        { error: 'Daily.co API key is not configured' },
        { status: 500 }
      )
    }

    const { roomName }: CreateRoomRequest = await request.json()

    if (!roomName) {
      return NextResponse.json(
        { error: 'Room name is required' },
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

    const existingRoomResponse = await fetch(`${DAILY_API_URL}/rooms/${roomName}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${DAILY_API_KEY}`,
      },
    })

    if (existingRoomResponse.ok) {
      const existingRoom = await existingRoomResponse.json()
      return NextResponse.json({
        roomName: existingRoom.name,
        roomUrl: existingRoom.url,
        config: existingRoom.config,
      })
    }

    const createResponse = await fetch(`${DAILY_API_URL}/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        name: roomName,
        privacy: 'public',
        properties: {
          enable_screenshare: true,
          enable_chat: true,
          enable_knocking: true,
          enable_prejoin_ui: true,
          enable_recording: 'cloud',
          enable_emoji_reactions: true,
          start_video_off: false,
          start_audio_off: false,
          owner_only_broadcast: false,
          max_participants: 10,
          exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
        },
      }),
    })

    if (!createResponse.ok) {
      const errorText = await createResponse.text()
      let errorData: DailyError

      try {
        errorData = JSON.parse(errorText)
      } catch {
        errorData = { error: errorText }
      }

      return NextResponse.json(
        { error: errorData.error || 'Failed to create room' },
        { status: createResponse.status }
      )
    }

    const room = await createResponse.json()

    return NextResponse.json({
      roomName: room.name,
      roomUrl: room.url,
      config: room.config,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
