"use client";

import { useMemo, useState } from "react";

import type { Finding, FindingStatus } from "@/lib/scanner/types";

const FILTERS: Array<FindingStatus | "all"> = [
  "all",
  "ok",
  "broken",
  "redirect",
  "skipped",
  "error",
];

type ResultsTableProps = {
  findings: Finding[];
};

export function ResultsTable({ findings }: ResultsTableProps) {
  const [filter, setFilter] = useState<FindingStatus | "all">("all");

  const filtered = useMemo(() => {
    if (filter === "all") return findings;
    return findings.filter((f) => f.status === filter);
  }, [findings, filter]);

  function exportJson() {
    const blob = new Blob([JSON.stringify(findings, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pointtest-results.json";
    a.click();
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
              filter === f
                ? "bg-sky-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            {f}
          </button>
        ))}
        <button
          type="button"
          onClick={exportJson}
          className="ml-auto rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:border-sky-500"
        >
          Export JSON
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-zinc-900 text-zinc-500">
            <tr>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Page</th>
              <th className="px-4 py-3">Element</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  No findings for this filter.
                </td>
              </tr>
            ) : (
              filtered.map((f) => (
                <tr key={f.id} className="border-t border-zinc-800/80">
                  <td className="px-4 py-3">
                    <StatusBadge status={f.status} />
                  </td>
                  <td className="px-4 py-3 capitalize text-zinc-400">{f.type}</td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-zinc-300" title={f.pageUrl}>
                    {f.pageUrl}
                  </td>
                  <td className="max-w-[160px] truncate px-4 py-3 text-zinc-300" title={f.label}>
                    {f.label}
                  </td>
                  <td className="max-w-[240px] truncate px-4 py-3 text-zinc-500" title={f.message ?? f.finalUrl ?? f.targetUrl}>
                    {f.statusCode ? `${f.statusCode} · ` : ""}
                    {f.message ?? f.finalUrl ?? f.targetUrl ?? "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: FindingStatus }) {
  const styles: Record<FindingStatus, string> = {
    ok: "bg-emerald-950 text-emerald-300",
    broken: "bg-red-950 text-red-300",
    redirect: "bg-amber-950 text-amber-300",
    skipped: "bg-zinc-800 text-zinc-400",
    error: "bg-orange-950 text-orange-300",
  };
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
