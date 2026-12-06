export type EnrollmentStatus = "ENROLLED" | "COMPLETED" | "CANCELLED";

export interface Enrollment {
  id: number;
  enrollmentDate: string;
  grade: string | null;
  status: string;
  studentId: number;
  studentName: string;
  courseId: number;
  courseName: string;
  courseCode: string;
}

export interface EnrollmentRequest {
  studentId?: number;
  courseId?: number;
  enrollmentDate?: string;
  status: string;
  grade: string | null;
}
