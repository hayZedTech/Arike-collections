import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import { computePromoDiscount } from "@/lib/utils";

export async function POST(request) {
  const supabase =
    createAdminSupabaseClient() || (await createServerSupabaseClient());

  if (!supabase) {
    return NextResponse.json(
      { error: "Store database is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Math.max(0, Number(body.subtotal || 0));

    if (!code) {
      return NextResponse.json(
        { error: "Enter a promo code." },
        { status: 400 }
      );
    }

    const { data: promo } = await supabase
      .from("promo_codes")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (!promo) {
      return NextResponse.json(
        { error: "Promo code not found." },
        { status: 404 }
      );
    }

    const check = computePromoDiscount(promo, subtotal);
    if (!check.valid) {
      return NextResponse.json(
        { error: check.error || "Promo code cannot be applied." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      promo: {
        code: promo.code,
        description: promo.description,
        discount_type: promo.discount_type,
        discount_value: promo.discount_value,
      },
      discount_amount: check.discount,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to validate promo code.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
