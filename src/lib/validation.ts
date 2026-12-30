import { z } from "zod";

export const cartItemSchema = z.object({
  itemType: z.enum(["adventure", "package"]),
  itemSlug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
});
export const checkoutSchema = z.object({ idempotencyKey: z.uuid() });
export const paymentResponseSchema = z.object({
  orderId: z.uuid(),
  razorpay_payment_id: z.string().regex(/^pay_[a-zA-Z0-9]+$/),
  razorpay_order_id: z.string().regex(/^order_[a-zA-Z0-9]+$/),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});
export const leadSchema = z
  .object({
    kind: z.enum(["enquiry", "newsletter"]),
    email: z
      .email()
      .max(254)
      .transform((v) => v.toLowerCase()),
    name: z.string().trim().max(120).default(""),
    interest: z.string().trim().max(120).default(""),
    message: z.string().trim().max(5000).default(""),
    eventDate: z.union([z.literal(""), z.iso.date()]).default(""),
    location: z.string().trim().max(200).default(""),
    website: z.string().max(0).default(""),
  })
  .superRefine((v, ctx) => {
    if (v.kind === "enquiry" && (!v.name || !v.message)) {
      ctx.addIssue({
        code: "custom",
        message: "Please enter your name and message.",
      });
    }
  });
