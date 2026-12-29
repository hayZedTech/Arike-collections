export default function StoreLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      <div className="h-64 sm:h-80 rounded-3xl bg-[#F4F8FF] dark:bg-[#0B172E]" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="aspect-[4/5] rounded-3xl bg-[#F4F8FF] dark:bg-[#0B172E]"
          />
        ))}
      </div>
    </div>
  );
}
