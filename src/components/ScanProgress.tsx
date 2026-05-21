import type { ScanProgress as Progress, ScanStatus } from "@/lib/scanner/types";

type ScanProgressProps = {
  status: ScanStatus;
  progress: Progress;
  error?: string;
};

export function ScanProgress({ status, progress, error }: ScanProgressProps) {
  const pct =
    progress.total > 0
      ? Math.min(100, Math.round((progress.current / progress.total) * 100))
      : 0;

  return (
    <div className="w-full max-w-2xl rounded-xl border border-zinc-800 bg-zinc-900/60 p-6">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-medium capitalize text-zinc-300">{status}</span>
        <span className="text-zinc-500">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full bg-sky-500 transition-all duration-500"
          style={{ width: `${status === "done" ? 100 : pct}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-zinc-400">{progress.message}</p>
      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}
