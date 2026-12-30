import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { settlePayment } from "@/lib/payments";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret)
    return NextResponse.json({ error: "Webhook unavailable" }, { status: 503 });
  const raw = await request.text();
  if (raw.length > 65536) return new NextResponse(null, { status: 413 });
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  if (
    !/^[a-f0-9]{64}$/.test(signature) ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  )
    return new NextResponse(null, { status: 401 });
  try {
    const event = z
      .object({
        event: z.string(),
        payload: z.object({
          payment: z.object({ entity: z.unknown() }).optional(),
        }),
      })
      .parse(JSON.parse(raw));
    if (["payment.captured", "order.paid"].includes(event.event)) {
      if (
        !(await settlePayment(
          createAdminSupabaseClient(),
          event.payload.payment?.entity,
        ))
      )
        throw new Error("Payment not captured");
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("Payment webhook could not be persisted");
    return NextResponse.json({ error: "Please retry" }, { status: 503 });
  }
}
