import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, CircleCheck, ListTodo, OctagonAlert, Timer } from 'lucide-react'
import { PRIORITIES, PRIORITY_BY_VALUE } from '../../lib/constants'
import { cn } from '../../lib/cn'
import { describeDue } from '../../lib/tasks'
import Badge, { TONE_CLASSES } from '../ui/Badge'
import { Skeleton } from '../ui/Feedback'

export function Panel({ title, icon: Icon, action, children, className, tone = 'brand' }) {
  return (
    <section className={cn('rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6', className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 text-lg font-semibold text-ink">
          {Icon && (
            <span className={cn('grid size-8 place-items-center rounded-lg', TONE_CLASSES[tone])}>
              <Icon className="size-[18px]" aria-hidden="true" />
            </span>
          )}
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/* ---------- Overview: four numbers in one panel, separated by hairlines ---------- */

const OVERVIEW = [
  { key: 'total', label: 'Total tasks', icon: ListTodo, tone: 'neutral' },
  { key: 'inProgress', label: 'In progress', icon: Timer, tone: 'info' },
  { key: 'done', label: 'Completed', icon: CircleCheck, tone: 'success' },
  { key: 'overdue', label: 'Overdue', icon: OctagonAlert, tone: 'danger' },
]

export function Overview({ stats, className }) {
  const values = {
    total: stats.total,
    inProgress: stats.counts.IN_PROGRESS,
    done: stats.counts.DONE,
    overdue: stats.overdue.length,
  }
  return (
    <section
      aria-label="Task overview"
      className={cn('grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-card sm:grid-cols-4', className)}
    >
      {OVERVIEW.map(({ key, label, icon: Icon, tone }) => (
        <div key={key} className="bg-surface p-5">
          <span className={cn('grid size-9 place-items-center rounded-xl', TONE_CLASSES[tone])}>
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-4xl leading-none font-bold tabular-nums text-ink">{values[key]}</p>
          <p className="mt-1.5 text-sm font-medium text-muted">{label}</p>
        </div>
      ))}
    </section>
  )
}

export function OverviewSkeleton({ className }) {
  return <Skeleton className={cn('h-[168px] rounded-3xl', className)} />
}

/* ---------- Completion: the one bold surface ---------- */

function ProgressRing({ percent }) {
  const size = 148
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const [shown, setShown] = useState(0)

  // draws the ring in once when the dashboard appears, then follows changes
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(percent))
    return () => cancelAnimationFrame(frame)
  }, [percent])

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label={`${percent}% of tasks completed`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--hero-line)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--hero-accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22, 0.8, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <p className="font-display text-4xl font-bold tabular-nums">
          {percent}
          <span className="text-2xl text-hero-muted">%</span>
        </p>
      </div>
    </div>
  )
}

const SEGMENTS = [
  { key: 'DONE', label: 'Done', color: 'var(--hero-accent)' },
  { key: 'IN_PROGRESS', label: 'In progress', color: '#7aa7ff' },
  { key: 'TODO', label: 'To do', color: 'var(--hero-muted)' },
]

export function CompletionCard({ stats, className }) {
  return (
    <section aria-labelledby="completion-heading" className={cn('rounded-3xl bg-hero p-6 text-hero-ink shadow-lift', className)}>
      <h2 id="completion-heading" className="text-lg font-semibold">
        Completion
      </h2>

      <div className="mt-5 flex items-center gap-5">
        <ProgressRing percent={stats.percentDone} />
        <div className="min-w-0">
          <p className="font-display text-3xl leading-none font-bold tabular-nums">
            {stats.counts.DONE}
            <span className="ml-1.5 text-lg font-medium text-hero-muted">of {stats.total}</span>
          </p>
          <p className="mt-2 text-sm leading-5 text-hero-muted">
            {stats.total === 0
              ? 'No tasks yet.'
              : stats.counts.DONE === stats.total
                ? 'Everything is done.'
                : `${stats.total - stats.counts.DONE} still open.`}
          </p>
        </div>
      </div>

      <div className="mt-6 flex h-2.5 gap-1 overflow-hidden rounded-full" aria-hidden="true">
        {SEGMENTS.map(({ key, color }) =>
          stats.counts[key] > 0 ? (
            <span
              key={key}
              className="h-full rounded-full"
              style={{ flexGrow: stats.counts[key], flexBasis: 0, background: color }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {SEGMENTS.map(({ key, label, color }) => (
          <li key={key} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-hero-muted">
              <span className="size-2.5 rounded-full" style={{ background: color }} aria-hidden="true" />
              {label}
            </span>
            <span className="font-semibold tabular-nums">{stats.counts[key]}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Deadlines ---------- */

export function DeadlineList({ tasks, onOpen, empty, limit = 5 }) {
  if (tasks.length === 0) return empty
  const visible = tasks.slice(0, limit)
  const hidden = tasks.length - visible.length

  return (
    <>
      <ul className="-mx-2 divide-y divide-line">
        {visible.map((task) => {
          const due = describeDue(task)
          const priority = PRIORITY_BY_VALUE[task.priority]
          return (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => onOpen(task)}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-surface-2"
              >
                <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', TONE_CLASSES[priority.tone])} title={`${priority.label} priority`}>
                  <priority.icon className="size-4" aria-hidden="true" />
                  <span className="sr-only">{priority.label} priority</span>
                </span>
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-ink">{task.title}</span>
                {due && <Badge tone={due.tone}>{due.label}</Badge>}
              </button>
            </li>
          )
        })}
      </ul>
      {hidden > 0 && (
        <Link to="/tasks" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">
          View {hidden} more in All tasks
        </Link>
      )}
    </>
  )
}

export function QuietEmpty({ icon: Icon, title, text }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-5">
      <Icon className="size-6 shrink-0 text-brand" aria-hidden="true" />
      <div>
        <p className="font-semibold text-ink">{title}</p>
        <p className="text-sm text-muted">{text}</p>
      </div>
    </div>
  )
}

/* ---------- Open tasks by priority ---------- */

export function PriorityBreakdown({ stats, className }) {
  const max = Math.max(1, ...Object.values(stats.openByPriority))
  const openTotal = Object.values(stats.openByPriority).reduce((a, b) => a + b, 0)
  return (
    <Panel title="Open by priority" icon={CalendarClock} tone="neutral" className={className}>
      {openTotal === 0 ? (
        <p className="text-[15px] text-muted">No open tasks. New ones will show up here by priority.</p>
      ) : (
        <ul className="space-y-4">
          {[...PRIORITIES].reverse().map(({ value, label, icon: Icon, tone }) => (
            <li key={value}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium text-ink">
                  <Icon className="size-4 text-muted" aria-hidden="true" />
                  {label}
                </span>
                <span className="font-semibold text-ink tabular-nums">{stats.openByPriority[value]}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                <div
                  className={cn('h-full rounded-full', tone === 'danger' ? 'bg-danger' : tone === 'warn' ? 'bg-amber' : 'bg-muted')}
                  style={{ width: `${(stats.openByPriority[value] / max) * 100}%`, transition: 'width 0.6s ease' }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
