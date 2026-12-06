export default function Navbar() {
  return (
    <header className="h-14 border-b border-slate-200 bg-white px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
          U
        </span>
        <h1 className="text-base font-semibold text-slate-900">
          University Management System
        </h1>
      </div>
      <span className="text-xs font-medium text-slate-500">
        Admin Dashboard
      </span>
    </header>
  );
}
