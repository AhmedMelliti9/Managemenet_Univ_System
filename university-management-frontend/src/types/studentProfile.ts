export interface StudentProfile {
  id: number
  studentId: number
  phoneNumber: string
  address: string
  dateOfBirth: string
}

export interface ProfileRequest {
  phoneNumber: string
  address: string
  dateOfBirth: string
}
