import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";

export async function GET() {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ promos: [] });
  }

  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ promos: data ?? [] });
}

export async function POST(request) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const code = String(body.code || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    const discountType =
      body.discount_type === "fixed" ? "fixed" : "percentage";
    const discountValue = Number(body.discount_value);
    const minOrderAmount = Number(body.min_order_amount || 0);
    const maxDiscountAmount =
      body.max_discount_amount !== undefined &&
      body.max_discount_amount !== null &&
      body.max_discount_amount !== ""
        ? Number(body.max_discount_amount)
        : null;
    const maxUses =
      body.max_uses !== undefined &&
      body.max_uses !== null &&
      body.max_uses !== ""
        ? Math.floor(Number(body.max_uses))
        : null;
    const expiresAt = body.expires_at ? new Date(body.expires_at).toISOString() : null;

    if (!code || code.length < 2) {
      return NextResponse.json(
        { error: "Promo code must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (Number.isNaN(discountValue) || discountValue <= 0) {
      return NextResponse.json(
        { error: "Enter a valid positive discount value." },
        { status: 400 }
      );
    }

    if (discountType === "percentage" && discountValue > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100%." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("promo_codes")
      .insert({
        code,
        description: body.description ? String(body.description).trim() : null,
        discount_type: discountType,
        discount_value: discountValue,
        min_order_amount: Number.isNaN(minOrderAmount) ? 0 : Math.max(0, minOrderAmount),
        max_discount_amount: maxDiscountAmount,
        max_uses: maxUses,
        expires_at: expiresAt,
        is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ promo: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create promo code.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
