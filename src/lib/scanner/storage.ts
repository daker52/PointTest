import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { ScanRecord } from "@/lib/scanner/types";

const DATA_DIR = path.join(process.cwd(), ".data", "scans");

export async function ensureDataDir(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
}

function scanPath(id: string): string {
  return path.join(DATA_DIR, `${id}.json`);
}

export async function saveScan(record: ScanRecord): Promise<void> {
  await ensureDataDir();
  await writeFile(scanPath(record.id), JSON.stringify(record, null, 2), "utf-8");
}

export async function loadScan(id: string): Promise<ScanRecord | null> {
  try {
    const raw = await readFile(scanPath(id), "utf-8");
    return JSON.parse(raw) as ScanRecord;
  } catch {
    return null;
  }
}

export function emptySummary() {
  return {
    ok: 0,
    broken: 0,
    redirect: 0,
    skipped: 0,
    error: 0,
    pagesScanned: 0,
  };
}
