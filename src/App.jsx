import { Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import { PublicOnly, RequireAuth } from './components/routing/Guards'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import SettingsPage from './pages/SettingsPage'
import TasksPage from './pages/TasksPage'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          {/* a different key makes React reset the search and filters when switching lists */}
          <Route path="tasks" element={<TasksPage key="all" view="all" />} />
          <Route path="tasks/in-progress" element={<TasksPage key="in-progress" view="in-progress" />} />
          <Route path="tasks/completed" element={<TasksPage key="completed" view="completed" />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
