import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { TaskEditorProvider } from '../../context/TaskEditorContext'
import { TasksProvider } from '../../context/TasksContext'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

function Shell() {
  const [navOpen, setNavOpen] = useState(false)
  const closeNav = useCallback(() => setNavOpen(false), [])

  return (
    <div className="min-h-dvh bg-canvas">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Sidebar open={navOpen} onClose={closeNav} />
      <div className="lg:pl-64">
        <Topbar onMenu={() => setNavOpen(true)} />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 outline-none sm:px-6 sm:pt-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

// Task data and the editor modal live above the pages, so the sidebar counts,
// the dashboard and the task lists always agree.
export default function AppShell() {
  return (
    <TasksProvider>
      <TaskEditorProvider>
        <Shell />
      </TaskEditorProvider>
    </TasksProvider>
  )
}
