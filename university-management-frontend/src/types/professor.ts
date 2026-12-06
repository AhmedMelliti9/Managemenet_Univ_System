export interface Professor {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  specialization: string;
  departmentId: number | null;
  departmentName: string | null;
}

export interface ProfessorRequest {
  firstName: string;
  lastName: string;
  email: string;
  specialization: string;
  departmentId: number;
}
