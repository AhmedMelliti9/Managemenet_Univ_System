import { useCallback, useEffect, useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { Departments } from './pages/Departments'
import { Dashboard } from './pages/Dashboard'
import { Enrollments } from './pages/Enrollments'
import { Courses } from './pages/Courses'
import { Professors } from './pages/Professors'
import { Students } from './pages/Students'
import { api } from './services/api'
import type { PageKey } from './types/navigation'

const emptyCounts: Record<PageKey, number> = {
  dashboard: 0,
  departments: 0,
  students: 0,
  professors: 0,
  courses: 0,
  enrollments: 0,
}

const ctaLabels: Partial<Record<PageKey, string>> = {
  departments: 'Add Department',
  students: 'Add Student',
  professors: 'Add Professor',
  courses: 'Add Course',
  enrollments: 'Enroll Student',
}

function App() {
  const [page, setPage] = useState<PageKey>('dashboard')
  const [addSignal, setAddSignal] = useState(0)
  const [counts, setCounts] = useState<Record<PageKey, number>>(emptyCounts)

  const refreshCounts = useCallback(async () => {
    try {
      const [departments, students, professors, courses, enrollments] =
        await Promise.all([
          api.get<unknown[]>('/departments'),
          api.get<unknown[]>('/students'),
          api.get<unknown[]>('/professors'),
          api.get<unknown[]>('/courses'),
          api.get<unknown[]>('/enrollments'),
        ])
      setCounts({
        dashboard: 0,
        departments: departments.length,
        students: students.length,
        professors: professors.length,
        courses: courses.length,
        enrollments: enrollments.length,
      })
    } catch {
      // Sidebar counters are non-critical; ignore load errors here.
    }
  }, [])

  useEffect(() => {
    refreshCounts()
  }, [refreshCounts])

  const handleNavigate = useCallback((next: PageKey) => {
    setPage(next)
    setAddSignal(0)
  }, [])

  const ctaLabel = ctaLabels[page]
  const onCta = ctaLabel ? () => setAddSignal((value) => value + 1) : undefined

  return (
    <AppLayout
      current={page}
      counts={counts}
      onNavigate={handleNavigate}
      ctaLabel={ctaLabel}
      onCta={onCta}
    >
      {page === 'dashboard' ? (
        <Dashboard onNavigate={handleNavigate} />
      ) : null}
      {page === 'departments' ? (
        <Departments addSignal={addSignal} onDataChanged={refreshCounts} />
      ) : null}
      {page === 'students' ? (
        <Students addSignal={addSignal} onDataChanged={refreshCounts} />
      ) : null}
      {page === 'professors' ? (
        <Professors addSignal={addSignal} onDataChanged={refreshCounts} />
      ) : null}
      {page === 'courses' ? (
        <Courses addSignal={addSignal} onDataChanged={refreshCounts} />
      ) : null}
      {page === 'enrollments' ? (
        <Enrollments addSignal={addSignal} onDataChanged={refreshCounts} />
      ) : null}
    </AppLayout>
  )
}

export default App
