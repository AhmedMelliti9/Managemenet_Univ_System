import { primaryButton, secondaryButton } from '../common/styles'

export function FormActions({
  submitting,
  onCancel,
  submitLabel = 'Save',
}: {
  submitting: boolean
  onCancel: () => void
  submitLabel?: string
}) {
  return (
    <div className="flex justify-end gap-2 pt-2">
      <button
        type="button"
        className={secondaryButton}
        onClick={onCancel}
        disabled={submitting}
      >
        Cancel
      </button>
      <button type="submit" className={primaryButton} disabled={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </div>
  )
}
