import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/api/auth'

const MAX_SIZE = 5 * 1024 * 1024 // 5MB

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth()
    if (auth.error) return auth.error

    const body = await request.json()
    const { fileName, contentType, fileSize } = body

    if (typeof fileName !== 'string' || !fileName) {
      return NextResponse.json({ error: 'File name is required' }, { status: 400 })
    }

    if (typeof contentType !== 'string' || !contentType.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Please upload an image file' },
        { status: 400 }
      )
    }

    if (typeof fileSize !== 'number' || fileSize <= 0 || fileSize > MAX_SIZE) {
      return NextResponse.json(
        { error: 'Image size must be less than 5MB' },
        { status: 400 }
      )
    }

    const fileExt = fileName.split('.').pop() || 'jpg'
    const path = `${auth.user.id}-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    return NextResponse.json({ data: { path } })
  } catch (error) {
    console.error('Avatar upload authorize error:', error)
    return NextResponse.json(
      { error: 'Failed to authorize upload' },
      { status: 500 }
    )
  }
}
