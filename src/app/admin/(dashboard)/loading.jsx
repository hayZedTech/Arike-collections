export default function AdminDashboardLoading() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-blue-100/70 dark:bg-slate-800" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 rounded-2xl bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-800"
          />
        ))}
      </div>
      <div className="h-72 rounded-2xl bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-800" />
    </div>
  );
}
