import { Course, CourseRequest } from "@/types/course";
import { Department, DepartmentRequest } from "@/types/department";
import { Enrollment, EnrollmentRequest } from "@/types/enrollment";
import { Professor, ProfessorRequest } from "@/types/professor";
import {
  Student,
  StudentProfile,
  StudentProfileRequest,
  StudentRequest,
} from "@/types/student";

const API_URL = "http://localhost:8080/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.error) {
        message = data.error;
      }
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// Departments
export const getDepartments = () => request<Department[]>("/departments");
export const createDepartment = (body: DepartmentRequest) =>
  request<Department>("/departments", { method: "POST", body: JSON.stringify(body) });
export const updateDepartment = (id: number, body: DepartmentRequest) =>
  request<Department>(`/departments/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteDepartment = (id: number) =>
  request<void>(`/departments/${id}`, { method: "DELETE" });

// Students
export const getStudents = () => request<Student[]>("/students");
export const createStudent = (body: StudentRequest) =>
  request<Student>("/students", { method: "POST", body: JSON.stringify(body) });
export const updateStudent = (id: number, body: StudentRequest) =>
  request<Student>(`/students/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteStudent = (id: number) =>
  request<void>(`/students/${id}`, { method: "DELETE" });

// Student Profiles
export const getStudentProfile = (studentId: number) =>
  request<StudentProfile>(`/students/${studentId}/profile`);
export const createStudentProfile = (studentId: number, body: StudentProfileRequest) =>
  request<StudentProfile>(`/students/${studentId}/profile`, {
    method: "POST",
    body: JSON.stringify(body),
  });
export const updateStudentProfile = (studentId: number, body: StudentProfileRequest) =>
  request<StudentProfile>(`/students/${studentId}/profile`, {
    method: "PUT",
    body: JSON.stringify(body),
  });

// Professors
export const getProfessors = () => request<Professor[]>("/professors");
export const createProfessor = (body: ProfessorRequest) =>
  request<Professor>("/professors", { method: "POST", body: JSON.stringify(body) });
export const updateProfessor = (id: number, body: ProfessorRequest) =>
  request<Professor>(`/professors/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteProfessor = (id: number) =>
  request<void>(`/professors/${id}`, { method: "DELETE" });

// Courses
export const getCourses = () => request<Course[]>("/courses");
export const createCourse = (body: CourseRequest) =>
  request<Course>("/courses", { method: "POST", body: JSON.stringify(body) });
export const updateCourse = (id: number, body: CourseRequest) =>
  request<Course>(`/courses/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteCourse = (id: number) =>
  request<void>(`/courses/${id}`, { method: "DELETE" });

// Enrollments
export const getEnrollments = () => request<Enrollment[]>("/enrollments");
export const createEnrollment = (body: EnrollmentRequest) =>
  request<Enrollment>("/enrollments", { method: "POST", body: JSON.stringify(body) });
export const updateEnrollment = (id: number, body: EnrollmentRequest) =>
  request<Enrollment>(`/enrollments/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteEnrollment = (id: number) =>
  request<void>(`/enrollments/${id}`, { method: "DELETE" });
