import type { PageKey } from '../../types/navigation'
import { PAGE_LABELS } from '../../types/navigation'
import { Icon, type IconName } from '../common/Icon'

const navItems: { key: PageKey; icon: IconName }[] = [
  { key: 'dashboard', icon: 'dashboard' },
  { key: 'departments', icon: 'departments' },
  { key: 'students', icon: 'students' },
  { key: 'professors', icon: 'professors' },
  { key: 'courses', icon: 'courses' },
  { key: 'enrollments', icon: 'enrollments' },
]

function NavList({
  current,
  counts,
  onNavigate,
}: {
  current: PageKey
  counts: Record<PageKey, number>
  onNavigate: (page: PageKey) => void
}) {
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
      {navItems.map((item) => {
        const active = item.key === current
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onNavigate(item.key)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? 'bg-navActive text-accent-dark'
                : 'text-muted hover:bg-canvas hover:text-ink'
            }`}
          >
            <Icon name={item.icon} className="h-5 w-5 shrink-0" />
            <span className="flex-1 text-left">{PAGE_LABELS[item.key]}</span>
            {item.key !== 'dashboard' ? (
              <span className="font-mono text-xs tabular-nums text-muted">
                {counts[item.key]}
              </span>
            ) : null}
          </button>
        )
      })}
    </nav>
  )
}

function Brand() {
  return (
    <div className="flex h-14 items-center gap-2 border-b border-line px-4">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
        <Icon name="professors" className="h-5 w-5" />
      </span>
      <div>
        <p className="font-heading text-sm font-semibold text-ink">
          University Admin
        </p>
        <p className="text-xs text-muted">Management System</p>
      </div>
    </div>
  )
}

export function Sidebar({
  current,
  counts,
  onNavigate,
  mobileOpen,
  onClose,
}: {
  current: PageKey
  counts: Record<PageKey, number>
  onNavigate: (page: PageKey) => void
  mobileOpen: boolean
  onClose: () => void
}) {
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface lg:flex">
        <Brand />
        <NavList current={current} counts={counts} onNavigate={onNavigate} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 flex w-60 flex-col border-r border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line pr-2">
              <Brand />
              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1 text-muted hover:bg-canvas hover:text-ink"
                aria-label="Close navigation"
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            </div>
            <NavList
              current={current}
              counts={counts}
              onNavigate={(page) => {
                onNavigate(page)
                onClose()
              }}
            />
          </aside>
        </div>
      ) : null}
    </>
  )
}
