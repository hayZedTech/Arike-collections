import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { getStoreSettings } from "@/lib/data";
import { sendNewOrderEmails } from "@/lib/email";
import { computeDeliveryFee, computePromoDiscount } from "@/lib/utils";

export async function GET() {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ orders: [] });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}

export async function POST(request) {
  const supabase =
    createAdminSupabaseClient() || (await createServerSupabaseClient());

  if (!supabase) {
    return NextResponse.json(
      { error: "Store database is not configured yet." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const customerName = String(body.customer_name || "").trim();
    const customerPhone = String(body.customer_phone || "").trim();
    const customerEmail = body.customer_email
      ? String(body.customer_email).trim()
      : null;
    const deliveryMethod =
      body.delivery_method === "pickup" ? "pickup" : "delivery";
    const deliveryAddress = String(body.delivery_address || "").trim();
    const deliveryState = String(body.delivery_state || "").trim();
    const notes = body.notes ? String(body.notes).trim() : null;
    const rawPromoCode = String(body.promo_code || "").trim().toUpperCase();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone) {
      return NextResponse.json(
        { error: "Please fill in your full name and phone number." },
        { status: 400 }
      );
    }

    if (
      deliveryMethod === "delivery" &&
      (!deliveryAddress || !deliveryState)
    ) {
      return NextResponse.json(
        { error: "Please enter your delivery address and state." },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your bag is empty." },
        { status: 400 }
      );
    }

    const productIds = Array.from(
      new Set(items.map((i) => i.productId).filter(Boolean))
    );

    const { data: dbProducts, error: productsError } = await supabase
      .from("products")
      .select("id, name, price, stock, images, is_active")
      .in("id", productIds);

    if (productsError || !dbProducts || dbProducts.length === 0) {
      return NextResponse.json(
        { error: "Could not verify selected products." },
        { status: 400 }
      );
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const dbProduct = productMap.get(item.productId);
      if (!dbProduct || !dbProduct.is_active) {
        return NextResponse.json(
          {
            error:
              "One or more products in your bag are no longer available.",
          },
          { status: 400 }
        );
      }

      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      if (dbProduct.stock < qty) {
        return NextResponse.json(
          {
            error: `Only ${dbProduct.stock} unit(s) of "${dbProduct.name}" left in stock.`,
          },
          { status: 400 }
        );
      }

      const unitPrice = Number(dbProduct.price);
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      const images = Array.isArray(dbProduct.images) ? dbProduct.images : [];

      validatedItems.push({
        product_id: dbProduct.id,
        product_name: dbProduct.name,
        product_image: images[0]?.url ?? null,
        selected_size: item.selectedSize || null,
        selected_color: item.selectedColor || null,
        unit_price: unitPrice,
        quantity: qty,
        line_total: lineTotal,
      });
    }

    const settings = await getStoreSettings();

    if (deliveryMethod === "pickup" && !settings.pickup_enabled) {
      return NextResponse.json(
        { error: "Store pickup is currently disabled." },
        { status: 400 }
      );
    }

    // Server-side promo validation
    let appliedPromo = null;
    let discountAmount = 0;
    if (rawPromoCode) {
      const { data: promo } = await supabase
        .from("promo_codes")
        .select("*")
        .eq("code", rawPromoCode)
        .maybeSingle();

      const promoResult = computePromoDiscount(promo, subtotal);
      if (!promoResult.valid) {
        return NextResponse.json(
          { error: promoResult.error || "Invalid promo code." },
          { status: 400 }
        );
      }
      appliedPromo = promo;
      discountAmount = promoResult.discount;
    }

    // Server-side delivery fee calculation
    let zone = null;
    if (deliveryMethod === "delivery" && deliveryState) {
      const { data: zoneRow } = await supabase
        .from("delivery_zones")
        .select("*")
        .eq("state", deliveryState)
        .eq("is_active", true)
        .maybeSingle();
      zone = zoneRow;
    }

    const { fee: deliveryFee } = computeDeliveryFee({
      deliveryMethod,
      zone,
      settings,
      subtotal: Math.max(0, subtotal - discountAmount),
    });

    const total = Math.max(0, subtotal - discountAmount + deliveryFee);

    const randomPart = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `AC-${randomPart}`;

    const resolvedAddress =
      deliveryMethod === "pickup"
        ? settings.pickup_instructions ||
          settings.store_address ||
          "Store Pickup"
        : deliveryAddress;
    const resolvedState =
      deliveryMethod === "pickup" ? "Store Pickup" : deliveryState;

    const { data: createdOrder, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        delivery_method: deliveryMethod,
        delivery_address: resolvedAddress,
        delivery_state: resolvedState,
        notes,
        promo_code: appliedPromo ? appliedPromo.code : null,
        discount_amount: discountAmount,
        delivery_fee: deliveryFee,
        subtotal,
        total,
        status: "pending_payment",
      })
      .select("*")
      .single();

    if (orderError || !createdOrder) {
      return NextResponse.json(
        { error: orderError?.message || "Failed to place order." },
        { status: 500 }
      );
    }

    const orderItemsPayload = validatedItems.map((item) => ({
      ...item,
      order_id: createdOrder.id,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItemsPayload);

    if (itemsError) {
      await supabase.from("orders").delete().eq("id", createdOrder.id);
      return NextResponse.json(
        { error: itemsError.message },
        { status: 500 }
      );
    }

    for (const item of validatedItems) {
      const dbProduct = productMap.get(item.product_id);
      if (dbProduct) {
        const nextStock = Math.max(0, Number(dbProduct.stock) - item.quantity);
        await supabase
          .from("products")
          .update({ stock: nextStock })
          .eq("id", item.product_id);
      }
    }

    if (appliedPromo) {
      await supabase
        .from("promo_codes")
        .update({ times_used: Number(appliedPromo.times_used || 0) + 1 })
        .eq("id", appliedPromo.id);
    }

    revalidateTag("products", { expire: 0 });

    const fullOrder = {
      ...createdOrder,
      items: orderItemsPayload,
    };

    try {
      await sendNewOrderEmails(fullOrder, settings);
    } catch (emailErr) {
      console.error("[Orders] Failed to send order emails:", emailErr);
    }

    return NextResponse.json({ order: fullOrder }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
