import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, verifyBookingEmailAccess } from '@/lib/api/auth'
import { validateFileMetadata } from '@/lib/storage'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    const body = await request.json()
    const { bookingId, fileName, contentType, fileSize } = body

    if (typeof bookingId !== 'string' || !bookingId) {
      return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 })
    }

    if (typeof fileName !== 'string' || !fileName) {
      return NextResponse.json({ error: 'File name is required' }, { status: 400 })
    }

    if (typeof contentType !== 'string' || !contentType) {
      return NextResponse.json({ error: 'File type is required' }, { status: 400 })
    }

    if (typeof fileSize !== 'number' || fileSize <= 0) {
      return NextResponse.json({ error: 'Invalid file size' }, { status: 400 })
    }

    const hasAccess = await verifyBookingEmailAccess(
      auth.supabase,
      auth.user,
      bookingId
    )
    if (!hasAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const validation = validateFileMetadata(fileSize, contentType)
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const timestamp = Date.now()
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_')
    const path = `${bookingId}/${timestamp}_${sanitizedFileName}`

    return NextResponse.json({ data: { path } })
  } catch (error) {
    console.error('Material upload authorize error:', error)
    return NextResponse.json(
      { error: 'Failed to authorize upload' },
      { status: 500 }
    )
  }
}
