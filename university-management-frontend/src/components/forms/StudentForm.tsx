import { useState } from 'react'
import type { Department } from '../../types/department'
import type { StudentRequest } from '../../types/student'
import { inputClass, labelClass } from '../common/styles'
import { FormActions } from './FormActions'

export function StudentForm({
  initial,
  departments,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: StudentRequest
  departments: Department[]
  submitting: boolean
  onSubmit: (values: StudentRequest) => void
  onCancel: () => void
}) {
  const [firstName, setFirstName] = useState(initial?.firstName ?? '')
  const [lastName, setLastName] = useState(initial?.lastName ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [studentNumber, setStudentNumber] = useState(
    initial?.studentNumber ?? '',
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
          studentNumber,
          departmentId: Number(departmentId),
        })
      }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="student-first-name">
            First Name
          </label>
          <input
            id="student-first-name"
            className={inputClass}
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="student-last-name">
            Last Name
          </label>
          <input
            id="student-last-name"
            className={inputClass}
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="student-email">
          Email
        </label>
        <input
          id="student-email"
          type="email"
          className={inputClass}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="student-number">
          Student Number
        </label>
        <input
          id="student-number"
          className={`${inputClass} font-mono`}
          value={studentNumber}
          onChange={(event) => setStudentNumber(event.target.value)}
          placeholder="STU001"
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="student-department">
          Department
        </label>
        <select
          id="student-department"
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
