import type { EnrollmentStatus } from '../../types/enrollment'

const statusClasses: Record<EnrollmentStatus, string> = {
  ENROLLED: 'text-emerald-600',
  COMPLETED: 'text-blue-600',
  CANCELLED: 'text-red-600',
}

export function StatusText({ status }: { status: EnrollmentStatus }) {
  return (
    <span className={`text-sm font-medium ${statusClasses[status]}`}>
      {status}
    </span>
  )
}
