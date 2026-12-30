import {
  Calculator,
  Clock,
  LayoutDashboard,
  Maximize2,
  Printer,
  RefreshCw,
  Settings,
} from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/modules/auth'
import { useBusinessStore } from '@/modules/settings'
import QuickCalculator from './QuickCalculator'

interface PosShellProps {
  children: ReactNode
}

// Dedicated full-width POS header matching the Figma POS frames.
const PosShell = ({ children }: PosShellProps) => {
  const user = useAuthStore((s) => s.user)
  const business = useBusinessStore((s) => s.business)
  const branches = useBusinessStore((s) => s.branches)
  const activeBranchId = useBusinessStore((s) => s.activeBranchId)
  const setActiveBranch = useBusinessStore((s) => s.setActiveBranch)

  const [timeText, setTimeText] = useState(() =>
    new Date().toLocaleTimeString('en-GB', { hour12: false }),
  )
  const [calcOpen, setCalcOpen] = useState(false)

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeText(new Date().toLocaleTimeString('en-GB', { hour12: false }))
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  const initials = (user?.name ?? 'Admin')
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen bg-light-400 flex flex-col">
      <header className="sticky top-0 z-30 h-15 bg-brand-white border-b border-secondary-soft px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/dashboard"
            className="hidden sm:block text-large font-bold text-brand-secondary whitespace-nowrap truncate"
          >
            {business.name}
          </Link>
          <span className="hidden md:inline-flex items-center gap-1.5 h-8 rounded-control bg-teal text-brand-white px-3 text-small font-semibold tabular-nums">
            <Clock className="size-3.5" />
            {timeText}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-initial justify-between sm:justify-end min-w-0">
          <Link
            to="/dashboard"
            className="h-8.5 rounded-control bg-indigo-600 text-brand-white px-2.5 sm:px-3 text-small font-semibold inline-flex items-center gap-1.5 hover:opacity-90 shrink-0"
          >
            <LayoutDashboard className="size-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>

          <select
            aria-label="Active branch"
            value={activeBranchId}
            onChange={(e) => setActiveBranch(e.target.value)}
            className="h-8.5 min-w-0 flex-1 sm:flex-initial max-w-44 sm:max-w-none rounded-control border border-secondary-soft bg-brand-white px-2.5 text-small text-grey-800 outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">All Branches</option>
            {branches
              .filter((b) => b.isActive)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
          </select>

          <span className="hidden md:block h-5 w-px bg-secondary-soft mx-0.5" />

          <button
            type="button"
            onClick={() => setCalcOpen((prev) => !prev)}
            title="Calculator"
            className="size-8.5 rounded-control bg-brand-primary text-brand-white flex items-center justify-center cursor-pointer hover:opacity-90 shrink-0"
          >
            <Calculator className="size-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title="Toggle fullscreen"
            className="hidden md:flex size-8.5 rounded-control bg-light-400 text-grey-700 hover:bg-light-600 items-center justify-center cursor-pointer"
          >
            <Maximize2 className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title="Print"
            className="hidden md:flex size-8.5 rounded-control bg-light-400 text-grey-700 hover:bg-light-600 items-center justify-center cursor-pointer"
          >
            <Printer className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => toast.success('POS catalog synced')}
            title="Refresh"
            className="hidden md:flex size-8.5 rounded-control bg-light-400 text-grey-700 hover:bg-light-600 items-center justify-center cursor-pointer"
          >
            <RefreshCw className="size-4" />
          </button>

          <Link
            to="/settings"
            title="POS Settings"
            className="size-8.5 rounded-control bg-light-400 text-grey-700 hover:bg-light-600 flex items-center justify-center"
          >
            <Settings className="size-4" />
          </Link>

          <div
            title={user?.name ?? 'Admin'}
            className="size-8.5 rounded-control bg-brand-secondary text-brand-white text-xsmall font-bold flex items-center justify-center shrink-0"
          >
            {initials}
          </div>
        </div>
      </header>

      <main className="flex-1 p-4">{children}</main>
      <QuickCalculator isOpen={calcOpen} onClose={() => setCalcOpen(false)} />
    </div>
  )
}

export default PosShell
