import { CloudOff } from 'lucide-react'
import { cn } from '../../lib/cn'
import Button from './Button'

// Skeleton blocks shown while data loads.
export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-xl bg-surface-2', className)} aria-hidden="true" />
}

// An empty screen is an invitation to act: say what is missing and offer the next step.
export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-3xl border border-dashed border-line bg-surface px-6 py-14 text-center',
        className,
      )}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-2 max-w-sm text-[15px] leading-6 text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

// Errors say what went wrong and how to continue.
export function ErrorState({ title = "We couldn't load your tasks", message, onRetry, className }) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center rounded-3xl border border-danger/30 bg-danger-soft px-6 py-12 text-center',
        className,
      )}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-surface text-danger">
        <CloudOff className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-2 max-w-md text-[15px] leading-6 text-ink-2">{message}</p>
      {onRetry && (
        <Button className="mt-6" variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
