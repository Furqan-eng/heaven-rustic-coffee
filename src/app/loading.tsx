export default function RootLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-6xl animate-pulse space-y-8">
        <div className="h-56 w-full rounded-3xl bg-[var(--bg-card)] opacity-60 sm:h-72" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)]"
            >
              <div className="aspect-[4/3] w-full bg-[var(--bg-subtle)]" />
              <div className="space-y-2.5 p-3 sm:p-4">
                <div className="h-4 w-3/4 rounded bg-[var(--bg-subtle)]" />
                <div className="h-3 w-full rounded bg-[var(--bg-subtle)]" />
                <div className="h-5 w-1/2 rounded bg-[var(--bg-subtle)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
