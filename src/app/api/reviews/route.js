import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";

export async function GET(request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ reviews: [] });
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  let query = supabase
    .from("product_reviews")
    .select("*")
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  if (productId) {
    query = query.eq("product_id", productId);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reviews: data ?? [] });
}

export async function POST(request) {
  const supabase =
    createAdminSupabaseClient() || (await createServerSupabaseClient());

  if (!supabase) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const productId = String(body.product_id || "").trim();
    const reviewerName = String(body.reviewer_name || "").trim();
    const reviewerPhone = body.reviewer_phone
      ? String(body.reviewer_phone).trim()
      : null;
    const orderNumber = body.order_number
      ? String(body.order_number).trim().toUpperCase()
      : null;
    const rating = Math.floor(Number(body.rating));
    const title = body.title ? String(body.title).trim() : null;
    const comment = String(body.comment || "").trim();

    if (!productId || !reviewerName || !comment) {
      return NextResponse.json(
        { error: "Please enter your name, rating, and review comment." },
        { status: 400 }
      );
    }

    if (Number.isNaN(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please choose a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (comment.length < 6) {
      return NextResponse.json(
        { error: "Review comment must be at least 6 characters." },
        { status: 400 }
      );
    }

    // Verify purchase if an order number was provided
    let isVerifiedPurchase = false;
    if (orderNumber) {
      const { data: order } = await supabase
        .from("orders")
        .select("id, status, items:order_items(product_id)")
        .eq("order_number", orderNumber)
        .maybeSingle();

      if (
        order &&
        order.status !== "cancelled" &&
        Array.isArray(order.items) &&
        order.items.some((item) => item.product_id === productId)
      ) {
        isVerifiedPurchase = true;
      }
    }

    const { data, error } = await supabase
      .from("product_reviews")
      .insert({
        product_id: productId,
        reviewer_name: reviewerName,
        reviewer_phone: reviewerPhone,
        order_number: orderNumber,
        rating,
        title,
        comment,
        is_verified_purchase: isVerifiedPurchase,
        is_approved: true,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("reviews", { expire: 0 });
    return NextResponse.json({ review: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to submit review.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
