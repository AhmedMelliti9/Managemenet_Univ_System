import { useEffect, useMemo, useState } from 'react'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { DataTable, type Column } from '../components/common/DataTable'
import { Drawer } from '../components/common/Drawer'
import { Icon } from '../components/common/Icon'
import { LoadingState } from '../components/common/LoadingState'
import { Modal } from '../components/common/Modal'
import { SearchBar } from '../components/common/SearchBar'
import {
  cardClass,
  errorText,
  inputClass,
  primaryButton,
} from '../components/common/styles'
import { ProfessorForm } from '../components/forms/ProfessorForm'
import { api, getErrorMessage } from '../services/api'
import type { Course } from '../types/course'
import type { Department } from '../types/department'
import type { Enrollment } from '../types/enrollment'
import type { Professor, ProfessorRequest } from '../types/professor'

export function Professors({
  addSignal,
  onDataChanged,
}: {
  addSignal: number
  onDataChanged: () => void
}) {
  const [professors, setProfessors] = useState<Professor[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('all')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Professor | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<Professor | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [detail, setDetail] = useState<Professor | null>(null)

  async function load() {
    try {
      const [professorsData, departmentsData, coursesData, enrollmentsData] =
        await Promise.all([
          api.get<Professor[]>('/professors'),
          api.get<Department[]>('/departments'),
          api.get<Course[]>('/courses'),
          api.get<Enrollment[]>('/enrollments'),
        ])
      setProfessors(professorsData)
      setDepartments(departmentsData)
      setCourses(coursesData)
      setEnrollments(enrollmentsData)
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

  const departmentById = useMemo(
    () => new Map(departments.map((department) => [department.id, department])),
    [departments],
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return professors.filter((professor) => {
      const matchesDepartment =
        departmentFilter === 'all' ||
        professor.departmentId === Number(departmentFilter)
      if (!matchesDepartment) return false
      if (!term) return true
      return (
        professor.firstName.toLowerCase().includes(term) ||
        professor.lastName.toLowerCase().includes(term) ||
        professor.email.toLowerCase().includes(term) ||
        professor.specialization.toLowerCase().includes(term)
      )
    })
  }, [professors, search, departmentFilter])

  function openCreate() {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  function openEdit(professor: Professor) {
    setEditing(professor)
    setFormError(null)
    setFormOpen(true)
  }

  async function handleSave(values: ProfessorRequest) {
    setFormSubmitting(true)
    setFormError(null)
    try {
      if (editing) {
        await api.put(`/professors/${editing.id}`, values)
      } else {
        await api.post('/professors', values)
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
      await api.delete(`/professors/${deleteTarget.id}`)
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

  const columns: Column<Professor>[] = [
    {
      header: 'Professor',
      render: (professor) => (
        <span className="font-medium text-ink">
          {professor.firstName} {professor.lastName}
        </span>
      ),
    },
    {
      header: 'Email',
      render: (professor) => (
        <span className="text-muted">{professor.email}</span>
      ),
    },
    {
      header: 'Specialization',
      render: (professor) => (
        <span className="text-ink">{professor.specialization}</span>
      ),
    },
    {
      header: 'Department',
      render: (professor) => (
        <span className="text-ink">
          {departmentById.get(professor.departmentId)?.name ?? '—'}
        </span>
      ),
    },
    {
      header: 'Courses',
      align: 'center',
      render: (professor) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {courses.filter((course) => course.professorId === professor.id).length}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (professor) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setDetail(professor)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="View professor"
          >
            <Icon name="eye" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(professor)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="Edit professor"
          >
            <Icon name="edit" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null)
              setDeleteTarget(professor)
            }}
            className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
            aria-label="Delete professor"
          >
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  const detailCourses = detail
    ? courses.filter((course) => course.professorId === detail.id)
    : []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-ink">
            Professors
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage professors and the courses they teach.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search professors…"
            className="w-full sm:w-56"
          />
          <select
            className={`${inputClass} w-full sm:w-44`}
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
          >
            <option value="all">All departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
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
            getRowKey={(professor) => professor.id}
            emptyTitle="No professors found"
            emptyMessage="Add a professor to get started."
          />
        )}
      </div>

      {formOpen ? (
        <Modal
          title={editing ? 'Edit Professor' : 'Add Professor'}
          onClose={() => setFormOpen(false)}
        >
          {formError ? (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <p className={errorText}>{formError}</p>
            </div>
          ) : null}
          <ProfessorForm
            initial={
              editing
                ? {
                    firstName: editing.firstName,
                    lastName: editing.lastName,
                    email: editing.email,
                    specialization: editing.specialization,
                    departmentId: editing.departmentId,
                  }
                : undefined
            }
            departments={departments}
            submitting={formSubmitting}
            onSubmit={handleSave}
            onCancel={() => setFormOpen(false)}
          />
        </Modal>
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Delete Professor"
          message={`Delete "${deleteTarget.firstName} ${deleteTarget.lastName}"? This action cannot be undone.`}
          error={deleteError}
          confirming={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      ) : null}

      {detail ? (
        <Drawer
          title={`${detail.firstName} ${detail.lastName}`}
          onClose={() => setDetail(null)}
        >
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="flex items-center gap-2 text-sm text-muted">
                <Icon name="mail" className="h-4 w-4" />
                {detail.email}
              </p>
              <p className="flex items-center gap-2 text-sm text-muted">
                <Icon name="building" className="h-4 w-4" />
                {departmentById.get(detail.departmentId)?.name ?? '—'}
              </p>
              <p className="text-sm text-ink">{detail.specialization}</p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Courses Taught
              </p>
              <div className="mt-2 divide-y divide-line rounded-lg border border-line">
                {detailCourses.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-muted">
                    No courses assigned.
                  </p>
                ) : (
                  detailCourses.map((course) => (
                    <div
                      key={course.id}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">
                          {course.name}
                        </p>
                        <p className="font-mono text-xs text-muted">
                          {course.code}
                        </p>
                      </div>
                      <p className="font-mono text-xs tabular-nums text-muted">
                        {enrollments.filter(
                          (enrollment) => enrollment.courseId === course.id,
                        ).length}{' '}
                        enrolled
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </Drawer>
      ) : null}
    </div>
  )
}
