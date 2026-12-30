import { siteConfig } from "@/config/site";
import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/lib/supabase/api-auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { cartItemSchema } from "@/lib/validation";

type Product = {
  id: string;
  slug: string;
  title?: string;
  name?: string;
  image: string | null;
  price: number;
  currency: string;
  is_active: boolean;
};

export async function POST(request: NextRequest) {
  const user = await authenticateRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to add an item." },
      { status: 401 },
    );
  }

  if (siteConfig.bookingMode === "whatsapp") {
    return NextResponse.json(
      {
        error: "Please enquire on WhatsApp to finalize your booking.",
        whatsappUrl: siteConfig.contact.whatsappUrl,
      },
      { status: 503 },
    );
  }
  const parsed = cartItemSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
  }
  const body = parsed.data;

  try {
    // Privileged client: the caller is authenticated above, and the price is
    // read from the database so a browser-supplied price is never trusted.
    const supabase = createAdminSupabaseClient();
    const table = body.itemType === "adventure" ? "adventures" : "packages";

    const { data, error } = await supabase
      .from(table)
      .select(
        body.itemType === "adventure"
          ? "id, slug, title, image, price, currency, is_active"
          : "id, slug, name, image, price, currency, is_active",
      )
      .eq("slug", body.itemSlug)
      .eq("is_active", true)
      .single();

    const product = data as Product | null;
    if (
      error ||
      !product ||
      !Number.isFinite(Number(product.price)) ||
      Number(product.price) <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "This plan is unavailable for online booking. Please contact us.",
        },
        { status: 404 },
      );
    }

    const { error: cartError } = await supabase.from("cart_items").upsert(
      {
        user_id: user.id,
        item_type: body.itemType,
        item_id: product.id,
        item_slug: product.slug,
        item_name: product.title ?? product.name ?? product.slug,
        item_image: product.image,
        quantity: 1,
        unit_price: product.price,
        currency: product.currency,
      },
      { onConflict: "user_id,item_type,item_id" },
    );

    if (cartError) {
      return NextResponse.json(
        { error: "Could not update your cart. Please try again." },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error: "Online booking is temporarily unavailable. Please contact us.",
      },
      { status: 503 },
    );
  }
}
