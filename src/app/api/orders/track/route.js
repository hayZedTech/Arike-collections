import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import { phonesMatch } from "@/lib/utils";

export async function POST(request) {
  const supabase =
    createAdminSupabaseClient() || (await createServerSupabaseClient());

  if (!supabase) {
    return NextResponse.json(
      { error: "Order tracking is not configured yet." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const orderNumber = String(body.order_number || "").trim().toUpperCase();
    const phone = String(body.phone || "").trim();

    if (!orderNumber || !phone) {
      return NextResponse.json(
        {
          error:
            "Please enter both your Order Reference (e.g. AC-123456) and Phone Number.",
        },
        { status: 400 }
      );
    }

    const { data: order, error } = await supabase
      .from("orders")
      .select("*, items:order_items(*)")
      .eq("order_number", orderNumber)
      .maybeSingle();

    if (error || !order || !phonesMatch(order.customer_phone, phone)) {
      return NextResponse.json(
        {
          error:
            "We could not find an order matching that Reference and Phone Number.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to track order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
