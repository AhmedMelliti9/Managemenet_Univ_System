export type PageKey =
  | 'dashboard'
  | 'departments'
  | 'students'
  | 'professors'
  | 'courses'
  | 'enrollments'

export const PAGE_LABELS: Record<PageKey, string> = {
  dashboard: 'Dashboard',
  departments: 'Departments',
  students: 'Students',
  professors: 'Professors',
  courses: 'Courses',
  enrollments: 'Enrollments',
}
