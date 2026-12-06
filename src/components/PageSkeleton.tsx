export function PageSkeleton({ title = "Loading workspace..." }: { title?: string }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="h-4 w-32 rounded bg-slate-200 animate-pulse mb-3" />
        <p className="text-sm text-slate-500">{title}</p>
      </div>
    </div>
  );
}
