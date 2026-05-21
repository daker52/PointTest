import { NextResponse } from "next/server";

import { loadScan } from "@/lib/scanner/storage";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const record = await loadScan(id);

  if (!record) {
    return NextResponse.json({ error: "Scan not found" }, { status: 404 });
  }

  return NextResponse.json(record);
}
