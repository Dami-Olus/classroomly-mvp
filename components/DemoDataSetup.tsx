'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/useAuth'
import { BookOpen, Calendar, Users, Video, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
interface DemoDataSetupProps {
  role: 'tutor' | 'student'
  onComplete?: () => void
}

export default function DemoDataSetup({ role, onComplete }: DemoDataSetupProps) {
  const { profile } = useAuth()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [completed, setCompleted] = useState(false)

  const setupTutorDemoData = async () => {
    if (!profile) return

    try {
      setLoading(true)

      const { data: tutorData } = await supabase
        .from('tutors')
        .select('id')
        .eq('user_id', profile.id)
        .single()

      if (!tutorData) {
        toast.error('Tutor profile not found')
        return
      }

      const demoSuffix = Date.now().toString(36)

      const { data: demoClass, error: classError } = await supabase
        .from('classes')
        .insert({
          tutor_id: tutorData.id,
          title: 'Mathematics Tutoring (Demo)',
          subject: 'Mathematics',
          description: 'Sample class to explore Classroomly',
          duration: 60,
          weekly_frequency: 1,
          price_per_session: 25.0,
          max_students: 1,
          booking_link: `demo-math-${demoSuffix}`,
          is_active: true,
        })
        .select()
        .single()

      if (classError) throw classError

      const { data: demoBooking, error: bookingError } = await supabase
        .from('bookings')
        .insert({
          class_id: demoClass.id,
          tutor_id: tutorData.id,
          student_name: 'Demo Student',
          student_email: 'demo@example.com',
          status: 'confirmed',
          total_sessions: 3,
          completed_sessions: 1,
          start_date: new Date().toISOString().split('T')[0],
          scheduled_slots: [{ day: 'Monday', time: '14:00' }],
          notes: 'Demo booking for exploring the platform',
        })
        .select()
        .single()

      if (bookingError) throw bookingError

      const sessions = [
        {
          booking_id: demoBooking.id,
          session_number: 1,
          scheduled_date: new Date().toISOString().split('T')[0],
          scheduled_time: '14:00',
          scheduled_day: 'Monday',
          duration: 60,
          status: 'completed',
        },
        {
          booking_id: demoBooking.id,
          session_number: 2,
          scheduled_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
          scheduled_time: '14:00',
          scheduled_day: 'Monday',
          duration: 60,
          status: 'scheduled',
        },
        {
          booking_id: demoBooking.id,
          session_number: 3,
          scheduled_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
          scheduled_time: '14:00',
          scheduled_day: 'Monday',
          duration: 60,
          status: 'scheduled',
        },
      ]

      const { data: insertedSessions, error: sessionsError } = await supabase
        .from('sessions')
        .insert(sessions)
        .select()

      if (sessionsError) throw sessionsError

      const nextSession = insertedSessions?.[1]
      const demoRoomUrl = `demo-room-${demoSuffix}`

      if (nextSession) {
        const { data: demoClassroom, error: classroomError } = await supabase
          .from('classrooms')
          .insert({
            booking_id: demoBooking.id,
            session_date: new Date(
              `${nextSession.scheduled_date}T${nextSession.scheduled_time}`
            ).toISOString(),
            room_url: demoRoomUrl,
            status: 'scheduled',
            duration: 60,
          })
          .select()
          .single()

        if (classroomError) throw classroomError

        await supabase
          .from('sessions')
          .update({ classroom_id: demoClassroom.id })
          .eq('id', nextSession.id)
      }

      setCompleted(true)
      toast.success('Demo data created! Explore your sample booking.')

      if (onComplete) {
        setTimeout(onComplete, 1500)
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to create demo data'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleSetup = () => {
    if (role === 'tutor') {
      setupTutorDemoData()
    }
  }

  if (role !== 'tutor') return null

  if (completed) {
    return (
      <div className="card bg-green-50 border-green-200">
        <div className="flex items-center space-x-3 mb-4">
          <CheckCircle className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-semibold text-green-900">
            Demo Data Created
          </h2>
        </div>
        <p className="text-green-800 mb-4">
          Your dashboard now has a sample class, booking, and sessions. Head to
          Bookings to explore the full workflow.
        </p>
      </div>
    )
  }

  return (
    <div className="card bg-blue-50 border-blue-200">
      <div className="flex items-center space-x-3 mb-4">
        <BookOpen className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-blue-900">
          Explore with Demo Data
        </h2>
      </div>

      <p className="text-blue-800 mb-4">
        Not ready for a real student yet? Add a sample class and booking to see
        how scheduling, sessions, and notes work.
      </p>

      <div className="space-y-3 mb-6">
        <div className="flex items-center space-x-3">
          <Calendar className="w-5 h-5 text-blue-600" />
          <span className="text-blue-800">Sample class with bookings</span>
        </div>
        <div className="flex items-center space-x-3">
          <Users className="w-5 h-5 text-blue-600" />
          <span className="text-blue-800">Scheduled and completed sessions</span>
        </div>
        <div className="flex items-center space-x-3">
          <Video className="w-5 h-5 text-blue-600" />
          <span className="text-blue-800">Classroom ready for your next session</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleSetup}
          disabled={loading}
          className="btn-primary flex items-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating Demo Data...</span>
            </>
          ) : (
            <>
              <BookOpen className="w-4 h-4" />
              <span>Add Demo Data</span>
            </>
          )}
        </button>

        {onComplete && (
          <button onClick={onComplete} className="btn-secondary">
            Skip for Now
          </button>
        )}
      </div>
    </div>
  )
}
