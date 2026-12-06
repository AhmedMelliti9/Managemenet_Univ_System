"use client";

import { useEffect, useState } from "react";
import { Course } from "@/types/course";
import { EnrollmentRequest } from "@/types/enrollment";
import { Student } from "@/types/student";

interface EnrollmentFormProps {
  students: Student[];
  courses: Course[];
  onSubmit: (data: EnrollmentRequest) => Promise<void>;
}

export default function EnrollmentForm({
  students,
  courses,
  onSubmit,
}: EnrollmentFormProps) {
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [enrollmentDate, setEnrollmentDate] = useState("");
  const [status, setStatus] = useState("ENROLLED");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setEnrollmentDate((prev) => prev || new Date().toISOString().split("T")[0]);
    if (!studentId && students[0]) setStudentId(String(students[0].id));
    if (!courseId && courses[0]) setCourseId(String(courses[0].id));
  }, [students, courses, studentId, courseId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !courseId) return;
    setSubmitting(true);
    try {
      await onSubmit({
        studentId: Number(studentId),
        courseId: Number(courseId),
        enrollmentDate,
        status,
        grade: null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
    >
      <h2 className="text-base font-semibold text-slate-900">
        Enroll Student in Course
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Student *
          </label>
          <select
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none bg-white"
          >
            <option value="" disabled>
              Select student
            </option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.firstName} {s.lastName} ({s.studentNumber})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Course *
          </label>
          <select
            required
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none bg-white"
          >
            <option value="" disabled>
              Select course
            </option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} — {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Enrollment Date
          </label>
          <input
            type="date"
            value={enrollmentDate}
            onChange={(e) => setEnrollmentDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none bg-white"
          >
            <option value="ENROLLED">ENROLLED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>
      <button
        type="submit"
        disabled={submitting || students.length === 0 || courses.length === 0}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {submitting ? "Enrolling..." : "Enroll Student"}
      </button>
    </form>
  );
}
