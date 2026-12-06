"use client";

import { useEffect, useState } from "react";
import DepartmentForm from "@/components/DepartmentForm";
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  getProfessors,
  getStudents,
  updateDepartment,
} from "@/services/api";
import { Department, DepartmentRequest } from "@/types/department";
import { Professor } from "@/types/professor";
import { Student } from "@/types/student";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [editing, setEditing] = useState<Department | null>(null);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [deptData, studentData, profData] = await Promise.all([
        getDepartments(),
        getStudents(),
        getProfessors(),
      ]);
      setDepartments(deptData);
      setStudents(studentData);
      setProfessors(profData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (data: DepartmentRequest) => {
    try {
      setError(null);
      if (editing) {
        await updateDepartment(editing.id, data);
        setEditing(null);
      } else {
        await createDepartment(data);
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setError(null);
      await deleteDepartment(id);
      if (selectedDept?.id === id) setSelectedDept(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete department");
    }
  };

  const deptStudents = selectedDept
    ? students.filter((s) => s.departmentId === selectedDept.id)
    : [];
  const deptProfessors = selectedDept
    ? professors.filter((p) => p.departmentId === selectedDept.id)
    : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Departments</h2>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <DepartmentForm
        initialData={editing}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-4 text-sm text-slate-500">Loading departments...</p>
        ) : departments.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No departments found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {departments.map((dept) => (
                <tr key={dept.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{dept.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{dept.name}</td>
                  <td className="px-4 py-3 text-slate-600">{dept.description || "—"}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => setSelectedDept(dept)}
                      className="text-indigo-600 hover:underline font-medium"
                    >
                      Members
                    </button>
                    <button
                      onClick={() => setEditing(dept)}
                      className="text-amber-600 hover:underline font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(dept.id)}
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

      {selectedDept && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              {selectedDept.name} — Members
            </h3>
            <button
              onClick={() => setSelectedDept(null)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-2">
                Students ({deptStudents.length})
              </h4>
              {deptStudents.length === 0 ? (
                <p className="text-sm text-slate-500">No students in this department.</p>
              ) : (
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {deptStudents.map((s) => (
                    <li key={s.id}>
                      {s.firstName} {s.lastName} ({s.studentNumber})
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-2">
                Professors ({deptProfessors.length})
              </h4>
              {deptProfessors.length === 0 ? (
                <p className="text-sm text-slate-500">No professors in this department.</p>
              ) : (
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {deptProfessors.map((p) => (
                    <li key={p.id}>
                      {p.firstName} {p.lastName} — {p.specialization}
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
