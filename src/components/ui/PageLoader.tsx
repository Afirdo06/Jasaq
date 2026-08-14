export default function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-[3px] border-stone-warm border-t-brand rounded-full animate-spin" />
        <span className="text-xs font-bold text-ink-3 uppercase tracking-widest">Memuat...</span>
      </div>
    </div>
  );
}
