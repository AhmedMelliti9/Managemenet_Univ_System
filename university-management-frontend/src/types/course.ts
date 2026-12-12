export interface Course {
  id: number
  name: string
  code: string
  description: string
  credits: number
  professorId: number
}

export interface CourseRequest {
  name: string
  code: string
  description: string
  credits: number
  professorId: number
}
