import { useMemo } from 'react'
import { CalendarClock, CircleCheck, ClipboardList, OctagonAlert, Plus } from 'lucide-react'
import {
  CompletionCard,
  DeadlineList,
  Overview,
  OverviewSkeleton,
  Panel,
  PriorityBreakdown,
  QuietEmpty,
} from '../components/dashboard/Panels'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../components/ui/Feedback'
import { useAuth } from '../context/AuthContext'
import { useTaskEditor } from '../context/TaskEditorContext'
import { useTasks } from '../context/TasksContext'
import { greeting } from '../lib/dates'
import { computeStats } from '../lib/tasks'

function summary(stats) {
  if (stats.total === 0) return 'Add your first task to get started.'
  const overdue = stats.overdue.length
  const soon = stats.upcoming.length
  if (overdue > 0) {
    return `${overdue} overdue ${overdue === 1 ? 'task needs' : 'tasks need'} attention${soon ? `, and ${soon} due in the next 7 days` : ''}.`
  }
  if (soon > 0) return `${soon} ${soon === 1 ? 'task is' : 'tasks are'} due in the next 7 days.`
  return 'Nothing is overdue and nothing is due this week.'
}

export default function DashboardPage() {
  const { tasks, phase, error, reload } = useTasks()
  const { user } = useAuth()
  const { openCreate, openEdit } = useTaskEditor()
  const stats = useMemo(() => computeStats(tasks), [tasks])

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink sm:text-4xl">
            {greeting()}, {user.username}
          </h1>
          <p className="mt-2 text-[15px] text-muted" aria-live="polite">
            {phase === 'ready' ? summary(stats) : ' '}
          </p>
        </div>
      </div>

      <div className="mt-8">
        {phase === 'loading' && (
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:items-start" aria-busy="true" aria-label="Loading dashboard">
            <div className="flex flex-col gap-6 lg:col-span-2">
              <OverviewSkeleton />
              <Skeleton className="h-64 rounded-3xl" />
            </div>
            <Skeleton className="h-[380px] rounded-3xl" />
          </div>
        )}

        {phase === 'error' && <ErrorState message={error.message} onRetry={reload} />}

        {phase === 'ready' && stats.total === 0 && (
          <EmptyState
            icon={ClipboardList}
            title="Your dashboard is waiting for its first task"
            description="Create a task and your progress, overdue work and upcoming deadlines will show up here."
            action={
              <Button icon={Plus} onClick={() => openCreate()}>
                Create a task
              </Button>
            }
          />
        )}

        {phase === 'ready' && stats.total > 0 && (
          // Small screens: one column in the order 1-5. Large screens: a wide left column and a right
          // column, each wrapper uses `contents` below lg so its children join the single ordered column.
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:items-start">
            <div className="contents lg:col-span-2 lg:flex lg:flex-col lg:gap-6">
              <Overview stats={stats} className="order-1 lg:order-none" />

              <Panel title="Upcoming deadlines" icon={CalendarClock} tone="info" className="order-3 lg:order-none">
                <DeadlineList
                  tasks={stats.upcoming}
                  onOpen={openEdit}
                  empty={
                    <QuietEmpty
                      icon={CalendarClock}
                      title="No deadlines in the next 7 days"
                      text="Give a task a due date and it will appear here."
                    />
                  }
                />
              </Panel>

              <Panel title="Overdue" icon={OctagonAlert} tone="danger" className="order-4 lg:order-none">
                <DeadlineList
                  tasks={stats.overdue}
                  onOpen={openEdit}
                  empty={<QuietEmpty icon={CircleCheck} title="Nothing is overdue" text="You're on top of your deadlines." />}
                />
              </Panel>
            </div>

            <div className="contents lg:flex lg:flex-col lg:gap-6">
              <CompletionCard stats={stats} className="order-2 lg:order-none" />
              <PriorityBreakdown stats={stats} className="order-5 lg:order-none" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
