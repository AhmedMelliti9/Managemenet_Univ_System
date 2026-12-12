import type { PageKey } from '../../types/navigation'
import { PAGE_LABELS } from '../../types/navigation'
import { Icon } from '../common/Icon'
import { primaryButton } from '../common/styles'

export function Header({
  current,
  onMenu,
  ctaLabel,
  onCta,
}: {
  current: PageKey
  onMenu: () => void
  ctaLabel?: string
  onCta?: () => void
}) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-md p-1 text-muted hover:bg-canvas hover:text-ink lg:hidden"
        aria-label="Open navigation"
      >
        <Icon name="menu" className="h-5 w-5" />
      </button>

      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="text-muted">University</span>
        <Icon name="chevron" className="h-4 w-4 text-muted" />
        <span className="truncate font-medium text-ink">
          {PAGE_LABELS[current]}
        </span>
      </div>

      <div className="ml-auto">
        {ctaLabel && onCta ? (
          <button type="button" className={primaryButton} onClick={onCta}>
            <Icon name="plus" className="h-4 w-4" />
            {ctaLabel}
          </button>
        ) : null}
      </div>
    </header>
  )
}
