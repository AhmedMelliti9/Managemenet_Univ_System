import { useEffect, useMemo, useState } from 'react'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { DataTable, type Column } from '../components/common/DataTable'
import { Icon } from '../components/common/Icon'
import { LoadingState } from '../components/common/LoadingState'
import { Modal } from '../components/common/Modal'
import { SearchBar } from '../components/common/SearchBar'
import { StatusText } from '../components/common/StatusText'
import {
  cardClass,
  errorText,
  inputClass,
  primaryButton,
} from '../components/common/styles'
import {
  EnrollmentForm,
  type EnrollmentFormValues,
} from '../components/forms/EnrollmentForm'
import { api, getErrorMessage } from '../services/api'
import type { Course } from '../types/course'
import type { Enrollment } from '../types/enrollment'
import { ENROLLMENT_STATUSES } from '../types/enrollment'
import type { Student } from '../types/student'

export function Enrollments({
  addSignal,
  onDataChanged,
}: {
  addSignal: number
  onDataChanged: () => void
}) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'update'>('create')
  const [editing, setEditing] = useState<Enrollment | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<Enrollment | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function load() {
    try {
      const [enrollmentsData, studentsData, coursesData] = await Promise.all([
        api.get<Enrollment[]>('/enrollments'),
        api.get<Student[]>('/students'),
        api.get<Course[]>('/courses'),
      ])
      setEnrollments(enrollmentsData)
      setStudents(studentsData)
      setCourses(coursesData)
      setLoadError(null)
    } catch (error) {
      setLoadError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (addSignal > 0) {
      setFormMode('create')
      setEditing(null)
      setFormError(null)
      setFormOpen(true)
    }
  }, [addSignal])

  const studentById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  )
  const courseById = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  )

  function studentName(studentId: number) {
    const student = studentById.get(studentId)
    return student ? `${student.firstName} ${student.lastName}` : `Student #${studentId}`
  }

  function courseLabel(courseId: number) {
    const course = courseById.get(courseId)
    return course ? `${course.code} — ${course.name}` : `Course #${courseId}`
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return enrollments.filter((enrollment) => {
      const matchesStatus =
        statusFilter === 'all' || enrollment.status === statusFilter
      if (!matchesStatus) return false
      if (!term) return true
      const student = studentById.get(enrollment.studentId)
      const course = courseById.get(enrollment.courseId)
      const haystack = [
        student?.firstName,
        student?.lastName,
        student?.studentNumber,
        course?.name,
        course?.code,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(term)
    })
  }, [enrollments, search, statusFilter, studentById, courseById])

  function openCreate() {
    setFormMode('create')
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  function openUpdate(enrollment: Enrollment) {
    setFormMode('update')
    setEditing(enrollment)
    setFormError(null)
    setFormOpen(true)
  }

  async function handleSave(values: EnrollmentFormValues) {
    setFormSubmitting(true)
    setFormError(null)
    try {
      const grade = values.grade.trim() ? values.grade.trim() : null
      if (formMode === 'create') {
        await api.post('/enrollments', {
          studentId: values.studentId,
          courseId: values.courseId,
          enrollmentDate: values.enrollmentDate,
          status: values.status,
          grade,
        })
      } else if (editing) {
        await api.put(`/enrollments/${editing.id}`, {
          enrollmentDate: values.enrollmentDate,
          status: values.status,
          grade,
        })
      }
      setFormOpen(false)
      setEditing(null)
      await load()
      onDataChanged()
    } catch (error) {
      setFormError(getErrorMessage(error))
    } finally {
      setFormSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await api.delete(`/enrollments/${deleteTarget.id}`)
      setDeleteTarget(null)
      await load()
      onDataChanged()
    } catch (error) {
      setDeleteError(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  const columns: Column<Enrollment>[] = [
    {
      header: 'Student',
      render: (enrollment) => (
        <span className="font-medium text-ink">
          {studentName(enrollment.studentId)}
        </span>
      ),
    },
    {
      header: 'Course',
      render: (enrollment) => (
        <span className="text-ink">{courseLabel(enrollment.courseId)}</span>
      ),
    },
    {
      header: 'Enrollment Date',
      render: (enrollment) => (
        <span className="font-mono text-sm tabular-nums text-muted">
          {enrollment.enrollmentDate}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (enrollment) => <StatusText status={enrollment.status} />,
    },
    {
      header: 'Grade',
      align: 'center',
      render: (enrollment) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {enrollment.grade ?? '—'}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (enrollment) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => openUpdate(enrollment)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="Update enrollment"
          >
            <Icon name="edit" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null)
              setDeleteTarget(enrollment)
            }}
            className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
            aria-label="Delete enrollment"
          >
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-ink">
            Enrollments
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage student course enrollments, statuses and grades.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search enrollments…"
            className="w-full sm:w-56"
          />
          <select
            className={`${inputClass} w-full sm:w-40`}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            {ENROLLMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <button type="button" className={primaryButton} onClick={openCreate}>
            <Icon name="plus" className="h-4 w-4" />
            Enroll
          </button>
        </div>
      </div>

      <div className={cardClass}>
        {loading ? (
          <LoadingState />
        ) : loadError ? (
          <p className="px-5 py-8 text-center text-sm text-red-600">{loadError}</p>
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            getRowKey={(enrollment) => enrollment.id}
            emptyTitle="No enrollments found"
            emptyMessage="Enroll a student in a course to get started."
          />
        )}
      </div>

      {formOpen ? (
        <Modal
          title={formMode === 'create' ? 'Enroll Student' : 'Update Enrollment'}
          onClose={() => setFormOpen(false)}
        >
          {formError ? (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <p className={errorText}>{formError}</p>
            </div>
          ) : null}
          <EnrollmentForm
            mode={formMode}
            initial={
              editing
                ? {
                    studentId: editing.studentId,
                    courseId: editing.courseId,
                    enrollmentDate: editing.enrollmentDate,
                    status: editing.status,
                    grade: editing.grade ?? '',
                  }
                : undefined
            }
            students={students}
            courses={courses}
            submitting={formSubmitting}
            onSubmit={handleSave}
            onCancel={() => setFormOpen(false)}
          />
        </Modal>
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Delete Enrollment"
          message={`Delete enrollment of "${studentName(deleteTarget.studentId)}" in "${courseLabel(deleteTarget.courseId)}"?`}
          error={deleteError}
          confirming={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      ) : null}
    </div>
  )
}
