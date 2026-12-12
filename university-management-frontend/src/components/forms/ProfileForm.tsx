import { useState } from 'react'
import type { ProfileRequest } from '../../types/studentProfile'
import { inputClass, labelClass } from '../common/styles'
import { FormActions } from './FormActions'

export function ProfileForm({
  initial,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: ProfileRequest
  submitting: boolean
  onSubmit: (values: ProfileRequest) => void
  onCancel: () => void
}) {
  const [phoneNumber, setPhoneNumber] = useState(initial?.phoneNumber ?? '')
  const [address, setAddress] = useState(initial?.address ?? '')
  const [dateOfBirth, setDateOfBirth] = useState(initial?.dateOfBirth ?? '')

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit({ phoneNumber, address, dateOfBirth })
      }}
    >
      <div>
        <label className={labelClass} htmlFor="profile-phone">
          Phone Number
        </label>
        <input
          id="profile-phone"
          className={`${inputClass} font-mono`}
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value)}
          placeholder="12345678"
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="profile-address">
          Address
        </label>
        <input
          id="profile-address"
          className={inputClass}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="Tunis"
          required
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="profile-dob">
          Date of Birth
        </label>
        <input
          id="profile-dob"
          type="date"
          className={`${inputClass} font-mono`}
          value={dateOfBirth}
          onChange={(event) => setDateOfBirth(event.target.value)}
          required
        />
      </div>

      <FormActions submitting={submitting} onCancel={onCancel} />
    </form>
  )
}
