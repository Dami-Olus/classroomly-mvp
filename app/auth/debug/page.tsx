'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AuthDebugPage() {
  const router = useRouter()
  const [debugInfo, setDebugInfo] = useState<Record<string, unknown>>({})
  const supabase = createClient()

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      router.replace('/')
      return
    }

    const gatherDebugInfo = async () => {
      const info: Record<string, unknown> = {}

      info.currentUrl = window.location.href
      info.hash = window.location.hash
      info.search = window.location.search
      info.pathname = window.location.pathname

      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      info.hashParams = Object.fromEntries(hashParams.entries())

      const searchParams = new URLSearchParams(window.location.search)
      info.searchParams = Object.fromEntries(searchParams.entries())

      const { data: session, error: sessionError } = await supabase.auth.getSession()
      info.session = session
      info.sessionError = sessionError

      const { data: user, error: userError } = await supabase.auth.getUser()
      info.user = user
      info.userError = userError

      setDebugInfo(info)
    }

    gatherDebugInfo()
  }, [router, supabase])

  if (process.env.NODE_ENV === 'production') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Auth Debug Information</h1>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">URL Information</h2>
          <div className="space-y-2 text-sm">
            <div>
              <strong>Current URL:</strong> {String(debugInfo.currentUrl ?? '')}
            </div>
            <div>
              <strong>Hash:</strong> {String(debugInfo.hash ?? '')}
            </div>
            <div>
              <strong>Search:</strong> {String(debugInfo.search ?? '')}
            </div>
            <div>
              <strong>Pathname:</strong> {String(debugInfo.pathname ?? '')}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">Hash Parameters</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
            {JSON.stringify(debugInfo.hashParams, null, 2)}
          </pre>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">Search Parameters</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
            {JSON.stringify(debugInfo.searchParams, null, 2)}
          </pre>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">Supabase Session</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
            {JSON.stringify(debugInfo.session, null, 2)}
          </pre>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-lg font-semibold mb-4">User Information</h2>
          <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
            {JSON.stringify(debugInfo.user, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  )
}
