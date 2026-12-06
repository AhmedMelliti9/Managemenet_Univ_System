"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getCourses,
  getDepartments,
  getProfessors,
  getStudents,
} from "@/services/api";

interface Stats {
  students: number;
  professors: number;
  courses: number;
  departments: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    students: 0,
    professors: 0,
    courses: 0,
    departments: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        setError(null);
        const [students, professors, courses, departments] = await Promise.all([
          getStudents(),
          getProfessors(),
          getCourses(),
          getDepartments(),
        ]);
        setStats({
          students: students.length,
          professors: professors.length,
          courses: courses.length,
          departments: departments.length,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard statistics");
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const cards = [
    { label: "Total Students", value: stats.students, href: "/students", color: "border-l-indigo-600" },
    { label: "Total Professors", value: stats.professors, href: "/professors", color: "border-l-emerald-600" },
    { label: "Total Courses", value: stats.courses, href: "/courses", color: "border-l-amber-600" },
    { label: "Total Departments", value: stats.departments, href: "/departments", color: "border-l-sky-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-600">
          Overview of university records stored in PostgreSQL.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading statistics...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Link
              key={card.label}
              href={card.href}
              className={`rounded-xl border border-slate-200 border-l-4 ${card.color} bg-white p-5 shadow-sm hover:shadow-md transition-shadow`}
            >
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
