import { useState } from 'react'
import type { Course } from '../../types/course'
import type { Enrollment, EnrollmentStatus } from '../../types/enrollment'
import { ENROLLMENT_STATUSES } from '../../types/enrollment'
import type { Student } from '../../types/student'
import { inputClass, labelClass } from '../common/styles'
import { FormActions } from './FormActions'

export interface EnrollmentFormValues {
  studentId?: number
  courseId?: number
  enrollmentDate: string
  status: EnrollmentStatus
  grade: string
}

export function EnrollmentForm({
  mode,
  initial,
  students,
  courses,
  submitting,
  onSubmit,
  onCancel,
}: {
  mode: 'create' | 'update'
  initial?: Partial<Enrollment>
  students: Student[]
  courses: Course[]
  submitting: boolean
  onSubmit: (values: EnrollmentFormValues) => void
  onCancel: () => void
}) {
  const [studentId, setStudentId] = useState(
    String(initial?.studentId ?? students[0]?.id ?? ''),
  )
  const [courseId, setCourseId] = useState(
    String(initial?.courseId ?? courses[0]?.id ?? ''),
  )
  const [enrollmentDate, setEnrollmentDate] = useState(
    initial?.enrollmentDate ?? '',
  )
  const [status, setStatus] = useState<EnrollmentStatus>(
    initial?.status ?? 'ENROLLED',
  )
  const [grade, setGrade] = useState(initial?.grade ?? '')

  const selectedStudent = students.find(
    (student) => student.id === Number(studentId),
  )
  const selectedCourse = courses.find((course) => course.id === Number(courseId))

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        const values: EnrollmentFormValues = {
          enrollmentDate,
          status,
          grade,
        }
        if (mode === 'create') {
          values.studentId = Number(studentId)
          values.courseId = Number(courseId)
        }
        onSubmit(values)
      }}
    >
      {mode === 'create' ? (
        <>
          <div>
            <label className={labelClass} htmlFor="enrollment-student">
              Student
            </label>
            <select
              id="enrollment-student"
              className={inputClass}
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              required
            >
              {students.length === 0 ? (
                <option value="">No students available</option>
              ) : null}
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.firstName} {student.lastName} ({student.studentNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="enrollment-course">
              Course
            </label>
            <select
              id="enrollment-course"
              className={inputClass}
              value={courseId}
              onChange={(event) => setCourseId(event.target.value)}
              required
            >
              {courses.length === 0 ? (
                <option value="">No courses available</option>
              ) : null}
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} — {course.name}
                </option>
              ))}
            </select>
          </div>
        </>
      ) : (
        <div className="rounded-lg border border-line bg-canvas px-3 py-2 text-sm">
          <p className="text-ink">
            {selectedStudent
              ? `${selectedStudent.firstName} ${selectedStudent.lastName}`
              : 'Student'}
          </p>
          <p className="text-muted">
            {selectedCourse
              ? `${selectedCourse.code} — ${selectedCourse.name}`
              : 'Course'}
          </p>
          <p className="mt-1 text-xs text-muted">
            Student and course cannot be changed.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="enrollment-date">
            Enrollment Date
          </label>
          <input
            id="enrollment-date"
            type="date"
            className={`${inputClass} font-mono`}
            value={enrollmentDate}
            onChange={(event) => setEnrollmentDate(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="enrollment-status">
            Status
          </label>
          <select
            id="enrollment-status"
            className={inputClass}
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as EnrollmentStatus)
            }
          >
            {ENROLLMENT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="enrollment-grade">
          Grade (optional)
        </label>
        <input
          id="enrollment-grade"
          className={`${inputClass} font-mono uppercase`}
          value={grade}
          onChange={(event) => setGrade(event.target.value)}
          placeholder="A"
        />
      </div>

      <FormActions
        submitting={submitting}
        onCancel={onCancel}
        submitLabel={mode === 'create' ? 'Enroll' : 'Save'}
      />
    </form>
  )
}
