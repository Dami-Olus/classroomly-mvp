import { createClient } from '@/lib/supabase/client'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB in bytes

const ALLOWED_FILE_TYPES = [
  // Documents
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  // Images
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  // Text
  'text/plain',
  'text/csv',
]

export interface UploadResult {
  url: string
  path: string
  fileName: string
  fileSize: number
  fileType: string
}

export const validateFileMetadata = (
  fileSize: number,
  contentType: string
): { valid: boolean; error?: string } => {
  if (fileSize > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size must be less than ${MAX_FILE_SIZE / 1024 / 1024}MB`,
    }
  }

  if (!ALLOWED_FILE_TYPES.includes(contentType)) {
    return {
      valid: false,
      error: `File type ${contentType} is not allowed. Please upload PDF, Word, Excel, PowerPoint, or image files.`,
    }
  }

  return { valid: true }
}

export const validateFile = (file: File): { valid: boolean; error?: string } => {
  return validateFileMetadata(file.size, file.type)
}

export const uploadFile = async (
  file: File,
  bookingId: string,
  _userId: string
): Promise<UploadResult> => {
  const validation = validateFile(file)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  const authResponse = await fetch('/api/upload/material', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookingId,
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
    }),
  })

  const authResult = await authResponse.json()
  if (!authResponse.ok) {
    throw new Error(authResult.error || 'Failed to authorize upload')
  }

  const { path } = authResult.data as { path: string }
  const supabase = createClient()

  const { data, error: uploadError } = await supabase.storage
    .from('materials')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })

  if (uploadError) {
    throw new Error(getStorageErrorMessage(uploadError.message))
  }

  const { data: signedUrlData, error: urlError } = await supabase.storage
    .from('materials')
    .createSignedUrl(data.path, 31536000)

  if (urlError) {
    throw new Error('Failed to generate file URL')
  }

  return {
    url: signedUrlData.signedUrl,
    path: data.path,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
  }
}

function getStorageErrorMessage(message: string): string {
  if (message.toLowerCase().includes('bucket not found')) {
    return 'Storage is not configured. Create the "materials" bucket in Supabase Storage.'
  }
  return message || 'Failed to upload file'
}

export const deleteFile = async (filePath: string): Promise<void> => {
  const supabase = createClient()

  const { error } = await supabase.storage.from('materials').remove([filePath])

  if (error) {
    console.error('Delete error:', error)
    throw new Error(`Failed to delete file: ${error.message}`)
  }
}

export const downloadFile = async (fileUrl: string, fileName: string): Promise<void> => {
  try {
    const response = await fetch(fileUrl)
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Download error:', error)
    throw new Error('Failed to download file')
  }
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

export const getFileIcon = (fileType: string): string => {
  if (fileType.startsWith('image/')) return '🖼️'
  if (fileType.includes('pdf')) return '📄'
  if (fileType.includes('word')) return '📝'
  if (fileType.includes('excel') || fileType.includes('spreadsheet')) return '📊'
  if (fileType.includes('powerpoint') || fileType.includes('presentation')) return '📽️'
  if (fileType.startsWith('text/')) return '📃'
  return '📎'
}

