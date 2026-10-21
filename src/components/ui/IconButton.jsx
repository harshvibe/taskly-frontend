import { cn } from '../../lib/cn'

const TONES = {
  default: 'text-muted hover:bg-surface-2 hover:text-ink',
  danger: 'text-muted hover:bg-danger-soft hover:text-danger',
}

// `label` is required: icon-only buttons need an accessible name.
export default function IconButton({ icon: Icon, label, tone = 'default', className, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-lg transition-colors disabled:pointer-events-none disabled:opacity-50',
        TONES[tone],
        className,
      )}
      {...props}
    >
      <Icon className="size-[18px]" aria-hidden="true" />
    </button>
  )
}
