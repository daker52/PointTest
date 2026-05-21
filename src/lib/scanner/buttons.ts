import type { Page } from "playwright";
import { v4 as uuid } from "uuid";

import type { Finding } from "@/lib/scanner/types";

const DENYLIST =
  /\b(delete|remove|logout|log\s*out|sign\s*out|pay|purchase|checkout|submit\s*order|confirm\s*payment|unsubscribe)\b/i;

export async function checkButtonsOnPage(
  page: Page,
  pageUrl: string,
  maxButtons: number,
): Promise<Finding[]> {
  const findings: Finding[] = [];
  const hasPasswordField =
    (await page.locator('input[type="password"]').count()) > 0;

  const buttons = await page
    .locator('button, [role="button"], input[type="submit"], input[type="button"]')
    .all();

  let tested = 0;

  for (const button of buttons) {
    if (tested >= maxButtons) break;

    const label =
      (await button.innerText().catch(() => ""))?.trim() ||
      (await button.getAttribute("value")) ||
      (await button.getAttribute("aria-label")) ||
      "button";

    const shortLabel = label.slice(0, 120);

    if (DENYLIST.test(shortLabel)) {
      findings.push({
        id: uuid(),
        type: "button",
        status: "skipped",
        pageUrl,
        label: shortLabel,
        message: "Skipped — potentially destructive action",
      });
      continue;
    }

    if (hasPasswordField) {
      findings.push({
        id: uuid(),
        type: "button",
        status: "skipped",
        pageUrl,
        label: shortLabel,
        message: "Skipped — form contains password field",
      });
      continue;
    }

    const visible = await button.isVisible().catch(() => false);
    if (!visible) continue;

    tested += 1;
    const beforeUrl = page.url();

    try {
      await button.click({ timeout: 5000 });
      await page.waitForTimeout(800);
      const afterUrl = page.url();

      if (afterUrl !== beforeUrl) {
        findings.push({
          id: uuid(),
          type: "button",
          status: "redirect",
          pageUrl,
          label: shortLabel,
          targetUrl: beforeUrl,
          finalUrl: afterUrl,
          message: "Navigation after click",
        });
        await page.goto(pageUrl, {
          waitUntil: "domcontentloaded",
          timeout: 15_000,
        });
      } else {
        findings.push({
          id: uuid(),
          type: "button",
          status: "ok",
          pageUrl,
          label: shortLabel,
          message: "Click completed without navigation",
        });
      }
    } catch (err) {
      findings.push({
        id: uuid(),
        type: "button",
        status: "error",
        pageUrl,
        label: shortLabel,
        message: err instanceof Error ? err.message : "Click failed",
      });
    }
  }

  return findings;
}
