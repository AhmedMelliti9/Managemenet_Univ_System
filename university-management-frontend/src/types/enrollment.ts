export type EnrollmentStatus = 'ENROLLED' | 'COMPLETED' | 'CANCELLED'

export const ENROLLMENT_STATUSES: EnrollmentStatus[] = [
  'ENROLLED',
  'COMPLETED',
  'CANCELLED',
]

export interface Enrollment {
  id: number
  studentId: number
  courseId: number
  enrollmentDate: string
  status: EnrollmentStatus
  grade: string | null
}

export interface EnrollmentRequest {
  studentId: number
  courseId: number
  enrollmentDate: string
  status: EnrollmentStatus
  grade: string | null
}

export interface EnrollmentUpdateRequest {
  enrollmentDate: string
  status: EnrollmentStatus
  grade: string | null
}
