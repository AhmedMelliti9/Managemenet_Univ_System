"use client";

import { useEffect, useState } from "react";
import CourseForm from "@/components/CourseForm";
import {
  createCourse,
  deleteCourse,
  getCourses,
  getEnrollments,
  getProfessors,
  updateCourse,
} from "@/services/api";
import { Course, CourseRequest } from "@/types/course";
import { Enrollment } from "@/types/enrollment";
import { Professor } from "@/types/professor";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [editing, setEditing] = useState<Course | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [courseData, profData, enrollData] = await Promise.all([
        getCourses(),
        getProfessors(),
        getEnrollments(),
      ]);
      setCourses(courseData);
      setProfessors(profData);
      setEnrollments(enrollData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (data: CourseRequest) => {
    try {
      setError(null);
      if (editing) {
        await updateCourse(editing.id, data);
        setEditing(null);
      } else {
        await createCourse(data);
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setError(null);
      await deleteCourse(id);
      if (selectedCourse?.id === id) setSelectedCourse(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete course");
    }
  };

  const enrolledStudents = selectedCourse
    ? enrollments.filter((e) => e.courseId === selectedCourse.id)
    : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Courses</h2>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <CourseForm
        professors={professors}
        initialData={editing}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-4 text-sm text-slate-500">Loading courses...</p>
        ) : courses.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No courses found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3">Professor</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{course.code}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{course.name}</td>
                  <td className="px-4 py-3 text-slate-600">{course.credits}</td>
                  <td className="px-4 py-3 text-slate-600">{course.professorName || "—"}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => setSelectedCourse(course)}
                      className="text-indigo-600 hover:underline font-medium"
                    >
                      Students
                    </button>
                    <button
                      onClick={() => setEditing(course)}
                      className="text-amber-600 hover:underline font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="text-red-600 hover:underline font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedCourse && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Students Enrolled in {selectedCourse.code} — {selectedCourse.name}
            </h3>
            <button
              onClick={() => setSelectedCourse(null)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Close
            </button>
          </div>
          {enrolledStudents.length === 0 ? (
            <p className="text-sm text-slate-500">No students enrolled in this course.</p>
          ) : (
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              {enrolledStudents.map((enr) => (
                <li key={enr.id}>
                  {enr.studentName} — {enr.status} {enr.grade ? `(Grade: ${enr.grade})` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
