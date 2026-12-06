"use client";

import { useEffect, useState } from "react";
import { Department } from "@/types/department";
import { Student, StudentRequest } from "@/types/student";

interface StudentFormProps {
  departments: Department[];
  initialData?: Student | null;
  onSubmit: (data: StudentRequest) => Promise<void>;
  onCancel?: () => void;
}

export default function StudentForm({
  departments,
  initialData,
  onSubmit,
  onCancel,
}: StudentFormProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFirstName(initialData?.firstName ?? "");
    setLastName(initialData?.lastName ?? "");
    setEmail(initialData?.email ?? "");
    setStudentNumber(initialData?.studentNumber ?? "");
    setDepartmentId(
      initialData?.departmentId
        ? String(initialData.departmentId)
        : departments[0]
          ? String(departments[0].id)
          : ""
    );
  }, [initialData, departments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!departmentId) return;
    setSubmitting(true);
    try {
      await onSubmit({
        firstName,
        lastName,
        email,
        studentNumber,
        departmentId: Number(departmentId),
      });
      if (!initialData) {
        setFirstName("");
        setLastName("");
        setEmail("");
        setStudentNumber("");
      }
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
        {initialData ? "Edit Student" : "Add Student"}
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            First Name *
          </label>
          <input
            type="text"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Last Name *
          </label>
          <input
            type="text"
            required
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Student Number *
          </label>
          <input
            type="text"
            required
            value={studentNumber}
            onChange={(e) => setStudentNumber(e.target.value)}
            placeholder="STU001"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Department *
          </label>
          <select
            required
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none bg-white"
          >
            <option value="" disabled>
              Select department
            </option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting || departments.length === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : initialData ? "Update Student" : "Create Student"}
        </button>
        {initialData && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
