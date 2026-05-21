export type FindingStatus = "ok" | "broken" | "redirect" | "skipped" | "error";

export type FindingType = "link" | "button";

export type ScanStatus = "pending" | "running" | "done" | "failed";

export type Finding = {
  id: string;
  type: FindingType;
  status: FindingStatus;
  pageUrl: string;
  label: string;
  targetUrl?: string;
  finalUrl?: string;
  statusCode?: number;
  message?: string;
};

export type ScanSummary = {
  ok: number;
  broken: number;
  redirect: number;
  skipped: number;
  error: number;
  pagesScanned: number;
};

export type ScanProgress = {
  current: number;
  total: number;
  message: string;
};

export type ScanRecord = {
  id: string;
  url: string;
  status: ScanStatus;
  progress: ScanProgress;
  summary: ScanSummary;
  findings: Finding[];
  startedAt: string;
  finishedAt?: string;
  error?: string;
};

export const DEFAULT_SCAN_LIMITS = {
  maxPages: 30,
  maxDepth: 3,
  pageTimeoutMs: 15_000,
  maxRuntimeMs: 5 * 60_000,
  maxButtonsPerPage: 15,
} as const;
