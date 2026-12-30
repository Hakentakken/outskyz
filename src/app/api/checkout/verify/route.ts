import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/supabase/api-auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { paymentResponseSchema } from "@/lib/validation";
import { paymentSchema, razorpayRequest, settlePayment } from "@/lib/payments";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const user = await authenticateRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Please sign in to verify payment." },
      { status: 401 },
    );
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret)
    return NextResponse.json(
      { error: "Payment verification is unavailable." },
      { status: 503 },
    );
  const parsed = paymentResponseSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid payment response." },
      { status: 400 },
    );
  const body = parsed.data;
  try {
    const supabase = createAdminSupabaseClient();
    const { data: order, error } = await supabase
      .from("orders")
      .select("id, razorpay_order_id")
      .eq("id", body.orderId)
      .eq("user_id", user.id)
      .single();
    if (error || !order || order.razorpay_order_id !== body.razorpay_order_id)
      return NextResponse.json(
        { error: "Order validation failed." },
        { status: 400 },
      );
    const expected = createHmac("sha256", secret)
      .update(`${order.razorpay_order_id}|${body.razorpay_payment_id}`)
      .digest("hex");
    if (
      !timingSafeEqual(
        Buffer.from(expected),
        Buffer.from(body.razorpay_signature),
      )
    )
      return NextResponse.json(
        { error: "Payment verification failed." },
        { status: 400 },
      );
    const payment = paymentSchema.parse(
      await razorpayRequest(`payments/${body.razorpay_payment_id}`),
    );
    if (
      payment.order_id !== order.razorpay_order_id ||
      payment.id !== body.razorpay_payment_id
    )
      return NextResponse.json(
        { error: "Payment does not match this order." },
        { status: 400 },
      );
    const captured = await settlePayment(supabase, payment);
    return NextResponse.json({ ok: true, pending: !captured });
  } catch {
    console.error("Payment confirmation failed");
    return NextResponse.json(
      {
        error:
          "We could not confirm your payment yet. Check your orders before paying again.",
      },
      { status: 503 },
    );
  }
}
