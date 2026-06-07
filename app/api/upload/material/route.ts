import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, verifyBookingEmailAccess } from '@/lib/api/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import { validateFile } from '@/lib/storage'

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    const formData = await request.formData()
    const file = formData.get('file')
    const bookingId = formData.get('bookingId')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (typeof bookingId !== 'string' || !bookingId) {
      return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 })
    }

    const hasAccess = await verifyBookingEmailAccess(
      auth.supabase,
      auth.user,
      bookingId
    )
    if (!hasAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const validation = validateFile(file)
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const timestamp = Date.now()
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const filePath = `${bookingId}/${timestamp}_${sanitizedFileName}`

    const admin = createAdminClient()
    const { data, error: uploadError } = await admin.storage
      .from('materials')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      })

    if (uploadError) {
      console.error('Material upload error:', uploadError)
      return NextResponse.json(
        { error: uploadError.message || 'Failed to upload file' },
        { status: 500 }
      )
    }

    const { data: signedUrlData, error: urlError } = await admin.storage
      .from('materials')
      .createSignedUrl(data.path, 31536000)

    if (urlError) {
      console.error('Signed URL error:', urlError)
      return NextResponse.json(
        { error: 'Failed to generate file URL' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      data: {
        url: signedUrlData.signedUrl,
        path: data.path,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      },
    })
  } catch (error) {
    console.error('Material upload route error:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}
