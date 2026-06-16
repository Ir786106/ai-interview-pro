export function TimerRing({ seconds, total }: { seconds: number; total: number }) {
  const pct = (seconds / total) * 100;
  const urgent = seconds <= 10;

  return (
    <div className="flex items-center gap-2">
      <div
        className="relative h-10 w-10 rounded-full border-2 border-white/10"
        style={{
          background: `conic-gradient(${urgent ? "#ef4444" : "#4f46e5"} ${pct}%, transparent 0)`,
        }}
      >
        <div className="absolute inset-1 flex items-center justify-center rounded-full bg-bg-primary text-xs font-medium">
          {seconds}s
        </div>
      </div>
    </div>
  );
}
