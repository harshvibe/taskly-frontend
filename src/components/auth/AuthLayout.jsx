import { CalendarClock, ListChecks, Timer } from 'lucide-react'
import { Logo } from '../ui/Brand'

const HIGHLIGHTS = [
  { icon: ListChecks, text: 'See every task, its status and its priority at a glance.' },
  { icon: CalendarClock, text: 'Catch deadlines before they slip, with overdue work called out.' },
  { icon: Timer, text: 'Track what is in progress and watch the completed count grow.' },
]

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-hero p-12 text-hero-ink lg:flex">
        <Logo wordmarkClassName="text-hero-ink" />
        <div className="max-w-md">
          <p className="font-display text-5xl leading-[1.05] font-bold tracking-tight">Know what&apos;s next, and what&apos;s late.</p>
          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3.5 text-[15px] leading-6 text-hero-muted">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-hero-line text-hero-accent">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span className="pt-1.5">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-hero-muted">Your tasks stay private to your account.</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Logo className="mb-10 lg:hidden" wordmarkClassName="text-ink" />
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2 text-[15px] leading-6 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-[15px] text-muted">{footer}</p>
        </div>
      </main>
    </div>
  )
}
