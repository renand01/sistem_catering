export function LoadingScreen({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 border-2 border-stone-300 border-t-stone-600 rounded-full animate-spin" />
      <p className="text-sm text-stone-600">{label}</p>
    </div>
  );
}
