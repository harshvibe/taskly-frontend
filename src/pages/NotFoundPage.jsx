import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '../components/ui/Feedback'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas p-6">
      <EmptyState
        className="w-full max-w-lg"
        icon={Compass}
        title="This page doesn't exist"
        description="The link may be broken, or the page may have moved."
        action={
          <Link
            to="/"
            className="inline-flex h-11 items-center rounded-xl bg-brand px-4 text-[15px] font-semibold text-brand-ink shadow-card transition-colors hover:bg-brand-strong"
          >
            Go to dashboard
          </Link>
        }
      />
    </main>
  )
}
