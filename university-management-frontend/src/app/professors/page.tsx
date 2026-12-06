"use client";

import { useEffect, useState } from "react";
import ProfessorForm from "@/components/ProfessorForm";
import {
  createProfessor,
  deleteProfessor,
  getCourses,
  getDepartments,
  getProfessors,
  updateProfessor,
} from "@/services/api";
import { Course } from "@/types/course";
import { Department } from "@/types/department";
import { Professor, ProfessorRequest } from "@/types/professor";

export default function ProfessorsPage() {
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [editing, setEditing] = useState<Professor | null>(null);
  const [selectedProf, setSelectedProf] = useState<Professor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [profData, deptData, courseData] = await Promise.all([
        getProfessors(),
        getDepartments(),
        getCourses(),
      ]);
      setProfessors(profData);
      setDepartments(deptData);
      setCourses(courseData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load professors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (data: ProfessorRequest) => {
    try {
      setError(null);
      if (editing) {
        await updateProfessor(editing.id, data);
        setEditing(null);
      } else {
        await createProfessor(data);
      }
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setError(null);
      await deleteProfessor(id);
      if (selectedProf?.id === id) setSelectedProf(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete professor");
    }
  };

  const taughtCourses = selectedProf
    ? courses.filter((c) => c.professorId === selectedProf.id)
    : [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Professors</h2>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <ProfessorForm
        departments={departments}
        initialData={editing}
        onSubmit={handleSubmit}
        onCancel={() => setEditing(null)}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-4 text-sm text-slate-500">Loading professors...</p>
        ) : professors.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No professors found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {professors.map((prof) => (
                <tr key={prof.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {prof.firstName} {prof.lastName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{prof.email}</td>
                  <td className="px-4 py-3 text-slate-600">{prof.specialization}</td>
                  <td className="px-4 py-3 text-slate-600">{prof.departmentName || "—"}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button
                      onClick={() => setSelectedProf(prof)}
                      className="text-indigo-600 hover:underline font-medium"
                    >
                      Courses
                    </button>
                    <button
                      onClick={() => setEditing(prof)}
                      className="text-amber-600 hover:underline font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(prof.id)}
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

      {selectedProf && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Courses Taught by {selectedProf.firstName} {selectedProf.lastName}
            </h3>
            <button
              onClick={() => setSelectedProf(null)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Close
            </button>
          </div>
          {taughtCourses.length === 0 ? (
            <p className="text-sm text-slate-500">No courses assigned to this professor.</p>
          ) : (
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              {taughtCourses.map((c) => (
                <li key={c.id}>
                  <strong>{c.code}</strong> — {c.name} ({c.credits} credits)
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
