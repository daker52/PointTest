import { NextResponse } from "next/server";
import { z } from "zod";

import { createPendingScan, runScan } from "@/lib/scanner/runner";
import { saveScan } from "@/lib/scanner/storage";
import { parseStartUrl } from "@/lib/scanner/url-utils";

export const runtime = "nodejs";

const bodySchema = z.object({
  url: z.string().min(4).max(2048),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    const start = parseStartUrl(parsed.data.url);
    const record = createPendingScan(start.toString());
    await saveScan(record);

    void runScan(record.id);

    return NextResponse.json({ scanId: record.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to start scan" },
      { status: 400 },
    );
  }
}
