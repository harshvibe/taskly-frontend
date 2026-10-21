import { useMemo, useState } from 'react'
import { CircleCheck, Inbox, Plus, SearchX, Timer } from 'lucide-react'
import TaskCard from '../components/tasks/TaskCard'
import TaskToolbar from '../components/tasks/TaskToolbar'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback'
import { useTaskEditor } from '../context/TaskEditorContext'
import { useTasks } from '../context/TasksContext'
import { useToast } from '../context/ToastContext'
import { DEFAULT_FILTERS, filterTasks, hasActiveFilters, sortTasks } from '../lib/tasks'

const VIEWS = {
  all: {
    title: 'All tasks',
    blurb: 'Everything on your plate, in one list.',
    status: null,
    empty: {
      icon: Inbox,
      title: 'No tasks yet',
      description: 'Create your first task to start tracking what needs to get done.',
    },
  },
  'in-progress': {
    title: 'In progress',
    blurb: "What you're working on right now.",
    status: 'IN_PROGRESS',
    empty: {
      icon: Timer,
      title: 'Nothing in progress',
      description: 'Start a task and set its status to In progress to see it here.',
    },
  },
  completed: {
    title: 'Completed',
    blurb: "Everything you've finished.",
    status: 'DONE',
    empty: {
      icon: CircleCheck,
      title: 'No completed tasks yet',
      description: 'Mark a task as done and it will move here.',
    },
  },
}

export default function TasksPage({ view }) {
  const meta = VIEWS[view]
  const { tasks, phase, error, reload, pendingIds, update } = useTasks()
  const { openCreate, openEdit, requestDelete } = useTaskEditor()
  const toast = useToast()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [sort, setSort] = useState('newest')

  const scoped = useMemo(
    () => (meta.status ? tasks.filter((task) => task.status === meta.status) : tasks),
    [tasks, meta.status],
  )
  const visible = useMemo(() => sortTasks(filterTasks(scoped, filters), sort), [scoped, filters, sort])
  const filtering = hasActiveFilters(filters, Boolean(meta.status))

  const reset = () => setFilters(DEFAULT_FILTERS)

  async function toggleDone(task) {
    const reopening = task.status === 'DONE'
    try {
      await update(task.id, {
        title: task.title,
        description: task.description,
        status: reopening ? 'TODO' : 'DONE',
        priority: task.priority,
        dueDate: task.dueDate,
      })
      toast.success(reopening ? 'Task reopened' : 'Task marked as done')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const createAction = (
    <Button icon={Plus} onClick={() => openCreate(meta.status ? { status: meta.status } : null)}>
      Create a task
    </Button>
  )

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">{meta.title}</h1>
          <p className="mt-2 text-[15px] text-muted">{meta.blurb}</p>
        </div>
      </div>

      {phase === 'ready' && scoped.length > 0 && (
        <div className="mt-6">
          <TaskToolbar
            filters={filters}
            onFilters={setFilters}
            sort={sort}
            onSort={setSort}
            showStatus={!meta.status}
            active={filtering}
            onReset={reset}
          />
          <p className="mt-4 text-sm font-medium text-muted" aria-live="polite">
            {filtering
              ? `Showing ${visible.length} of ${scoped.length} ${scoped.length === 1 ? 'task' : 'tasks'}`
              : `${scoped.length} ${scoped.length === 1 ? 'task' : 'tasks'}`}
          </p>
        </div>
      )}

      <div className="mt-5">
        {phase === 'loading' && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading tasks">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-[200px] rounded-2xl" />
            ))}
          </div>
        )}

        {phase === 'error' && <ErrorState message={error.message} onRetry={reload} />}

        {phase === 'ready' && scoped.length === 0 && (
          <EmptyState icon={meta.empty.icon} title={meta.empty.title} description={meta.empty.description} action={createAction} />
        )}

        {phase === 'ready' && scoped.length > 0 && visible.length === 0 && (
          <EmptyState
            icon={SearchX}
            title="No tasks match your filters"
            description="Try a different search, or clear the filters to see everything again."
            action={
              <Button variant="secondary" onClick={reset}>
                Clear filters
              </Button>
            }
          />
        )}

        {phase === 'ready' && visible.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((task) => (
              <li key={task.id}>
                <TaskCard
                  task={task}
                  pending={pendingIds.has(task.id)}
                  onToggle={() => toggleDone(task)}
                  onEdit={() => openEdit(task)}
                  onDelete={() => requestDelete(task)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
