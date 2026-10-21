import { RotateCcw, Search, X } from 'lucide-react'
import { PRIORITIES, STATUSES } from '../../lib/constants'
import { SORT_OPTIONS } from '../../lib/tasks'
import { inputClass, SelectField } from '../ui/Form'
import Button from '../ui/Button'

const STATUS_OPTIONS = [{ value: 'all', label: 'All statuses' }, ...STATUSES.map(({ value, label }) => ({ value, label }))]
const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All priorities' },
  ...PRIORITIES.map(({ value, label }) => ({ value, label })),
]
const DUE_OPTIONS = [
  { value: 'all', label: 'Any due date' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due today' },
  { value: 'week', label: 'Next 7 days' },
  { value: 'none', label: 'No due date' },
]

export default function TaskToolbar({ filters, onFilters, sort, onSort, showStatus, active, onReset }) {
  const set = (field) => (value) => onFilters({ ...filters, [field]: value })

  return (
    <div className="space-y-3" role="search" aria-label="Find tasks">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={filters.q}
          onChange={(event) => set('q')(event.target.value)}
          placeholder="Search by title or description"
          aria-label="Search tasks"
          className={`${inputClass} h-12 border-line pr-11 pl-11 [&::-webkit-search-cancel-button]:hidden`}
        />
        {filters.q && (
          <button
            type="button"
            onClick={() => set('q')('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="grid flex-1 grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
          {showStatus && (
            <SelectField label="Filter by status" value={filters.status} onChange={set('status')} options={STATUS_OPTIONS} />
          )}
          <SelectField label="Filter by priority" value={filters.priority} onChange={set('priority')} options={PRIORITY_OPTIONS} />
          <SelectField label="Filter by due date" value={filters.due} onChange={set('due')} options={DUE_OPTIONS} />
          <SelectField label="Sort tasks" value={sort} onChange={onSort} options={SORT_OPTIONS} />
        </div>
        {active && (
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={onReset}>
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}
