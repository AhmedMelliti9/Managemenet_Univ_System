import { useState } from 'react'
import type { CourseRequest } from '../../types/course'
import type { Professor } from '../../types/professor'
import { inputClass, labelClass } from '../common/styles'
import { FormActions } from './FormActions'

export function CourseForm({
  initial,
  professors,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: CourseRequest
  professors: Professor[]
  submitting: boolean
  onSubmit: (values: CourseRequest) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [code, setCode] = useState(initial?.code ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [credits, setCredits] = useState(String(initial?.credits ?? 3))
  const [professorId, setProfessorId] = useState(
    String(initial?.professorId ?? professors[0]?.id ?? ''),
  )

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit({
          name,
          code,
          description,
          credits: Number(credits),
          professorId: Number(professorId),
        })
      }}
    >
      <div>
        <label className={labelClass} htmlFor="course-name">
          Course Name
        </label>
        <input
          id="course-name"
          className={inputClass}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Database Systems"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="course-code">
            Course Code
          </label>
          <input
            id="course-code"
            className={`${inputClass} font-mono`}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="CS301"
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="course-credits">
            Credits
          </label>
          <input
            id="course-credits"
            type="number"
            min={1}
            max={12}
            className={inputClass}
            value={credits}
            onChange={(event) => setCredits(event.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="course-description">
          Description
        </label>
        <textarea
          id="course-description"
          className={inputClass}
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Introduction to database systems"
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="course-professor">
          Professor
        </label>
        <select
          id="course-professor"
          className={inputClass}
          value={professorId}
          onChange={(event) => setProfessorId(event.target.value)}
          required
        >
          {professors.length === 0 ? (
            <option value="">No professors available</option>
          ) : null}
          {professors.map((professor) => (
            <option key={professor.id} value={professor.id}>
              {professor.firstName} {professor.lastName}
            </option>
          ))}
        </select>
      </div>

      <FormActions submitting={submitting} onCancel={onCancel} />
    </form>
  )
}
