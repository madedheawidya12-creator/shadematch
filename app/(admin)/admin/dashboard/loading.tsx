// Skeleton loading dashboard admin: struktur meniru halaman asli agar
// transisi terasa halus. Animasi hanya opacity (animate-pulse) dan otomatis
// berhenti pada prefers-reduced-motion lewat aturan global.
function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-2xl bg-ink/10 ${className ?? ""}`}
    />
  );
}

export default function AdminDashboardLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Memuat dashboard admin"
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="max-w-2xl space-y-3">
        <SkeletonBlock className="h-6 w-36 rounded-full" />
        <SkeletonBlock className="h-9 w-72 max-w-full" />
        <SkeletonBlock className="h-4 w-full max-w-lg" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex flex-col gap-4 rounded-[2rem] border border-ink/10 bg-white/70 p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <SkeletonBlock className="h-3 w-20 rounded-full" />
              <SkeletonBlock className="h-9 w-9 rounded-full" />
            </div>
            <SkeletonBlock className="h-9 w-24 rounded-xl" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="min-w-0 rounded-[2rem] border border-ink/10 bg-white/70 p-5 sm:p-6"
          >
            <SkeletonBlock className="h-5 w-56 max-w-full" />
            <SkeletonBlock className="mt-2 h-3 w-40 max-w-full" />
            <SkeletonBlock className="mt-5 h-60 w-full rounded-2xl" />
          </div>
        ))}
        <div className="min-w-0 rounded-[2rem] border border-ink/10 bg-white/70 p-5 sm:p-6 lg:col-span-2">
          <SkeletonBlock className="h-5 w-64 max-w-full" />
          <SkeletonBlock className="mt-2 h-3 w-52 max-w-full" />
          <SkeletonBlock className="mt-5 h-60 w-full rounded-2xl" />
        </div>
      </div>
    </main>
  );
}
