import { Check } from 'lucide-react'
import { cn } from '../../lib/cn'

export function LogoMark({ className }) {
  return (
    <span className={cn('grid size-9 place-items-center rounded-xl bg-brand text-brand-ink shadow-card', className)}>
      <Check className="size-5" strokeWidth={3} aria-hidden="true" />
    </span>
  )
}

export function Logo({ className, wordmarkClassName }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className={cn('font-display text-xl font-bold tracking-tight', wordmarkClassName)}>Taskly</span>
    </span>
  )
}

export function Avatar({ name, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-base font-bold text-brand',
        className,
      )}
    >
      {name?.charAt(0).toUpperCase() || '?'}
    </span>
  )
}
