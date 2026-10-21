import { daysFromToday, formatShort } from './dates'

const PRIORITY_RANK = { HIGH: 0, MEDIUM: 1, LOW: 2 }

export function isOverdue(task) {
  const days = daysFromToday(task.dueDate)
  return task.status !== 'DONE' && days !== null && days < 0
}

// Text and colour for a task's due date, e.g. { label: 'Overdue by 2 days', tone: 'danger' }
export function describeDue(task) {
  if (!task.dueDate) return null
  const days = daysFromToday(task.dueDate)
  if (task.status === 'DONE') return { label: formatShort(task.dueDate), tone: 'neutral' }
  if (days < 0) return { label: `Overdue by ${-days} ${days === -1 ? 'day' : 'days'}`, tone: 'danger' }
  if (days === 0) return { label: 'Due today', tone: 'warn' }
  if (days === 1) return { label: 'Due tomorrow', tone: 'warn' }
  return { label: `Due ${formatShort(task.dueDate)}`, tone: 'neutral' }
}

const byDueThenPriority = (a, b) =>
  a.dueDate.localeCompare(b.dueDate) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]

export function computeStats(tasks) {
  const counts = { TODO: 0, IN_PROGRESS: 0, DONE: 0 }
  const openByPriority = { HIGH: 0, MEDIUM: 0, LOW: 0 }
  const overdue = []
  const upcoming = []

  for (const task of tasks) {
    counts[task.status] += 1
    if (task.status === 'DONE') continue
    openByPriority[task.priority] += 1
    const days = daysFromToday(task.dueDate)
    if (days === null) continue
    if (days < 0) overdue.push(task)
    else if (days <= 7) upcoming.push(task)
  }

  overdue.sort(byDueThenPriority)
  upcoming.sort(byDueThenPriority)

  const total = tasks.length
  return {
    total,
    counts,
    openByPriority,
    overdue,
    upcoming,
    percentDone: total ? Math.round((counts.DONE / total) * 100) : 0,
  }
}

export const DEFAULT_FILTERS = { q: '', status: 'all', priority: 'all', due: 'all' }

export function hasActiveFilters(filters, ignoreStatus = false) {
  return (
    filters.q.trim() !== '' ||
    (!ignoreStatus && filters.status !== 'all') ||
    filters.priority !== 'all' ||
    filters.due !== 'all'
  )
}

export function filterTasks(tasks, { q, status, priority, due }) {
  const needle = q.trim().toLowerCase()
  return tasks.filter((task) => {
    if (needle && !`${task.title} ${task.description}`.toLowerCase().includes(needle)) return false
    if (status !== 'all' && task.status !== status) return false
    if (priority !== 'all' && task.priority !== priority) return false
    if (due !== 'all') {
      const days = daysFromToday(task.dueDate)
      if (due === 'none') return days === null
      if (days === null) return false
      if (due === 'overdue') return task.status !== 'DONE' && days < 0
      if (due === 'today') return days === 0
      if (due === 'week') return days >= 0 && days <= 7
    }
    return true
  })
}

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'due', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title A to Z' },
]

export function sortTasks(tasks, sort) {
  const list = [...tasks]
  switch (sort) {
    case 'oldest':
      return list.sort((a, b) => a.id - b.id)
    case 'due':
      // tasks without a due date go last
      return list.sort((a, b) => (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31') || b.id - a.id)
    case 'priority':
      return list.sort(
        (a, b) =>
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31'),
      )
    case 'title':
      return list.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }))
    case 'newest':
    default:
      return list.sort((a, b) => b.id - a.id)
  }
}
