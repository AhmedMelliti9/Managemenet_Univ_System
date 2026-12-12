import { Icon } from './Icon'

export function EmptyState({
  title,
  message,
}: {
  title: string
  message?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-16 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-canvas text-muted">
        <Icon name="clipboard" className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-ink">{title}</p>
      {message ? <p className="max-w-sm text-sm text-muted">{message}</p> : null}
    </div>
  )
}
