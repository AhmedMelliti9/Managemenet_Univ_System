export interface Course {
  id: number;
  name: string;
  code: string;
  description: string | null;
  credits: number;
  professorId: number | null;
  professorName: string | null;
}

export interface CourseRequest {
  name: string;
  code: string;
  description: string;
  credits: number;
  professorId: number;
}
