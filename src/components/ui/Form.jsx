import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'

export const inputClass =
  'w-full rounded-xl border bg-surface px-3.5 py-2.5 text-[15px] text-ink shadow-card transition-colors placeholder:text-muted hover:border-ink/30 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none disabled:opacity-60'

// Label + control + hint/error, wired together for screen readers.
// `children` is a render function so the control receives its id and aria attributes.
export function Field({ label, error, hint, counter, children, className }) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error || hint
  const controlProps = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': message ? messageId : undefined,
    className: cn(inputClass, error ? 'border-danger' : 'border-line'),
  }

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {counter}
      </div>
      {children(controlProps)}
      {message && (
        <p id={messageId} className={cn('mt-1.5 text-sm leading-5', error ? 'font-medium text-danger' : 'text-muted')}>
          {message}
        </p>
      )}
    </div>
  )
}

export function CharCounter({ value, max }) {
  const left = max - value.length
  return (
    <span className={cn('text-xs tabular-nums', left < 0 ? 'font-semibold text-danger' : 'text-muted')}>
      {value.length}/{max}
    </span>
  )
}

// Radio buttons styled as a segmented control. Real radio inputs keep keyboard and screen reader behaviour.
export function SegmentedControl({ legend, name, value, onChange, options }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{legend}</legend>
      <div
        className="grid gap-1 rounded-xl bg-surface-2 p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => (
          <label key={option.value} className="relative min-w-0">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-muted transition-colors select-none hover:text-ink peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-card peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
              {option.icon && <option.icon className="size-4 shrink-0" aria-hidden="true" />}
              <span className="truncate">{option.label}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// Native <select> (best accessibility and mobile behaviour) with a custom chevron.
export function SelectField({ label, value, onChange, options, className }) {
  return (
    <label className={cn('relative block', className)}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full appearance-none rounded-xl border border-line bg-surface py-2 pr-9 pl-3.5 text-[15px] font-medium text-ink shadow-card transition-colors hover:border-ink/30 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </label>
  )
}
