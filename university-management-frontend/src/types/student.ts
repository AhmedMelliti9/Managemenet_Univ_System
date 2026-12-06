export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  studentNumber: string;
  departmentId: number | null;
  departmentName: string | null;
}

export interface StudentRequest {
  firstName: string;
  lastName: string;
  email: string;
  studentNumber: string;
  departmentId: number;
}

export interface StudentProfile {
  id: number;
  phoneNumber: string;
  address: string;
  dateOfBirth: string | null;
  studentId: number;
  studentName: string;
}

export interface StudentProfileRequest {
  phoneNumber: string;
  address: string;
  dateOfBirth: string;
}
