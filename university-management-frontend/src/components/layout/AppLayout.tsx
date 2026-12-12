import { useState, type ReactNode } from 'react'
import type { PageKey } from '../../types/navigation'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export function AppLayout({
  current,
  counts,
  onNavigate,
  ctaLabel,
  onCta,
  children,
}: {
  current: PageKey
  counts: Record<PageKey, number>
  onNavigate: (page: PageKey) => void
  ctaLabel?: string
  onCta?: () => void
  children: ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar
        current={current}
        counts={counts}
        onNavigate={onNavigate}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="lg:pl-60">
        <Header
          current={current}
          onMenu={() => setSidebarOpen(true)}
          ctaLabel={ctaLabel}
          onCta={onCta}
        />
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
