import { useEffect, useMemo, useState } from 'react'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { DataTable, type Column } from '../components/common/DataTable'
import { Drawer } from '../components/common/Drawer'
import { Icon } from '../components/common/Icon'
import { LoadingState } from '../components/common/LoadingState'
import { Modal } from '../components/common/Modal'
import { SearchBar } from '../components/common/SearchBar'
import { StatusText } from '../components/common/StatusText'
import {
  cardClass,
  errorText,
  primaryButton,
} from '../components/common/styles'
import { CourseForm } from '../components/forms/CourseForm'
import { api, getErrorMessage } from '../services/api'
import type { Course, CourseRequest } from '../types/course'
import type { Enrollment } from '../types/enrollment'
import type { Professor } from '../types/professor'
import type { Student } from '../types/student'

export function Courses({
  addSignal,
  onDataChanged,
}: {
  addSignal: number
  onDataChanged: () => void
}) {
  const [courses, setCourses] = useState<Course[]>([])
  const [professors, setProfessors] = useState<Professor[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Course | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [detail, setDetail] = useState<Course | null>(null)

  async function load() {
    try {
      const [coursesData, professorsData, enrollmentsData, studentsData] =
        await Promise.all([
          api.get<Course[]>('/courses'),
          api.get<Professor[]>('/professors'),
          api.get<Enrollment[]>('/enrollments'),
          api.get<Student[]>('/students'),
        ])
      setCourses(coursesData)
      setProfessors(professorsData)
      setEnrollments(enrollmentsData)
      setStudents(studentsData)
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
      setEditing(null)
      setFormError(null)
      setFormOpen(true)
    }
  }, [addSignal])

  const professorById = useMemo(
    () => new Map(professors.map((professor) => [professor.id, professor])),
    [professors],
  )
  const studentById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return courses
    return courses.filter(
      (course) =>
        course.name.toLowerCase().includes(term) ||
        course.code.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term),
    )
  }, [courses, search])

  function openCreate() {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  function openEdit(course: Course) {
    setEditing(course)
    setFormError(null)
    setFormOpen(true)
  }

  async function handleSave(values: CourseRequest) {
    setFormSubmitting(true)
    setFormError(null)
    try {
      if (editing) {
        await api.put(`/courses/${editing.id}`, values)
      } else {
        await api.post('/courses', values)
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
      await api.delete(`/courses/${deleteTarget.id}`)
      setDeleteTarget(null)
      if (detail && detail.id === deleteTarget.id) {
        setDetail(null)
      }
      await load()
      onDataChanged()
    } catch (error) {
      setDeleteError(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  const columns: Column<Course>[] = [
    {
      header: 'Code',
      render: (course) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {course.code}
        </span>
      ),
    },
    {
      header: 'Course Name',
      render: (course) => (
        <span className="font-medium text-ink">{course.name}</span>
      ),
    },
    {
      header: 'Assigned Professor',
      render: (course) => {
        const professor = professorById.get(course.professorId)
        return (
          <span className="text-ink">
            {professor
              ? `${professor.firstName} ${professor.lastName}`
              : '—'}
          </span>
        )
      },
    },
    {
      header: 'Credits',
      align: 'center',
      render: (course) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {course.credits}
        </span>
      ),
    },
    {
      header: 'Enrolled Students',
      align: 'center',
      render: (course) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {enrollments.filter((enrollment) => enrollment.courseId === course.id).length}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (course) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setDetail(course)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="View course"
          >
            <Icon name="eye" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(course)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="Edit course"
          >
            <Icon name="edit" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null)
              setDeleteTarget(course)
            }}
            className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
            aria-label="Delete course"
          >
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  const detailEnrollments = detail
    ? enrollments.filter((enrollment) => enrollment.courseId === detail.id)
    : []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-ink">Courses</h1>
          <p className="mt-1 text-sm text-muted">
            Manage courses, assigned professors and enrolled students.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search courses…"
            className="w-full sm:w-64"
          />
          <button type="button" className={primaryButton} onClick={openCreate}>
            <Icon name="plus" className="h-4 w-4" />
            Add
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
            getRowKey={(course) => course.id}
            emptyTitle="No courses found"
            emptyMessage="Add a course to get started."
          />
        )}
      </div>

      {formOpen ? (
        <Modal
          title={editing ? 'Edit Course' : 'Add Course'}
          onClose={() => setFormOpen(false)}
        >
          {formError ? (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <p className={errorText}>{formError}</p>
            </div>
          ) : null}
          <CourseForm
            initial={
              editing
                ? {
                    name: editing.name,
                    code: editing.code,
                    description: editing.description,
                    credits: editing.credits,
                    professorId: editing.professorId,
                  }
                : undefined
            }
            professors={professors}
            submitting={formSubmitting}
            onSubmit={handleSave}
            onCancel={() => setFormOpen(false)}
          />
        </Modal>
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Delete Course"
          message={`Delete "${deleteTarget.name}"? This action cannot be undone.`}
          error={deleteError}
          confirming={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      ) : null}

      {detail ? (
        <Drawer title={detail.name} onClose={() => setDetail(null)}>
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="font-mono text-sm tabular-nums text-muted">
                {detail.code} · {detail.credits} credits
              </p>
              <p className="text-sm text-ink">{detail.description}</p>
              <p className="flex items-center gap-2 text-sm text-muted">
                <Icon name="professors" className="h-4 w-4" />
                {(() => {
                  const professor = professorById.get(detail.professorId)
                  return professor
                    ? `${professor.firstName} ${professor.lastName}`
                    : '—'
                })()}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Enrolled Students
              </p>
              <div className="mt-2 divide-y divide-line rounded-lg border border-line">
                {detailEnrollments.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-muted">
                    No enrolled students.
                  </p>
                ) : (
                  detailEnrollments.map((enrollment) => {
                    const student = studentById.get(enrollment.studentId)
                    return (
                      <div
                        key={enrollment.id}
                        className="flex items-center justify-between gap-3 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {student
                              ? `${student.firstName} ${student.lastName}`
                              : `Student #${enrollment.studentId}`}
                          </p>
                          <p className="font-mono text-xs text-muted">
                            {student?.studentNumber ?? ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <StatusText status={enrollment.status} />
                          <p className="font-mono text-xs text-muted">
                            {enrollment.grade ?? '—'}
                          </p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </Drawer>
      ) : null}
    </div>
  )
}
