"use client";

import { useEffect, useState } from "react";
import { Course, CourseRequest } from "@/types/course";
import { Professor } from "@/types/professor";

interface CourseFormProps {
  professors: Professor[];
  initialData?: Course | null;
  onSubmit: (data: CourseRequest) => Promise<void>;
  onCancel?: () => void;
}

export default function CourseForm({
  professors,
  initialData,
  onSubmit,
  onCancel,
}: CourseFormProps) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [credits, setCredits] = useState("3");
  const [professorId, setProfessorId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setName(initialData?.name ?? "");
    setCode(initialData?.code ?? "");
    setDescription(initialData?.description ?? "");
    setCredits(initialData?.credits ? String(initialData.credits) : "3");
    setProfessorId(
      initialData?.professorId
        ? String(initialData.professorId)
        : professors[0]
          ? String(professors[0].id)
          : ""
    );
  }, [initialData, professors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!professorId) return;
    setSubmitting(true);
    try {
      await onSubmit({
        name,
        code,
        description,
        credits: Number(credits),
        professorId: Number(professorId),
      });
      if (!initialData) {
        setName("");
        setCode("");
        setDescription("");
        setCredits("3");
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
        {initialData ? "Edit Course" : "Add Course"}
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Course Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Database Systems"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Code *
          </label>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="CS301"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Credits *
          </label>
          <input
            type="number"
            min={1}
            required
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Professor *
          </label>
          <select
            required
            value={professorId}
            onChange={(e) => setProfessorId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none bg-white"
          >
            <option value="" disabled>
              Select professor
            </option>
            {professors.map((p) => (
              <option key={p.id} value={p.id}>
                {p.firstName} {p.lastName}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting || professors.length === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : initialData ? "Update Course" : "Create Course"}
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
