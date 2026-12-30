import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { leadSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (
    origin &&
    origin !== request.nextUrl.origin &&
    origin !== process.env.NEXT_PUBLIC_SITE_URL
  )
    return new NextResponse(null, { status: 403 });
  const raw = await request.text();
  if (raw.length > 16000) return new NextResponse(null, { status: 413 });
  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(input);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Please check your email, name and message." },
      { status: 400 },
    );
  try {
    // Cloudflare supplies this header in production. Email is the local fallback.
    const subject = createHash("sha256")
      .update(request.headers.get("cf-connecting-ip") ?? parsed.data.email)
      .digest("hex");
    const { error } = await createAdminSupabaseClient().rpc("submit_lead", {
      p_data: parsed.data,
      p_subject: subject,
    });
    if (error?.code === "P0429")
      return NextResponse.json(
        { error: "Too many submissions. Please try again in an hour." },
        { status: 429, headers: { "Retry-After": "3600" } },
      );
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    console.error("Lead submission could not be saved");
    return NextResponse.json(
      {
        error:
          "We could not save your request. Please try again, or contact us by phone or email.",
      },
      { status: 503 },
    );
  }
}
