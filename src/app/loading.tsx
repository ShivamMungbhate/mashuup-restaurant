export default function Loading() {
  return (
    <div role="status" className="min-h-screen flex flex-col items-center justify-center gap-4 bg-white">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
      <p className="text-sm font-semibold text-green-800">Loading...</p>
    </div>
  );
}