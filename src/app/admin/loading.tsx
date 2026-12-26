export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#F4F2EC] p-6">
      <div className="mx-auto max-w-5xl animate-pulse space-y-6">
        <div className="h-9 w-56 rounded-xl bg-[#E6DFD1]" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-[#E6DFD1]" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-white border border-[#E6DFD1]" />
          ))}
        </div>
      </div>
    </div>
  );
}
