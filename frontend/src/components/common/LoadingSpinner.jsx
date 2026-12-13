export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3" role="status">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#2563EB] border-t-transparent" />
      <p className="text-sm text-[#64748B]">{label}</p>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 animate-pulse">
      <div className="h-4 w-20 rounded bg-slate-200 mb-3" />
      <div className="h-5 w-3/4 rounded bg-slate-200 mb-2" />
      <div className="h-4 w-1/2 rounded bg-slate-200 mb-4" />
      <div className="flex justify-between items-center pt-3 border-t border-slate-100">
        <div className="h-5 w-16 rounded bg-slate-200" />
        <div className="h-9 w-24 rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}
