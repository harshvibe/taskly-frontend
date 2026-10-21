import { Circle, CircleCheck, LoaderCircle, Pencil, Trash2 } from 'lucide-react'
import { cn } from '../../lib/cn'
import IconButton from '../ui/IconButton'
import { DueBadge, PriorityBadge, StatusBadge } from './TaskBadges'

export default function TaskCard({ task, pending, onToggle, onEdit, onDelete }) {
  const done = task.status === 'DONE'
  const ToggleIcon = pending ? LoaderCircle : done ? CircleCheck : Circle

  return (
    <article
      aria-busy={pending || undefined}
      className={cn(
        'group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition-[box-shadow,border-color] duration-200 hover:border-ink/20 hover:shadow-lift',
        pending && 'opacity-70',
      )}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onToggle}
          disabled={pending}
          aria-label={done ? `Reopen "${task.title}"` : `Mark "${task.title}" as done`}
          title={done ? 'Reopen' : 'Mark as done'}
          className={cn(
            '-m-1 grid size-9 shrink-0 place-items-center rounded-full transition-colors',
            done ? 'text-success hover:bg-success-soft' : 'text-muted hover:bg-brand-soft hover:text-brand',
          )}
        >
          <ToggleIcon className={cn('size-6', pending && 'animate-spin')} aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <h3
            className={cn(
              'text-[17px] leading-snug font-semibold [overflow-wrap:anywhere] text-ink',
              done && 'text-muted line-through decoration-muted/60',
            )}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="mt-1.5 line-clamp-2 text-[15px] leading-6 [overflow-wrap:anywhere] text-muted">
              {task.description}
            </p>
          )}
        </div>
      </div>

      <div className="mb-5 mt-4 flex flex-wrap items-center gap-2">
        <StatusBadge status={task.status} />
        <PriorityBadge priority={task.priority} />
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-4">
        <DueBadge task={task} />
        <div className="-mr-2 flex items-center gap-0.5">
          <IconButton icon={Pencil} label={`Edit "${task.title}"`} onClick={onEdit} disabled={pending} />
          <IconButton icon={Trash2} label={`Delete "${task.title}"`} tone="danger" onClick={onDelete} disabled={pending} />
        </div>
      </div>
    </article>
  )
}
