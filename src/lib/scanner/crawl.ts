import type { Page } from "playwright";

import { normalizeUrl, sameOrigin } from "@/lib/scanner/url-utils";

export async function collectSameOriginLinks(
  page: Page,
  pageUrl: string,
  origin: string,
): Promise<string[]> {
  const hrefs = await page.$$eval("a[href]", (els) =>
    els.map((a) => (a as HTMLAnchorElement).href),
  );

  const unique = new Set<string>();
  for (const href of hrefs) {
    const normalized = normalizeUrl(href, pageUrl);
    if (normalized && sameOrigin(normalized, origin)) {
      unique.add(normalized);
    }
  }
  return [...unique];
}

export async function discoverPages(
  startUrl: string,
  origin: string,
  maxPages: number,
  maxDepth: number,
  pageTimeoutMs: number,
  openPage: () => Promise<Page>,
  onProgress: (message: string, current: number, total: number) => void,
): Promise<string[]> {
  const visited = new Set<string>();
  const queue: { url: string; depth: number }[] = [
    { url: startUrl, depth: 0 },
  ];
  const pages: string[] = [];

  while (queue.length > 0 && pages.length < maxPages) {
    const { url, depth } = queue.shift()!;
    const normalized = normalizeUrl(url, startUrl);
    if (!normalized || visited.has(normalized) || depth > maxDepth) continue;
    visited.add(normalized);

    onProgress(`Crawling ${normalized}`, pages.length + 1, maxPages);

    const page = await openPage();
    try {
      await page.goto(normalized, {
        waitUntil: "domcontentloaded",
        timeout: pageTimeoutMs,
      });
      pages.push(normalized);

      if (depth < maxDepth) {
        const links = await collectSameOriginLinks(page, normalized, origin);
        for (const link of links) {
          if (!visited.has(link)) {
            queue.push({ url: link, depth: depth + 1 });
          }
        }
      }
    } catch {
      /* page load failed — skip expansion */
    } finally {
      await page.close();
    }
  }

  return pages;
}
