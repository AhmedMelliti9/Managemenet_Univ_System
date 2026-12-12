import { useState } from 'react'
import type { Department } from '../../types/department'
import type { ProfessorRequest } from '../../types/professor'
import { inputClass, labelClass } from '../common/styles'
import { FormActions } from './FormActions'

export function ProfessorForm({
  initial,
  departments,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: ProfessorRequest
  departments: Department[]
  submitting: boolean
  onSubmit: (values: ProfessorRequest) => void
  onCancel: () => void
}) {
  const [firstName, setFirstName] = useState(initial?.firstName ?? '')
  const [lastName, setLastName] = useState(initial?.lastName ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [specialization, setSpecialization] = useState(
    initial?.specialization ?? '',
  )
  const [departmentId, setDepartmentId] = useState(
    String(initial?.departmentId ?? departments[0]?.id ?? ''),
  )

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit({
          firstName,
          lastName,
          email,
          specialization,
          departmentId: Number(departmentId),
        })
      }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="professor-first-name">
            First Name
          </label>
          <input
            id="professor-first-name"
            className={inputClass}
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="professor-last-name">
            Last Name
          </label>
          <input
            id="professor-last-name"
            className={inputClass}
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="professor-email">
          Email
        </label>
        <input
          id="professor-email"
          type="email"
          className={inputClass}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="professor-specialization">
          Specialization
        </label>
        <input
          id="professor-specialization"
          className={inputClass}
          value={specialization}
          onChange={(event) => setSpecialization(event.target.value)}
          placeholder="Artificial Intelligence"
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="professor-department">
          Department
        </label>
        <select
          id="professor-department"
          className={inputClass}
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
          required
        >
          {departments.length === 0 ? (
            <option value="">No departments available</option>
          ) : null}
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>
      </div>

      <FormActions submitting={submitting} onCancel={onCancel} />
    </form>
  )
}
