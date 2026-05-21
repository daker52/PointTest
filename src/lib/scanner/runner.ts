import { chromium } from "playwright";
import { v4 as uuid } from "uuid";

import { checkButtonsOnPage } from "@/lib/scanner/buttons";
import { discoverPages } from "@/lib/scanner/crawl";
import { checkLinksOnPage } from "@/lib/scanner/links";
import { emptySummary, loadScan, saveScan } from "@/lib/scanner/storage";
import {
  DEFAULT_SCAN_LIMITS,
  type Finding,
  type ScanRecord,
  type ScanSummary,
} from "@/lib/scanner/types";
import { parseStartUrl } from "@/lib/scanner/url-utils";

const running = new Set<string>();

function summarize(findings: Finding[]): ScanSummary {
  const summary = { ...emptySummary(), pagesScanned: 0 };
  for (const f of findings) {
    summary[f.status] += 1;
  }
  return summary;
}

function updatePagesScanned(summary: ScanSummary, count: number) {
  summary.pagesScanned = count;
}

export async function runScan(scanId: string): Promise<void> {
  if (running.has(scanId)) return;
  running.add(scanId);

  const record = await loadScan(scanId);
  if (!record) {
    running.delete(scanId);
    return;
  }

  const started = Date.now();
  const allFindings: Finding[] = [];

  try {
    const start = parseStartUrl(record.url);
    const startUrl = start.toString();
    const origin = start.origin;

    record.status = "running";
    record.progress = { current: 0, total: DEFAULT_SCAN_LIMITS.maxPages, message: "Starting browser…" };
    await saveScan(record);

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      userAgent: "PointTest/1.0 (link and button checker)",
    });

    const pages = await discoverPages(
      startUrl,
      origin,
      DEFAULT_SCAN_LIMITS.maxPages,
      DEFAULT_SCAN_LIMITS.maxDepth,
      DEFAULT_SCAN_LIMITS.pageTimeoutMs,
      () => context.newPage(),
      async (message, current, total) => {
        record.progress = { current, total, message };
        await saveScan(record);
        if (Date.now() - started > DEFAULT_SCAN_LIMITS.maxRuntimeMs) {
          throw new Error("Scan time limit exceeded");
        }
      },
    );

    updatePagesScanned(record.summary, pages.length);

    for (let i = 0; i < pages.length; i++) {
      const pageUrl = pages[i];
      record.progress = {
        current: i + 1,
        total: pages.length,
        message: `Testing ${pageUrl}`,
      };
      await saveScan(record);

      if (Date.now() - started > DEFAULT_SCAN_LIMITS.maxRuntimeMs) {
        throw new Error("Scan time limit exceeded");
      }

      const page = await context.newPage();
      try {
        await page.goto(pageUrl, {
          waitUntil: "domcontentloaded",
          timeout: DEFAULT_SCAN_LIMITS.pageTimeoutMs,
        });

        const linkFindings = await checkLinksOnPage(
          page,
          context.request,
          pageUrl,
        );
        const buttonFindings = await checkButtonsOnPage(
          page,
          pageUrl,
          DEFAULT_SCAN_LIMITS.maxButtonsPerPage,
        );
        allFindings.push(...linkFindings, ...buttonFindings);
      } catch (err) {
        allFindings.push({
          id: uuid(),
          type: "link",
          status: "error",
          pageUrl,
          label: pageUrl,
          message: err instanceof Error ? err.message : "Page test failed",
        });
      } finally {
        await page.close();
      }

      record.findings = allFindings;
      record.summary = summarize(allFindings);
      updatePagesScanned(record.summary, pages.length);
      await saveScan(record);
    }

    await context.close();
    await browser.close();

    record.status = "done";
    record.progress.message = "Scan complete";
    record.finishedAt = new Date().toISOString();
  } catch (err) {
    record.status = "failed";
    record.error = err instanceof Error ? err.message : "Scan failed";
    record.finishedAt = new Date().toISOString();
  } finally {
    record.findings = allFindings;
    record.summary = summarize(allFindings);
    await saveScan(record);
    running.delete(scanId);
  }
}

export function createPendingScan(url: string): ScanRecord {
  return {
    id: uuid(),
    url,
    status: "pending",
    progress: { current: 0, total: DEFAULT_SCAN_LIMITS.maxPages, message: "Queued" },
    summary: emptySummary(),
    findings: [],
    startedAt: new Date().toISOString(),
  };
}
