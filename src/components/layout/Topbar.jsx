import { CalendarDays, Menu, Moon, Plus, Sun } from 'lucide-react'
import { useTaskEditor } from '../../context/TaskEditorContext'
import { useTheme } from '../../context/ThemeContext'
import { formatLong } from '../../lib/dates'
import Button from '../ui/Button'
import { Logo } from '../ui/Brand'
import IconButton from '../ui/IconButton'

export default function Topbar({ onMenu }) {
  const { resolved, toggle } = useTheme()
  const { openCreate } = useTaskEditor()

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <IconButton icon={Menu} label="Open navigation" onClick={onMenu} className="size-10 lg:hidden" />
        <Logo className="lg:hidden" wordmarkClassName="max-[360px]:hidden" />
        <p className="hidden items-center gap-2 text-sm font-medium text-muted lg:flex">
          <CalendarDays className="size-4" aria-hidden="true" />
          {formatLong()}
        </p>

        <div className="ml-auto flex items-center gap-2">
          <IconButton
            icon={resolved === 'dark' ? Sun : Moon}
            label={resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggle}
            className="size-10"
          />
          <Button icon={Plus} onClick={() => openCreate()} className="max-sm:px-3">
            <span className="max-sm:sr-only">New task</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
