export default function MenuLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <div className="h-36 bg-gradient-to-r from-[#252B17] via-[#2E331D] to-[#3C4226]" />
      <div className="mx-auto max-w-6xl animate-pulse space-y-6 px-4 py-8 sm:px-6">
        <div className="h-11 w-full rounded-full bg-[var(--bg-card)]" />
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-[var(--bg-card)]" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)]"
            >
              <div className="aspect-[4/3] w-full bg-[var(--bg-subtle)]" />
              <div className="space-y-2.5 p-3 sm:p-4">
                <div className="h-4 w-3/4 rounded bg-[var(--bg-subtle)]" />
                <div className="h-3 w-5/6 rounded bg-[var(--bg-subtle)]" />
                <div className="h-5 w-1/2 rounded bg-[var(--bg-subtle)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
