import test from "node:test";
import assert from "node:assert/strict";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  cartItemSchema,
  paymentResponseSchema,
  leadSchema,
} from "../src/lib/validation";
import { settlePayment, findProviderOrder } from "../src/lib/payments";

test("API validation rejects malformed types, signatures and bot submissions", () => {
  assert.equal(
    cartItemSchema.safeParse({ itemType: "other", itemSlug: "flight" }).success,
    false,
  );
  assert.equal(
    cartItemSchema.safeParse({ itemType: "package", itemSlug: "flight" })
      .success,
    true,
  );
  assert.equal(paymentResponseSchema.safeParse({ orderId: 1 }).success, false);
  assert.equal(
    leadSchema.safeParse({ kind: "newsletter", email: "bad" }).success,
    false,
  );
  assert.equal(
    leadSchema.safeParse({
      kind: "newsletter",
      email: "reader@example.test",
      website: "spam",
    }).success,
    false,
  );
  assert.equal(
    leadSchema.safeParse({
      kind: "enquiry",
      email: "reader@example.test",
      name: "",
      message: "",
    }).success,
    false,
  );
});
test("uncaptured payments cannot settle orders and failed writes propagate", async () => {
  let calls = 0;
  const client = {
    rpc: async () => {
      calls++;
      return { error: { message: "Database offline" } };
    },
  } as unknown as SupabaseClient;
  const payment = {
    id: "pay_test",
    order_id: "order_test",
    status: "authorized",
    amount: 1000,
    currency: "INR",
  };
  assert.equal(await settlePayment(client, payment), false);
  assert.equal(calls, 0);
  await assert.rejects(
    settlePayment(client, { ...payment, status: "captured" }),
    /Could not persist/,
  );
  assert.equal(calls, 1);
});

test("provider-order recovery matches the exact receipt, amount and currency", async () => {
  const previousFetch = globalThis.fetch;
  const previousKey = process.env.RAZORPAY_KEY_ID;
  const previousSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = "test_key";
  process.env.RAZORPAY_KEY_SECRET = "test_secret";
  try {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          items: [
            {
              id: "order_match",
              receipt: "OSK-test",
              amount: 1000,
              currency: "INR",
            },
            {
              id: "order_wrong",
              receipt: "OSK-test-extra",
              amount: 1000,
              currency: "INR",
            },
          ],
        }),
        { status: 200 },
      );
    assert.equal(
      await findProviderOrder("OSK-test", 1000, "INR"),
      "order_match",
    );
    assert.equal(await findProviderOrder("OSK-test", 2000, "INR"), null);
    assert.equal(await findProviderOrder("OSK-test", 1000, "USD"), null);
    globalThis.fetch = async () => new Response("unavailable", { status: 503 });
    await assert.rejects(findProviderOrder("OSK-test", 1000, "INR"), /503/);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = previousKey;
    if (previousSecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = previousSecret;
  }
});
