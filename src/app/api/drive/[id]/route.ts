import { NextRequest, NextResponse } from "next/server";
import { getDocumentaryUrl } from "@/config/gdrive";

/** Keep old video URLs working. Cloudflare serves the bytes directly. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const source = getDocumentaryUrl(id);
  if (!source) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }
  return NextResponse.redirect(new URL(source, request.url), 308);
}
