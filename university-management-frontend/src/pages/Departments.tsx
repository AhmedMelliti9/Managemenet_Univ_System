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
  primaryButton,
} from '../components/common/styles'
import { DepartmentForm } from '../components/forms/DepartmentForm'
import { api, getErrorMessage } from '../services/api'
import type { Department, DepartmentRequest } from '../types/department'
import type { Professor } from '../types/professor'
import type { Student } from '../types/student'

export function Departments({
  addSignal,
  onDataChanged,
}: {
  addSignal: number
  onDataChanged: () => void
}) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [professors, setProfessors] = useState<Professor[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [detail, setDetail] = useState<Department | null>(null)

  async function load() {
    try {
      const [departmentsData, studentsData, professorsData] = await Promise.all([
        api.get<Department[]>('/departments'),
        api.get<Student[]>('/students'),
        api.get<Professor[]>('/professors'),
      ])
      setDepartments(departmentsData)
      setStudents(studentsData)
      setProfessors(professorsData)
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

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return departments
    return departments.filter(
      (department) =>
        department.name.toLowerCase().includes(term) ||
        department.description.toLowerCase().includes(term),
    )
  }, [departments, search])

  function openCreate() {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  function openEdit(department: Department) {
    setEditing(department)
    setFormError(null)
    setFormOpen(true)
  }

  async function handleSave(values: DepartmentRequest) {
    setFormSubmitting(true)
    setFormError(null)
    try {
      if (editing) {
        await api.put(`/departments/${editing.id}`, values)
      } else {
        await api.post('/departments', values)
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
      await api.delete(`/departments/${deleteTarget.id}`)
      setDeleteTarget(null)
      await load()
      onDataChanged()
    } catch (error) {
      setDeleteError(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  const columns: Column<Department>[] = [
    {
      header: 'ID',
      render: (department) => (
        <span className="font-mono text-xs tabular-nums text-muted">
          {department.id}
        </span>
      ),
    },
    {
      header: 'Department Name',
      render: (department) => (
        <span className="font-medium text-ink">{department.name}</span>
      ),
    },
    {
      header: 'Description',
      render: (department) => (
        <span className="block max-w-xs truncate text-muted">
          {department.description}
        </span>
      ),
    },
    {
      header: 'Students',
      align: 'center',
      render: (department) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {students.filter((student) => student.departmentId === department.id).length}
        </span>
      ),
    },
    {
      header: 'Professors',
      align: 'center',
      render: (department) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {professors.filter((professor) => professor.departmentId === department.id).length}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (department) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setDetail(department)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="View department"
          >
            <Icon name="eye" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(department)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="Edit department"
          >
            <Icon name="edit" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null)
              setDeleteTarget(department)
            }}
            className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
            aria-label="Delete department"
          >
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  const detailStudents = detail
    ? students.filter((student) => student.departmentId === detail.id)
    : []
  const detailProfessors = detail
    ? professors.filter((professor) => professor.departmentId === detail.id)
    : []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-ink">
            Departments
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage the academic departments of the university.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search departments…"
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
            getRowKey={(department) => department.id}
            emptyTitle="No departments found"
            emptyMessage="Create a department to get started."
          />
        )}
      </div>

      {formOpen ? (
        <Modal
          title={editing ? 'Edit Department' : 'Add Department'}
          onClose={() => setFormOpen(false)}
        >
          {formError ? (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <p className={errorText}>{formError}</p>
            </div>
          ) : null}
          <DepartmentForm
            initial={
              editing
                ? { name: editing.name, description: editing.description }
                : undefined
            }
            submitting={formSubmitting}
            onSubmit={handleSave}
            onCancel={() => setFormOpen(false)}
          />
        </Modal>
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Delete Department"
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
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Description
              </p>
              <p className="mt-1 text-sm text-ink">{detail.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <p className="font-mono text-lg font-semibold tabular-nums text-ink">
                  {detailStudents.length}
                </p>
                <p className="text-xs text-muted">Students</p>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <p className="font-mono text-lg font-semibold tabular-nums text-ink">
                  {detailProfessors.length}
                </p>
                <p className="text-xs text-muted">Professors</p>
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Professors
              </p>
              <div className="mt-2 divide-y divide-line rounded-lg border border-line">
                {detailProfessors.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-muted">
                    No professors assigned.
                  </p>
                ) : (
                  detailProfessors.map((professor) => (
                    <div key={professor.id} className="px-3 py-2">
                      <p className="text-sm font-medium text-ink">
                        {professor.firstName} {professor.lastName}
                      </p>
                      <p className="text-xs text-muted">
                        {professor.specialization}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Students
              </p>
              <div className="mt-2 divide-y divide-line rounded-lg border border-line">
                {detailStudents.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-muted">
                    No students assigned.
                  </p>
                ) : (
                  detailStudents.map((student) => (
                    <div key={student.id} className="px-3 py-2">
                      <p className="text-sm font-medium text-ink">
                        {student.firstName} {student.lastName}
                      </p>
                      <p className="font-mono text-xs text-muted">
                        {student.studentNumber}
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
