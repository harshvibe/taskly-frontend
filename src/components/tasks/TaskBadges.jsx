import { CalendarDays } from 'lucide-react'
import { PRIORITY_BY_VALUE, STATUS_BY_VALUE } from '../../lib/constants'
import { describeDue } from '../../lib/tasks'
import Badge from '../ui/Badge'

export function StatusBadge({ status }) {
  const meta = STATUS_BY_VALUE[status]
  return (
    <Badge tone={meta.tone} icon={meta.icon}>
      {meta.label}
    </Badge>
  )
}

export function PriorityBadge({ priority }) {
  const meta = PRIORITY_BY_VALUE[priority]
  return (
    <Badge tone={meta.tone} icon={meta.icon}>
      {meta.label}
    </Badge>
  )
}

export function DueBadge({ task }) {
  const due = describeDue(task)
  if (!due) return <span className="text-sm text-muted">No due date</span>
  return (
    <Badge tone={due.tone} icon={CalendarDays}>
      {due.label}
    </Badge>
  )
}
