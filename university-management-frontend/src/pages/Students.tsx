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
  inputClass,
  primaryButton,
  secondaryButton,
} from '../components/common/styles'
import { ProfileForm } from '../components/forms/ProfileForm'
import { StudentForm } from '../components/forms/StudentForm'
import { ApiError, api, getErrorMessage } from '../services/api'
import type { Course } from '../types/course'
import type { Department } from '../types/department'
import type { Enrollment } from '../types/enrollment'
import type { Student, StudentRequest } from '../types/student'
import type {
  ProfileRequest,
  StudentProfile,
} from '../types/studentProfile'

export function Students({
  addSignal,
  onDataChanged,
}: {
  addSignal: number
  onDataChanged: () => void
}) {
  const [students, setStudents] = useState<Student[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('all')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [detail, setDetail] = useState<Student | null>(null)
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [profileMissing, setProfileMissing] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null)
  const [profileFormOpen, setProfileFormOpen] = useState(false)
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileSubmitting, setProfileSubmitting] = useState(false)
  const [profileFormError, setProfileFormError] = useState<string | null>(null)

  async function load() {
    try {
      const [studentsData, departmentsData, enrollmentsData, coursesData] =
        await Promise.all([
          api.get<Student[]>('/students'),
          api.get<Department[]>('/departments'),
          api.get<Enrollment[]>('/enrollments'),
          api.get<Course[]>('/courses'),
        ])
      setStudents(studentsData)
      setDepartments(departmentsData)
      setEnrollments(enrollmentsData)
      setCourses(coursesData)
      setLoadError(null)
    } catch (error) {
      setLoadError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  async function loadProfile(studentId: number) {
    setProfileLoading(true)
    setProfileLoadError(null)
    setProfile(null)
    setProfileMissing(false)
    try {
      const profileData = await api.get<StudentProfile>(
        `/students/${studentId}/profile`,
      )
      setProfile(profileData)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setProfileMissing(true)
      } else {
        setProfileLoadError(getErrorMessage(error))
      }
    } finally {
      setProfileLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (detail) {
      loadProfile(detail.id)
    } else {
      setProfile(null)
      setProfileMissing(false)
      setProfileLoadError(null)
      setProfileFormOpen(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail])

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
  const courseById = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter((student) => {
      const matchesDepartment =
        departmentFilter === 'all' ||
        student.departmentId === Number(departmentFilter)
      if (!matchesDepartment) return false
      if (!term) return true
      return (
        student.firstName.toLowerCase().includes(term) ||
        student.lastName.toLowerCase().includes(term) ||
        student.email.toLowerCase().includes(term) ||
        student.studentNumber.toLowerCase().includes(term)
      )
    })
  }, [students, search, departmentFilter])

  function openCreate() {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }

  function openEdit(student: Student) {
    setEditing(student)
    setFormError(null)
    setFormOpen(true)
  }

  async function handleSave(values: StudentRequest) {
    setFormSubmitting(true)
    setFormError(null)
    try {
      if (editing) {
        await api.put(`/students/${editing.id}`, values)
      } else {
        await api.post('/students', values)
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
      await api.delete(`/students/${deleteTarget.id}`)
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

  async function handleProfileSave(values: ProfileRequest) {
    if (!detail) return
    setProfileSubmitting(true)
    setProfileFormError(null)
    try {
      if (profileEditing && profile) {
        await api.put(`/students/${detail.id}/profile`, values)
      } else {
        await api.post(`/students/${detail.id}/profile`, values)
      }
      setProfileFormOpen(false)
      await loadProfile(detail.id)
      onDataChanged()
    } catch (error) {
      setProfileFormError(getErrorMessage(error))
    } finally {
      setProfileSubmitting(false)
    }
  }

  const columns: Column<Student>[] = [
    {
      header: 'Student Number',
      render: (student) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {student.studentNumber}
        </span>
      ),
    },
    {
      header: 'Full Name',
      render: (student) => (
        <span className="font-medium text-ink">
          {student.firstName} {student.lastName}
        </span>
      ),
    },
    {
      header: 'Email',
      render: (student) => (
        <span className="text-muted">{student.email}</span>
      ),
    },
    {
      header: 'Department',
      render: (student) => (
        <span className="text-ink">
          {departmentById.get(student.departmentId)?.name ?? '—'}
        </span>
      ),
    },
    {
      header: 'Profile',
      align: 'center',
      render: (student) => (
        <button
          type="button"
          onClick={() => setDetail(student)}
          className="text-xs font-medium text-accent hover:text-accent-dark"
        >
          Manage
        </button>
      ),
    },
    {
      header: 'Courses',
      align: 'center',
      render: (student) => (
        <span className="font-mono text-sm tabular-nums text-ink">
          {enrollments.filter((enrollment) => enrollment.studentId === student.id).length}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      render: (student) => (
        <div className="flex justify-end gap-1">
          <button
            type="button"
            onClick={() => setDetail(student)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="View student"
          >
            <Icon name="eye" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(student)}
            className="rounded-md p-1.5 text-muted hover:bg-canvas hover:text-ink"
            aria-label="Edit student"
          >
            <Icon name="edit" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null)
              setDeleteTarget(student)
            }}
            className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
            aria-label="Delete student"
          >
            <Icon name="trash" className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  const studentEnrollments = detail
    ? enrollments.filter((enrollment) => enrollment.studentId === detail.id)
    : []

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-ink">
            Students
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage student records, profiles and enrollment overview.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search students…"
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
            getRowKey={(student) => student.id}
            emptyTitle="No students found"
            emptyMessage="Add a student to get started."
          />
        )}
      </div>

      {formOpen ? (
        <Modal
          title={editing ? 'Edit Student' : 'Add Student'}
          onClose={() => setFormOpen(false)}
        >
          {formError ? (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <p className={errorText}>{formError}</p>
            </div>
          ) : null}
          <StudentForm
            initial={
              editing
                ? {
                    firstName: editing.firstName,
                    lastName: editing.lastName,
                    email: editing.email,
                    studentNumber: editing.studentNumber,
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
          title="Delete Student"
          message={`Delete "${deleteTarget.firstName} ${deleteTarget.lastName}"? Their profile and enrollments will also be deleted.`}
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
              <div className="flex items-center gap-2 text-sm text-ink">
                <span className="font-mono tabular-nums text-muted">
                  {detail.studentNumber}
                </span>
              </div>
              <p className="flex items-center gap-2 text-sm text-muted">
                <Icon name="mail" className="h-4 w-4" />
                {detail.email}
              </p>
              <p className="flex items-center gap-2 text-sm text-muted">
                <Icon name="building" className="h-4 w-4" />
                {departmentById.get(detail.departmentId)?.name ?? '—'}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wide text-muted">
                  Student Profile
                </p>
                {profile && !profileFormOpen ? (
                  <button
                    type="button"
                    className={secondaryButton}
                    onClick={() => {
                      setProfileEditing(true)
                      setProfileFormError(null)
                      setProfileFormOpen(true)
                    }}
                  >
                    Edit
                  </button>
                ) : null}
              </div>

              {profileLoading ? (
                <p className="mt-2 text-sm text-muted">Loading profile…</p>
              ) : profileLoadError ? (
                <p className="mt-2 text-sm text-red-600">{profileLoadError}</p>
              ) : profile ? (
                <div className="mt-2 space-y-1 rounded-lg border border-line bg-canvas px-3 py-3 text-sm">
                  <p className="flex items-center gap-2 text-ink">
                    <Icon name="phone" className="h-4 w-4 text-muted" />
                    {profile.phoneNumber}
                  </p>
                  <p className="text-muted">{profile.address}</p>
                  <p className="flex items-center gap-2 font-mono text-xs text-muted">
                    <Icon name="calendar" className="h-4 w-4" />
                    {profile.dateOfBirth}
                  </p>
                </div>
              ) : profileMissing ? (
                <div className="mt-2 rounded-lg border border-dashed border-line px-3 py-4 text-center">
                  <p className="text-sm text-muted">No profile yet.</p>
                  <button
                    type="button"
                    className={`${primaryButton} mt-3`}
                    onClick={() => {
                      setProfileEditing(false)
                      setProfileFormError(null)
                      setProfileFormOpen(true)
                    }}
                  >
                    <Icon name="plus" className="h-4 w-4" />
                    Create Profile
                  </button>
                </div>
              ) : null}
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-muted">
                Enrolled Courses
              </p>
              <div className="mt-2 divide-y divide-line rounded-lg border border-line">
                {studentEnrollments.length === 0 ? (
                  <p className="px-3 py-3 text-sm text-muted">
                    Not enrolled in any course.
                  </p>
                ) : (
                  studentEnrollments.map((enrollment) => {
                    const course = courseById.get(enrollment.courseId)
                    return (
                      <div
                        key={enrollment.id}
                        className="flex items-center justify-between gap-3 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-ink">
                            {course ? course.name : 'Course'}
                          </p>
                          <p className="font-mono text-xs text-muted">
                            {course?.code ?? '—'}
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

      {profileFormOpen && detail ? (
        <Modal
          title={profileEditing ? 'Edit Profile' : 'Create Profile'}
          onClose={() => setProfileFormOpen(false)}
        >
          {profileFormError ? (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
              <p className={errorText}>{profileFormError}</p>
            </div>
          ) : null}
          <ProfileForm
            initial={
              profile && profileEditing
                ? {
                    phoneNumber: profile.phoneNumber,
                    address: profile.address,
                    dateOfBirth: profile.dateOfBirth,
                  }
                : undefined
            }
            submitting={profileSubmitting}
            onSubmit={handleProfileSave}
            onCancel={() => setProfileFormOpen(false)}
          />
        </Modal>
      ) : null}
    </div>
  )
}
