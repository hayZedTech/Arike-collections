import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { getStoreSettings } from "@/lib/data";
import { sendOrderStatusEmail } from "@/lib/email";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";

const ALLOWED_STATUSES = new Set([
  "pending_payment",
  "payment_confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export async function PATCH(request, context) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const status = String(body.status || "");

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const { data: existing, error: fetchError } = await supabase
      .from("orders")
      .select("*, items:order_items(*)")
      .eq("id", id)
      .maybeSingle();

    if (fetchError || !existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    let nextStockRestored = Boolean(existing.stock_restored);
    let stockChanged = false;

    // Auto-restore stock when cancelling an order (once)
    if (
      status === "cancelled" &&
      existing.status !== "cancelled" &&
      !existing.stock_restored
    ) {
      for (const item of existing.items || []) {
        if (!item.product_id) continue;
        const { data: prod } = await supabase
          .from("products")
          .select("stock")
          .eq("id", item.product_id)
          .maybeSingle();
        if (prod) {
          await supabase
            .from("products")
            .update({ stock: Number(prod.stock || 0) + Number(item.quantity || 0) })
            .eq("id", item.product_id);
          stockChanged = true;
        }
      }
      nextStockRestored = true;
    } else if (
      status !== "cancelled" &&
      existing.status === "cancelled" &&
      existing.stock_restored
    ) {
      for (const item of existing.items || []) {
        if (!item.product_id) continue;
        const { data: prod } = await supabase
          .from("products")
          .select("stock")
          .eq("id", item.product_id)
          .maybeSingle();
        if (prod) {
          await supabase
            .from("products")
            .update({
              stock: Math.max(
                0,
                Number(prod.stock || 0) - Number(item.quantity || 0)
              ),
            })
            .eq("id", item.product_id);
          stockChanged = true;
        }
      }
      nextStockRestored = false;
    }

    if (stockChanged) {
      revalidateTag("products", { expire: 0 });
    }

    const { data, error } = await supabase
      .from("orders")
      .update({ status, stock_restored: nextStockRestored })
      .eq("id", id)
      .select("*, items:order_items(*)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    let emailNotification = { sent: false, skipped: true };
    try {
      const settings = await getStoreSettings();
      emailNotification = await sendOrderStatusEmail(data, status, settings);
    } catch (emailErr) {
      console.error("[Orders] Failed to send status email:", emailErr);
    }

    return NextResponse.json({
      order: data,
      emailNotification,
      stockChanged,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  const { data: existing } = await supabase
    .from("orders")
    .select("payment_proof_public_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existing?.payment_proof_public_id) {
    await deleteImageFromCloudinary(existing.payment_proof_public_id);
  }

  return NextResponse.json({ deleted: true });
}
