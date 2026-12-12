import { useEffect, useMemo, useState } from 'react'
import { Icon, type IconName } from '../components/common/Icon'
import { LoadingState } from '../components/common/LoadingState'
import { StatusText } from '../components/common/StatusText'
import { cardClass } from '../components/common/styles'
import { api, getErrorMessage } from '../services/api'
import type { Course } from '../types/course'
import type { Department } from '../types/department'
import type { Enrollment } from '../types/enrollment'
import type { PageKey } from '../types/navigation'
import type { Professor } from '../types/professor'
import type { Student } from '../types/student'

function KpiCard({
  icon,
  label,
  value,
  onOpen,
}: {
  icon: IconName
  label: string
  value: number
  onOpen: () => void
}) {
  return (
    <div className={`${cardClass} flex flex-col p-5`}>
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navActive text-accent-dark">
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <button
          type="button"
          onClick={onOpen}
          className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-dark"
        >
          Quick Open
          <Icon name="chevron" className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="mt-4 font-mono text-3xl font-semibold tabular-nums text-ink">
        {value}
      </p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  )
}

export function Dashboard({
  onNavigate,
}: {
  onNavigate: (page: PageKey) => void
}) {
  const [students, setStudents] = useState<Student[]>([])
  const [professors, setProfessors] = useState<Professor[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [studentsData, professorsData, coursesData, departmentsData, enrollmentsData] =
          await Promise.all([
            api.get<Student[]>('/students'),
            api.get<Professor[]>('/professors'),
            api.get<Course[]>('/courses'),
            api.get<Department[]>('/departments'),
            api.get<Enrollment[]>('/enrollments'),
          ])
        if (cancelled) return
        setStudents(studentsData)
        setProfessors(professorsData)
        setCourses(coursesData)
        setDepartments(departmentsData)
        setEnrollments(enrollmentsData)
      } catch (loadError) {
        if (!cancelled) setError(getErrorMessage(loadError))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const studentById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  )
  const courseById = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  )

  const recentEnrollments = useMemo(
    () => [...enrollments].sort((a, b) => b.id - a.id).slice(0, 5),
    [enrollments],
  )

  if (loading) {
    return <LoadingState label="Loading dashboard…" />
  }

  if (error) {
    return (
      <div className={`${cardClass} px-5 py-10 text-center text-sm text-red-600`}>
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-xl font-semibold text-ink">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted">
          Overview of your university management data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon="students"
          label="Total Students"
          value={students.length}
          onOpen={() => onNavigate('students')}
        />
        <KpiCard
          icon="professors"
          label="Total Professors"
          value={professors.length}
          onOpen={() => onNavigate('professors')}
        />
        <KpiCard
          icon="courses"
          label="Total Courses"
          value={courses.length}
          onOpen={() => onNavigate('courses')}
        />
        <KpiCard
          icon="departments"
          label="Total Departments"
          value={departments.length}
          onOpen={() => onNavigate('departments')}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={cardClass}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-heading text-sm font-semibold text-ink">
              Department Directory
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('departments')}
              className="text-xs font-medium text-accent hover:text-accent-dark"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-line">
            {departments.slice(0, 5).map((department) => {
              const studentCount = students.filter(
                (student) => student.departmentId === department.id,
              ).length
              const professorCount = professors.filter(
                (professor) => professor.departmentId === department.id,
              ).length
              return (
                <div
                  key={department.id}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {department.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {studentCount} students · {professorCount} professors
                    </p>
                  </div>
                  <Icon name="chevron" className="h-4 w-4 text-muted" />
                </div>
              )
            })}
            {departments.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">
                No departments yet.
              </p>
            ) : null}
          </div>
        </section>

        <section className={cardClass}>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-heading text-sm font-semibold text-ink">
              Recent Enrollments
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('enrollments')}
              className="text-xs font-medium text-accent hover:text-accent-dark"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-line">
            {recentEnrollments.map((enrollment) => {
              const student = studentById.get(enrollment.studentId)
              const course = courseById.get(enrollment.courseId)
              return (
                <div
                  key={enrollment.id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {student
                        ? `${student.firstName} ${student.lastName}`
                        : `Student #${enrollment.studentId}`}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {course ? `${course.code} — ${course.name}` : 'Course'}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusText status={enrollment.status} />
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-muted">
                      {enrollment.enrollmentDate}
                    </p>
                  </div>
                </div>
              )
            })}
            {recentEnrollments.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">
                No enrollments yet.
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  )
}
