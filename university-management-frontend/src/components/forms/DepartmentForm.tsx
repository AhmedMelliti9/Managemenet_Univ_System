import { useState } from 'react'
import type { DepartmentRequest } from '../../types/department'
import { inputClass, labelClass } from '../common/styles'
import { FormActions } from './FormActions'

export function DepartmentForm({
  initial,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: DepartmentRequest
  submitting: boolean
  onSubmit: (values: DepartmentRequest) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit({ name, description })
      }}
    >
      <div>
        <label className={labelClass} htmlFor="department-name">
          Department Name
        </label>
        <input
          id="department-name"
          className={inputClass}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Computer Science"
          required
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="department-description">
          Description
        </label>
        <textarea
          id="department-description"
          className={inputClass}
          rows={4}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Computer Science Department"
          required
        />
      </div>
      <FormActions submitting={submitting} onCancel={onCancel} />
    </form>
  )
}
