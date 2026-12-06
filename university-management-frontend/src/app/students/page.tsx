"use client";

import { useEffect, useState } from "react";
import StudentForm from "@/components/StudentForm";
import {
  createStudent,
  createStudentProfile,
  deleteStudent,
  getDepartments,
  getEnrollments,
  getStudentProfile,
  getStudents,
  updateStudent,
  updateStudentProfile,
} from "@/services/api";
import { Department } from "@/types/department";
import { Enrollment } from "@/types/enrollment";
import { Student, StudentProfile, StudentRequest } from "@/types/student";

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [editing, setEditing] = useState<Student | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [stuData, deptData, enrollData] = await Promise.all([
        getStudents(),
        getDepartments(),
        getEnrollments(),
      ]);
      setStudents(stuData);
      setDepartments(deptData);
      setEnrollments(enrollData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (data: StudentRequest) => {
    try {
      setError(null);
      if (editing) {
        await updateStudent(editing.id, data);
        setEditing(null);
      } else {
        await createStudent(data);
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setError(null);
      await deleteStudent(id);
      if (selectedStudent?.id === id) setSelectedStudent(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete student");
    }
  };

  const openDetails = async (student: Student) => {
    setSelectedStudent(student);
    setProfileLoading(true);
    setProfile(null);
    setPhoneNumber("");
    setAddress("");
    setDateOfBirth("");
    try {
      const p = await getStudentProfile(student.id);
      setProfile(p);
      setPhoneNumber(p.phoneNumber);
      setAddress(p.address);
      setDateOfBirth(p.dateOfBirth ?? "");
    } catch {
      // Student may not have a profile yet
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      setError(null);
      const body = { phoneNumber, address, dateOfBirth };
      const saved = profile
        ? await updateStudentProfile(selectedStudent.id, body)
        : await createStudentProfile(selectedStudent.id, body);
      setProfile(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile");
    }
  };

  const studentEnrollments = selectedStudent
    ? enrollments.filter((e) => e.studentId === selectedStudent.id)
    : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Students</h2>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <StudentForm
        departments={departments}
        initialData={editing}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-4 text-sm text-slate-500">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No students found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {students.map((stu) => (
                <tr key={stu.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{stu.studentNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {stu.firstName} {stu.lastName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{stu.email}</td>
                  <td className="px-4 py-3 text-slate-600">{stu.departmentName || "—"}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => openDetails(stu)}
                      className="text-indigo-600 hover:underline font-medium"
                    >
                      Profile & Courses
                    </button>
                    <button
                      onClick={() => setEditing(stu)}
                      className="text-amber-600 hover:underline font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(stu.id)}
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

      {selectedStudent && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              {selectedStudent.firstName} {selectedStudent.lastName} — Profile & Enrolled Courses
            </h3>
            <button
              onClick={() => setSelectedStudent(null)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-700">
                Student Profile {profile ? "(Existing)" : "(Not Created)"}
              </h4>
              {profileLoading ? (
                <p className="text-sm text-slate-500">Loading profile...</p>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                    {profile ? "Update Profile" : "Create Profile"}
                  </button>
                </>
              )}
            </form>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-2">
                Enrolled Courses ({studentEnrollments.length})
              </h4>
              {studentEnrollments.length === 0 ? (
                <p className="text-sm text-slate-500">Not enrolled in any courses.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {studentEnrollments.map((enr) => (
                    <li
                      key={enr.id}
                      className="rounded-lg border border-slate-200 px-3 py-2 flex justify-between"
                    >
                      <span>
                        <strong>{enr.courseCode}</strong> — {enr.courseName}
                      </span>
                      <span className="text-slate-600">
                        {enr.status} {enr.grade ? `(${enr.grade})` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
