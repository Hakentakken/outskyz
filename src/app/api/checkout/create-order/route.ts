import { siteConfig } from "@/config/site";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateRequest } from "@/lib/supabase/api-auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkoutSchema } from "@/lib/validation";
import { razorpayRequest, findProviderOrder } from "@/lib/payments";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const user = await authenticateRequest(request);
  if (!user)
    return NextResponse.json(
      { error: "Please sign in to checkout." },
      { status: 401 },
    );
  if (siteConfig.bookingMode === "whatsapp") {
    return NextResponse.json(
      {
        error: "Please enquire on WhatsApp to finalize your booking.",
        whatsappUrl: siteConfig.contact.whatsappUrl,
      },
      { status: 503 },
    );
  }
  const parsed = checkoutSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Invalid checkout request." },
      { status: 400 },
    );
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId || !process.env.RAZORPAY_KEY_SECRET)
    return NextResponse.json(
      {
        error:
          "Online payment is currently unavailable. Please contact us to book.",
      },
      { status: 503 },
    );
  try {
    const supabase = createAdminSupabaseClient();
    // SQL atomically snapshots the cart using current catalogue prices.
    const { data, error } = await supabase.rpc("begin_checkout", {
      p_user_id: user.id,
      p_key: parsed.data.idempotencyKey,
    });
    if (error)
      return NextResponse.json(
        {
          error:
            "Could not prepare checkout. Check item availability, quantities and currency, then try again.",
        },
        { status: 409 },
      );
    const order = z
      .object({
        id: z.string(),
        order_number: z.string(),
        status: z.string(),
        total_amount: z.coerce.number(),
        currency: z.string(),
        razorpay_order_id: z.string().nullable(),
      })
      .parse(data);
    if (order.status !== "pending")
      return NextResponse.json(
        { error: "This checkout has already finished. View your orders." },
        { status: 409 },
      );
    let providerId = order.razorpay_order_id;
    const amount = Math.round(order.total_amount * 100);
    if (!providerId) {
      // Claim once; ambiguous network failures must not create duplicate provider orders.
      const { data: claimed, error: claimError } = await supabase
        .from("orders")
        .update({ provider_creation_started_at: new Date().toISOString() })
        .eq("id", order.id)
        .is("provider_creation_started_at", null)
        .is("razorpay_order_id", null)
        .select("id");
      if (claimError) throw claimError;
      if (!claimed?.length) {
        providerId = await findProviderOrder(
          order.order_number,
          amount,
          order.currency,
        );
        if (!providerId)
          return NextResponse.json(
            {
              error:
                "This checkout is still being prepared. Retry shortly; contact support if it remains pending.",
            },
            { status: 409 },
          );
      } else {
        const provider = z.object({ id: z.string() }).parse(
          await razorpayRequest("orders", {
            method: "POST",
            body: JSON.stringify({
              amount,
              currency: order.currency,
              receipt: order.order_number,
              notes: { outskyz_order_id: order.id },
            }),
          }),
        );
        providerId = provider.id;
      }
      const { error: saveError } = await supabase
        .from("orders")
        .update({ razorpay_order_id: providerId })
        .eq("id", order.id);
      if (saveError) throw saveError;
    }
    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      razorpayOrderId: providerId,
      keyId,
      amount,
      currency: order.currency,
    });
  } catch {
    console.error("Checkout preparation failed");
    return NextResponse.json(
      {
        error:
          "Checkout could not be prepared. Please retry or contact support.",
      },
      { status: 503 },
    );
  }
}
