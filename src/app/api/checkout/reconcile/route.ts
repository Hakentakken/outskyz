import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateRequest } from "@/lib/supabase/api-auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { razorpayRequest, paymentSchema, settlePayment } from "@/lib/payments";

export async function POST(request: NextRequest) {
  const user = await authenticateRequest(request);
  if (!user)
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = z
    .object({ orderId: z.uuid() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid order." }, { status: 400 });
  try {
    const client = createAdminSupabaseClient();
    const { data: order, error } = await client
      .from("orders")
      .select("status,razorpay_order_id")
      .eq("id", parsed.data.orderId)
      .eq("user_id", user.id)
      .single();
    if (error || !order)
      return NextResponse.json(
        { error: "Order unavailable." },
        { status: 404 },
      );
    if (["paid", "completed"].includes(order.status))
      return NextResponse.json({ paid: true });
    if (!order.razorpay_order_id) return NextResponse.json({ paid: false });
    const payments = z
      .object({ items: z.array(paymentSchema) })
      .parse(
        await razorpayRequest(
          `orders/${encodeURIComponent(order.razorpay_order_id)}/payments`,
        ),
      );
    const captured = payments.items.find(
      (p) => p.order_id === order.razorpay_order_id && p.status === "captured",
    );
    if (captured) await settlePayment(client, captured);
    return NextResponse.json({ paid: Boolean(captured) });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not check payment. Please retry or contact support before paying again.",
      },
      { status: 503 },
    );
  }
}
