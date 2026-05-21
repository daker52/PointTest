import type { APIRequestContext, Page } from "playwright";
import { v4 as uuid } from "uuid";

import type { Finding } from "@/lib/scanner/types";
import { normalizeUrl } from "@/lib/scanner/url-utils";

export async function checkLinksOnPage(
  page: Page,
  request: APIRequestContext,
  pageUrl: string,
): Promise<Finding[]> {
  const findings: Finding[] = [];
  const anchors = await page.locator("a[href]").all();

  for (const anchor of anchors.slice(0, 80)) {
    const href = await anchor.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      continue;
    }

    const target = normalizeUrl(href, pageUrl);
    if (!target) continue;

    const label =
      (await anchor.innerText().catch(() => ""))?.trim().slice(0, 120) ||
      href.slice(0, 120);

    try {
      const response = await request.fetch(target, {
        method: "GET",
        maxRedirects: 5,
        timeout: 12_000,
      });
      const status = response.status();
      const finalUrl = response.url();
      let statusKind: Finding["status"] = "ok";
      let message: string | undefined;

      if (status >= 400) {
        statusKind = "broken";
        message = `HTTP ${status}`;
      } else if (finalUrl !== target) {
        statusKind = "redirect";
        message = `Redirects to ${finalUrl}`;
      }

      findings.push({
        id: uuid(),
        type: "link",
        status: statusKind,
        pageUrl,
        label,
        targetUrl: target,
        finalUrl,
        statusCode: status,
        message,
      });
    } catch (err) {
      findings.push({
        id: uuid(),
        type: "link",
        status: "error",
        pageUrl,
        label,
        targetUrl: target,
        message: err instanceof Error ? err.message : "Request failed",
      });
    }
  }

  return findings;
}
