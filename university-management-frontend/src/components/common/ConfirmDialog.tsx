import { Modal } from './Modal'
import { dangerButton, errorText, secondaryButton } from './styles'

export function ConfirmDialog({
  title,
  message,
  error,
  confirming,
  confirmLabel = 'Delete',
  onCancel,
  onConfirm,
}: {
  title: string
  message: string
  error?: string | null
  confirming?: boolean
  confirmLabel?: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm text-muted">{message}</p>
      {error ? (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
          <p className={errorText}>{error}</p>
        </div>
      ) : null}
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          className={secondaryButton}
          onClick={onCancel}
          disabled={confirming}
        >
          Cancel
        </button>
        <button
          type="button"
          className={dangerButton}
          onClick={onConfirm}
          disabled={confirming}
        >
          {confirming ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
