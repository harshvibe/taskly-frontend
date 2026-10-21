import { Database, LogOut, Monitor, Moon, ShieldCheck, Sun } from 'lucide-react'
import { storesExtrasInBrowser } from '../api/tasks'
import Button from '../components/ui/Button'
import { SegmentedControl } from '../components/ui/Form'
import { Panel } from '../components/dashboard/Panels'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { formatDateTime } from '../lib/dates'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { user, logout } = useAuth()

  return (
    <div>
      <h1 className="text-3xl font-bold text-ink sm:text-4xl">Settings</h1>
      <p className="mt-2 text-[15px] text-muted">Appearance, your account and where your data lives.</p>

      <div className="mt-8 grid max-w-3xl gap-6">
        <Panel title="Appearance" icon={Sun} tone="neutral">
          <SegmentedControl legend="Theme" name="theme" value={theme} onChange={setTheme} options={THEMES} />
          <p className="mt-3 text-sm text-muted">System follows your device's light or dark setting.</p>
        </Panel>

        <Panel title="Account" icon={ShieldCheck} tone="brand">
          <dl className="grid gap-4 text-[15px] sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted">Username</dt>
              <dd className="mt-0.5 font-semibold text-ink">{user.username}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Session ends</dt>
              <dd className="mt-0.5 font-semibold text-ink">{user.expiresAt ? formatDateTime(user.expiresAt) : 'Unknown'}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-6 text-muted">
            You're signed out automatically when the session ends. Sign in again to continue.
          </p>
          <Button variant="secondary" icon={LogOut} onClick={logout} className="mt-5">
            Sign out
          </Button>
        </Panel>

        <Panel title="Where your tasks are saved" icon={Database} tone="info">
          {storesExtrasInBrowser ? (
            <div className="space-y-3 text-[15px] leading-6 text-ink-2">
              <p>
                Titles, descriptions and done status are saved on the server. <strong className="text-ink">Priority, due dates and the In
                progress status are saved in this browser</strong>, because the API doesn't store them yet. They won't follow you to
                another browser or device.
              </p>
              <p className="text-muted">
                When the API supports these fields, set <code className="rounded bg-surface-2 px-1.5 py-0.5 text-sm">VITE_API_EXTENDED_TASKS=true</code> and
                rebuild.
              </p>
            </div>
          ) : (
            <p className="text-[15px] leading-6 text-ink-2">All task details are saved on the server.</p>
          )}
        </Panel>
      </div>
    </div>
  )
}
