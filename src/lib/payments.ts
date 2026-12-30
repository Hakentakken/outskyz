import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

export const paymentSchema = z.object({
  id: z.string(),
  order_id: z.string(),
  status: z.string(),
  amount: z.number().int().positive(),
  currency: z.enum(["INR", "USD"]),
});
export async function razorpayRequest(path: string, init?: RequestInit) {
  const key = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key || !secret) throw new Error("Payment credentials are missing");
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw new Error(`Payment provider returned ${response.status}`);
  return response.json() as Promise<unknown>;
}
export async function settlePayment(client: SupabaseClient, input: unknown) {
  const payment = paymentSchema.parse(input);
  if (payment.status !== "captured") return false;
  const { error } = await client.rpc("settle_checkout", {
    p_provider_order_id: payment.order_id,
    p_payment_id: payment.id,
    p_amount: payment.amount,
    p_currency: payment.currency,
  });
  if (error) throw new Error("Could not persist payment confirmation");
  return true;
}

/** Recover a provider order after a lost create response; never create twice. */
export async function findProviderOrder(
  receipt: string,
  amount: number,
  currency: string,
) {
  const response = z
    .object({
      items: z.array(
        z.object({
          id: z.string(),
          receipt: z.string().nullable(),
          amount: z.number(),
          currency: z.string(),
        }),
      ),
    })
    .parse(
      await razorpayRequest(
        `orders?receipt=${encodeURIComponent(receipt)}&count=100`,
      ),
    );
  const matches = response.items.filter(
    (o) =>
      o.receipt === receipt && o.amount === amount && o.currency === currency,
  );
  if (matches.length > 1)
    throw new Error("Duplicate provider receipts require reconciliation");
  return matches[0]?.id ?? null;
}
