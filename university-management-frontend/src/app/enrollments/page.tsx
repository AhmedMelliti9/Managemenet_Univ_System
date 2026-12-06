"use client";

import { useEffect, useState } from "react";
import EnrollmentForm from "@/components/EnrollmentForm";
import {
  createEnrollment,
  deleteEnrollment,
  getCourses,
  getEnrollments,
  getStudents,
  updateEnrollment,
} from "@/services/api";
import { Course } from "@/types/course";
import { Enrollment, EnrollmentRequest } from "@/types/enrollment";
import { Student } from "@/types/student";

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editStatus, setEditStatus] = useState("ENROLLED");
  const [editGrade, setEditGrade] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [enrData, stuData, courseData] = await Promise.all([
        getEnrollments(),
        getStudents(),
        getCourses(),
      ]);
      setEnrollments(enrData);
      setStudents(stuData);
      setCourses(courseData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load enrollments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (data: EnrollmentRequest) => {
    try {
      setError(null);
      await createEnrollment(data);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to enroll student");
    }
  };

  const startEdit = (enr: Enrollment) => {
    setEditingId(enr.id);
    setEditStatus(enr.status);
    setEditGrade(enr.grade ?? "");
  };

  const handleSaveEdit = async (id: number) => {
    try {
      setError(null);
      await updateEnrollment(id, {
        status: editStatus,
        grade: editGrade.trim() ? editGrade.trim() : null,
      });
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update enrollment");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setError(null);
      await deleteEnrollment(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete enrollment");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Enrollments</h2>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <EnrollmentForm students={students} courses={courses} onSubmit={handleCreate} />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-4 text-sm text-slate-500">Loading enrollments...</p>
        ) : enrollments.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No enrollments found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {enrollments.map((enr) => {
                const isEditing = editingId === enr.id;
                return (
                  <tr key={enr.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {enr.studentName}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {enr.courseCode} — {enr.courseName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{enr.enrollmentDate}</td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                        >
                          <option value="ENROLLED">ENROLLED</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      ) : (
                        <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {enr.status}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editGrade}
                          onChange={(e) => setEditGrade(e.target.value)}
                          placeholder="e.g. A"
                          className="w-20 rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                      ) : (
                        enr.grade || "—"
                      )}
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSaveEdit(enr.id)}
                            className="text-emerald-600 hover:underline font-medium"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-slate-500 hover:underline font-medium"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(enr)}
                            className="text-amber-600 hover:underline font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(enr.id)}
                            className="text-red-600 hover:underline font-medium"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
