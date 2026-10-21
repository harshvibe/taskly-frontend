import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { CircleCheck, LayoutDashboard, ListChecks, LogOut, Settings, Timer, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTasks } from '../../context/TasksContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { cn } from '../../lib/cn'
import { Avatar, Logo } from '../ui/Brand'

function NavItem({ to, end, icon: Icon, label, count, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition-colors',
          isActive ? 'bg-brand-soft text-brand' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
        )
      }
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      <span className="flex-1">{label}</span>
      {count !== undefined && (
        <span className="min-w-6 rounded-full bg-surface-2 px-2 py-0.5 text-center text-xs font-bold text-ink-2 tabular-nums group-[.active]:bg-surface">
          {count}
        </span>
      )}
    </NavLink>
  )
}

export default function Sidebar({ open, onClose }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const { counts } = useTasks()
  const { user, logout } = useAuth()

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // below the lg breakpoint the sidebar is a drawer; while it is closed, keep it out of the tab order
  const hidden = !isDesktop && !open

  return (
    <>
      {open && !isDesktop && (
        <div className="fixed inset-0 z-30 animate-fade-in bg-overlay" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        inert={hidden}
        aria-label="Main navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col border-r border-line bg-surface transition-transform duration-300 ease-out lg:w-64 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Logo wordmarkClassName="text-ink" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-ink lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          <NavItem to="/" end icon={LayoutDashboard} label="Dashboard" onNavigate={onClose} />
          <NavItem to="/tasks" end icon={ListChecks} label="All tasks" count={counts.all} onNavigate={onClose} />
          <NavItem to="/tasks/in-progress" icon={Timer} label="In progress" count={counts.inProgress} onNavigate={onClose} />
          <NavItem to="/tasks/completed" icon={CircleCheck} label="Completed" count={counts.done} onNavigate={onClose} />
          <div className="my-3 border-t border-line" role="separator" />
          <NavItem to="/settings" icon={Settings} label="Settings" onNavigate={onClose} />
        </nav>

        <div className="shrink-0 border-t border-line p-3">
          <div className="flex items-center gap-3 rounded-xl p-2">
            <Avatar name={user?.username} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{user?.username}</p>
              <p className="text-xs text-muted">Signed in</p>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
              className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-danger"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
