import Link from 'next/link'
import {
  Calendar,
  Video,
  FileText,
  Clock,
  BookOpen,
  Play,
  AlertCircle,
} from 'lucide-react'

const DEMO_VIDEO_URL =
  process.env.NEXT_PUBLIC_DEMO_VIDEO_URL ?? '#demo'

export default function HomePage() {
  return (
    <div>
      <nav className="bg-white border-b border-secondary-200 sticky top-0 z-50">
        <div className="container-custom">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2">
              <BookOpen className="w-8 h-8 text-primary-600" />
              <span className="text-2xl font-bold text-primary-600">
                Classroomly
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link href="/login" className="btn-secondary">
                Login
              </Link>
              <Link href="/signup" className="btn-primary">
                Start Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">
              Stop jumping between five apps for every lesson.
            </h1>
            <p className="text-xl mb-8 text-primary-100">
              Stop switching between calendars, video calls, spreadsheets, and
              file folders. Classroomly helps independent tutors schedule
              lessons, teach online, and keep session notes and materials
              together — so nothing gets lost between tools.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                href="/signup"
                className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-all"
              >
                Start Free
              </Link>
              <a
                href={DEMO_VIDEO_URL}
                className="bg-primary-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-800 transition-all border-2 border-white inline-flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5" />
                Watch Demo
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4">
            Does this sound familiar?
          </h2>
          <p className="text-center text-secondary-600 mb-12 max-w-2xl mx-auto">
            Independent tutoring today means stitching together tools that were
            never meant to work together.
          </p>
          <div className="max-w-2xl mx-auto space-y-4">
            <ProblemItem text="Scheduling in Calendly or Google Calendar" />
            <ProblemItem text="Teaching in Zoom" />
            <ProblemItem text="Notes in Google Docs or notebooks" />
            <ProblemItem text="Files scattered across Google Drive" />
            <ProblemItem text="Progress tracked in spreadsheets" />
          </div>
          <p className="text-center text-lg font-medium text-secondary-800 mt-10 max-w-xl mx-auto">
            Nothing is connected. So every student lives in fragments.
          </p>
        </div>
      </section>

      <section className="bg-secondary-50 py-20">
        <div className="container-custom">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4">
            One connected workflow for every lesson
          </h2>
          <p className="text-center text-secondary-600 mb-12 max-w-2xl mx-auto">
            Classroomly ties scheduling, teaching, and session history to each
            booking — so you stop reconstructing what happened last week.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <WorkflowCard
              icon={<Calendar className="w-8 h-8 text-primary-600" />}
              title="Get Booked"
              description="Share a booking link and let students schedule based on your availability. Import existing students via CSV."
            />
            <WorkflowCard
              icon={<Video className="w-8 h-8 text-primary-600" />}
              title="Teach Online"
              description="Conduct lessons inside Classroomly with built-in video and an interactive whiteboard."
            />
            <WorkflowCard
              icon={<FileText className="w-8 h-8 text-primary-600" />}
              title="Document the Lesson"
              description="Record session notes, topics covered, and homework — all saved to the booking history."
            />
            <WorkflowCard
              icon={<BookOpen className="w-8 h-8 text-primary-600" />}
              title="Share Resources"
              description="Upload and share study materials and assignments tied to each session."
            />
            <WorkflowCard
              icon={<Clock className="w-8 h-8 text-primary-600" />}
              title="Track Over Time"
              description="View completed sessions, progress reports, and a full history for each booking."
            />
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-custom">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">
            How It Works
          </h2>
          <div className="max-w-4xl mx-auto space-y-8">
            <Step
              number={1}
              title="Create your class"
              description="Set up a class with your subject, duration, and availability."
            />
            <Step
              number={2}
              title="Get your first student"
              description="Share your booking link or import existing students from a spreadsheet."
            />
            <Step
              number={3}
              title="Teach and document"
              description="Run lessons in the built-in classroom, then save notes and materials to the booking."
            />
            <Step
              number={4}
              title="Pick up where you left off"
              description="Return to the booking anytime for session history, notes, and resources."
            />
          </div>
        </div>
      </section>

      <section className="py-12 bg-amber-50 border-y border-amber-200">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-amber-900 text-sm sm:text-base">
              <strong>Note for students:</strong> Students need a free
              Classroomly account to book sessions. This lets them track
              upcoming lessons and access shared materials from their dashboard.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-custom text-center">
          <p className="text-secondary-600 mb-2">Built with feedback from</p>
          <p className="text-xl font-semibold text-secondary-900">
            independent tutors
          </p>
        </div>
      </section>

      <section className="bg-primary-600 text-white py-20">
        <div className="container-custom text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Spend more time teaching. Less time managing.
          </h2>
          <p className="text-xl mb-8 text-primary-100 max-w-2xl mx-auto">
            Stop reconstructing student history from five different apps. Start
            organizing your tutoring business properly.
          </p>
          <Link
            href="/signup"
            className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-all inline-block"
          >
            Start Free
          </Link>
        </div>
      </section>

      <footer className="bg-white border-t border-secondary-200 py-8">
        <div className="container-custom">
          <p className="text-center text-secondary-600">
            &copy; {new Date().getFullYear()} Classroomly. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

function ProblemItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 p-4 bg-white rounded-lg border border-secondary-200">
      <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
      <p className="text-secondary-700">{text}</p>
    </div>
  )
}

function WorkflowCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-secondary-600">{description}</p>
    </div>
  )
}

function Step({
  number,
  title,
  description,
}: {
  number: number
  title: string
  description: string
}) {
  return (
    <div className="flex items-start space-x-4">
      <div className="flex-shrink-0">
        <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
          {number}
        </div>
      </div>
      <div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-secondary-600">{description}</p>
      </div>
    </div>
  )
}
