"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ResultsTable } from "@/components/ResultsTable";
import { ScanProgress } from "@/components/ScanProgress";
import type { ScanRecord } from "@/lib/scanner/types";

type ScanReportProps = {
  scanId: string;
};

export function ScanReport({ scanId }: ScanReportProps) {
  const [record, setRecord] = useState<ScanRecord | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function poll() {
      try {
        const res = await fetch(`/api/scan/${scanId}`);
        if (!res.ok) {
          setLoadError("Scan not found");
          return;
        }
        const data = (await res.json()) as ScanRecord;
        if (active) {
          setRecord(data);
          setLoadError(null);
        }
      } catch {
        if (active) setLoadError("Failed to load scan status");
      }
    }

    poll();
    const interval = setInterval(poll, 2000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [scanId]);

  if (loadError) {
    return (
      <p className="text-red-400">
        {loadError}.{" "}
        <Link href="/" className="text-sky-400 underline">
          Start a new scan
        </Link>
      </p>
    );
  }

  if (!record) {
    return <p className="text-zinc-500">Loading scan…</p>;
  }

  const done = record.status === "done" || record.status === "failed";

  return (
    <div className="flex w-full max-w-5xl flex-col gap-8">
      <div>
        <Link href="/" className="text-sm text-sky-400 hover:underline">
          ← New scan
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-white">Scan results</h1>
        <p className="mt-1 break-all text-sm text-zinc-500">{record.url}</p>
      </div>

      <ScanProgress
        status={record.status}
        progress={record.progress}
        error={record.error}
      />

      {record.summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {(
            [
              ["Pages", record.summary.pagesScanned],
              ["OK", record.summary.ok],
              ["Broken", record.summary.broken],
              ["Redirect", record.summary.redirect],
              ["Skipped", record.summary.skipped],
              ["Error", record.summary.error],
            ] as const
          ).map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-center"
            >
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-zinc-500">{label}</p>
            </div>
          ))}
        </div>
      )}

      {done && <ResultsTable findings={record.findings} />}
      {!done && (
        <p className="text-sm text-zinc-500">
          Findings will appear when the scan finishes…
        </p>
      )}
    </div>
  );
}
