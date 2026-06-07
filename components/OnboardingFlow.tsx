'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { createClient } from '@/lib/supabase/client'
import {
  CheckCircle,
  Circle,
  ArrowRight,
  BookOpen,
  Calendar,
  Users,
  Share2,
  Video,
  Globe,
} from 'lucide-react'
import toast from 'react-hot-toast'
import DemoDataSetup from './DemoDataSetup'

interface OnboardingStep {
  id: string
  title: string
  description: string
  href: string
  icon: React.ReactNode
  completed: boolean
  required: boolean
}

interface OnboardingFlowProps {
  role: 'tutor' | 'student'
  onComplete?: () => void
  onDismiss?: () => void
}

export default function OnboardingFlow({
  role,
  onComplete,
  onDismiss,
}: OnboardingFlowProps) {
  const { profile } = useAuth()
  const supabase = createClient()
  const [steps, setSteps] = useState<OnboardingStep[]>([])
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [isDismissed, setIsDismissed] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showDemoData, setShowDemoData] = useState(false)
  const [nextSessionHref, setNextSessionHref] = useState<string | null>(null)

  const dismissOnboarding = useCallback(async () => {
    if (role === 'tutor' && profile) {
      await supabase
        .from('tutors')
        .update({ onboarding_dismissed_at: new Date().toISOString() })
        .eq('user_id', profile.id)
    }
    setIsDismissed(true)
    onDismiss?.()
  }, [role, profile, supabase, onDismiss])

  const loadOnboardingProgress = useCallback(async () => {
    try {
      if (role === 'tutor') {
        await loadTutorProgress()
      } else {
        await loadStudentProgress()
      }
    } catch (error) {
      console.error('Error loading onboarding progress:', error)
    } finally {
      setLoading(false)
    }
  }, [role, profile])

  useEffect(() => {
    if (!profile) return
    loadOnboardingProgress()
  }, [profile, loadOnboardingProgress])

  const loadTutorProgress = async () => {
    const tutorSteps: OnboardingStep[] = [
      {
        id: 'profile',
        title: 'Set up your workspace',
        description: 'Add your bio, expertise, and profile picture',
        href: '/tutor/profile',
        icon: <Users className="w-5 h-5" />,
        completed: false,
        required: true,
      },
      {
        id: 'availability',
        title: 'When can students book you?',
        description: 'Set the times you are available for lessons',
        href: '/tutor/availability',
        icon: <Calendar className="w-5 h-5" />,
        completed: false,
        required: true,
      },
      {
        id: 'create-class',
        title: 'Create your first class',
        description: 'Set up a class with subject, duration, and pricing',
        href: '/tutor/classes/create',
        icon: <BookOpen className="w-5 h-5" />,
        completed: false,
        required: true,
      },
      {
        id: 'get-student',
        title: 'Get your first student',
        description:
          'Share your booking link or import existing students via CSV',
        href: '/tutor/classes',
        icon: <Share2 className="w-5 h-5" />,
        completed: false,
        required: true,
      },
      {
        id: 'first-session',
        title: 'Run your first session',
        description: 'Open a session, teach online, and save session notes',
        href: nextSessionHref || '/tutor/bookings',
        icon: <Video className="w-5 h-5" />,
        completed: false,
        required: false,
      },
    ]

    const { data: tutorProfile } = await supabase
      .from('tutors')
      .select('id, bio, expertise, availability, onboarding_dismissed_at')
      .eq('user_id', profile?.id)
      .single()

    if (tutorProfile?.onboarding_dismissed_at) {
      setIsDismissed(true)
      setLoading(false)
      return
    }

    const { data: classes } = await supabase
      .from('classes')
      .select('id')
      .eq('tutor_id', tutorProfile?.id)

    const classIds = classes?.map((c) => c.id) || []

    const { data: bookings } =
      classIds.length > 0
        ? await supabase
            .from('bookings')
            .select('id')
            .in('class_id', classIds)
        : { data: [] }

    const { data: sessionNotes } = tutorProfile?.id
      ? await supabase
          .from('session_notes')
          .select('id')
          .eq('tutor_id', tutorProfile.id)
          .limit(1)
      : { data: [] }

    let sessionHref: string | null = null
    if (bookings && bookings.length > 0) {
      const bookingId = bookings[0].id
      const { data: upcomingSession } = await supabase
        .from('sessions')
        .select('id')
        .eq('booking_id', bookingId)
        .in('status', ['scheduled', 'rescheduled'])
        .order('scheduled_date', { ascending: true })
        .limit(1)
        .maybeSingle()

      if (upcomingSession) {
        sessionHref = `/tutor/bookings/${bookingId}/sessions/${upcomingSession.id}`
      } else {
        sessionHref = `/tutor/bookings/${bookingId}`
      }
    }
    setNextSessionHref(sessionHref)

    const hasBookings = !!(bookings && bookings.length > 0)
    const hasNotes = !!(sessionNotes && sessionNotes.length > 0)

    const updatedSteps = tutorSteps.map((step) => {
      let completed = false

      switch (step.id) {
        case 'profile':
          completed = !!(
            tutorProfile?.bio && tutorProfile?.expertise?.length > 0
          )
          break
        case 'availability':
          completed = !!(
            tutorProfile?.availability &&
            Object.keys(tutorProfile.availability as object).length > 0
          )
          break
        case 'create-class':
          completed = !!(classes && classes.length > 0)
          break
        case 'get-student':
          completed = hasBookings
          break
        case 'first-session':
          completed = hasNotes
          break
      }

      return {
        ...step,
        completed,
        href:
          step.id === 'first-session'
            ? sessionHref || '/tutor/bookings'
            : step.href,
      }
    })

    setSteps(updatedSteps)
    const completedCount = updatedSteps.filter((s) => s.completed).length
    const requiredCount = updatedSteps.filter((s) => s.required).length
    const requiredCompleted = updatedSteps.filter(
      (s) => s.required && s.completed
    ).length
    setProgress((requiredCompleted / requiredCount) * 100)

    if (requiredCompleted === requiredCount && !hasBookings) {
      setShowDemoData(true)
    }

    if (completedCount === updatedSteps.length && !showConfetti) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
    }
  }

  const loadStudentProgress = async () => {
    const studentSteps: OnboardingStep[] = [
      {
        id: 'profile',
        title: 'Complete your profile',
        description: 'Add your name and timezone',
        href: '/student/profile',
        icon: <Users className="w-5 h-5" />,
        completed: false,
        required: true,
      },
      {
        id: 'get-booking-link',
        title: 'Get a booking link',
        description: 'Receive a booking link from your tutor',
        href: '#',
        icon: <Share2 className="w-5 h-5" />,
        completed: false,
        required: true,
      },
      {
        id: 'book-session',
        title: 'Book your first session',
        description: 'Schedule your first tutoring session',
        href: '#',
        icon: <Calendar className="w-5 h-5" />,
        completed: false,
        required: true,
      },
      {
        id: 'join-classroom',
        title: 'Join your first class',
        description: 'Enter the virtual classroom for your session',
        href: '#',
        icon: <Video className="w-5 h-5" />,
        completed: false,
        required: true,
      },
    ]

    const { data: bookings } = await supabase
      .from('bookings')
      .select('id')
      .eq('student_id', profile?.id)

    const { data: classrooms } = await supabase
      .from('classrooms')
      .select('id')
      .eq('student_id', profile?.id)

    const updatedSteps = studentSteps.map((step) => {
      let completed = false

      switch (step.id) {
        case 'profile':
          completed = !!(profile?.first_name && profile?.last_name)
          break
        case 'get-booking-link':
          completed = true
          break
        case 'book-session':
          completed = !!(bookings && bookings.length > 0)
          break
        case 'join-classroom':
          completed = !!(classrooms && classrooms.length > 0)
          break
      }

      return { ...step, completed }
    })

    setSteps(updatedSteps)
    const completedCount = updatedSteps.filter((s) => s.completed).length
    setProgress((completedCount / updatedSteps.length) * 100)

    if (completedCount === updatedSteps.length && !showConfetti) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
    }
  }

  const handleStepClick = async (step: OnboardingStep) => {
    if (step.completed) return

    if (
      role === 'student' &&
      (step.id === 'get-booking-link' ||
        step.id === 'book-session' ||
        step.id === 'join-classroom')
    ) {
      toast('Ask your tutor for a booking link to get started!', {
        icon: 'ℹ️',
        duration: 4000,
      })
      return
    }

    if (step.id === 'get-student' && role === 'tutor') {
      toast('Copy your booking link or use CSV import on the Classes page', {
        duration: 5000,
      })
    }

    if (step.href !== '#') {
      window.location.href = step.href
    }
  }

  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-gray-200 rounded-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isDismissed) return null

  const completedSteps = steps.filter((s) => s.completed).length
  const totalSteps = steps.length
  const requiredSteps = steps.filter((s) => s.required)
  const requiredCompleted = requiredSteps.filter((s) => s.completed).length
  const isComplete = requiredCompleted === requiredSteps.length

  return (
    <div className={`card ${isComplete ? 'bg-green-50 border-green-200' : ''}`}>
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl animate-bounce">🎉</div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2
            className={`text-xl font-semibold ${isComplete ? 'text-green-900' : 'text-gray-900'}`}
          >
            {isComplete
              ? 'Workspace ready!'
              : role === 'tutor'
                ? "Let's set up your tutoring workspace"
                : 'Get started as a student'}
          </h2>
          <p
            className={`mt-1 ${isComplete ? 'text-green-800' : 'text-gray-600'}`}
          >
            {isComplete
              ? 'Your core setup is complete. Run a session and save notes to see the full workflow.'
              : 'Complete these steps to get your first lesson running'}
          </p>
        </div>
        <div className="text-right">
          <div
            className={`text-2xl font-bold ${isComplete ? 'text-green-600' : 'text-primary-600'}`}
          >
            {completedSteps}/{totalSteps}
          </div>
          <div className="text-sm text-gray-500">steps completed</div>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              isComplete ? 'bg-green-600' : 'bg-primary-600'
            }`}
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step) => (
          <div
            key={step.id}
            className={`flex items-center space-x-4 p-4 rounded-lg border transition-all ${
              step.completed
                ? 'bg-green-50 border-green-200'
                : 'bg-gray-50 border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex-shrink-0">
              {step.completed ? (
                <CheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <Circle className="w-6 h-6 text-gray-400" />
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                {step.icon}
                <h3
                  className={`font-medium ${
                    step.completed ? 'text-green-900' : 'text-gray-900'
                  }`}
                >
                  {step.title}
                </h3>
                {step.required && (
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                    Required
                  </span>
                )}
              </div>
              <p
                className={`text-sm ${
                  step.completed ? 'text-green-700' : 'text-gray-600'
                }`}
              >
                {step.description}
              </p>
            </div>

            <div className="flex-shrink-0">
              {step.completed ? (
                <span className="text-green-600 text-sm font-medium">Done</span>
              ) : (
                <button
                  onClick={() => handleStepClick(step)}
                  className="btn-primary text-sm flex items-center space-x-1"
                >
                  <span>Start</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showDemoData && role === 'tutor' && (
        <div className="mt-6">
          <DemoDataSetup
            role="tutor"
            onComplete={() => {
              setShowDemoData(false)
              loadOnboardingProgress()
              onComplete?.()
            }}
          />
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <Globe className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Need help?</h4>
            <p className="text-sm text-blue-800">
              {role === 'tutor'
                ? 'Use demo data to explore without a real student, or import your roster via CSV on the Classes page.'
                : 'Ask your tutor for a booking link to get started.'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button onClick={dismissOnboarding} className="btn-secondary text-sm">
          Dismiss
        </button>
        {isComplete && (
          <button
            onClick={() => {
              dismissOnboarding()
              onComplete?.()
            }}
            className="btn-primary text-sm"
          >
            Go to Dashboard
          </button>
        )}
      </div>
    </div>
  )
}
