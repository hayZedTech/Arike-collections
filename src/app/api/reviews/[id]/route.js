import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";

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
    const { data, error } = await supabase
      .from("product_reviews")
      .update({ is_approved: Boolean(body.is_approved) })
      .eq("id", id)
      .select("*, product:products(id, name, slug)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("reviews", { expire: 0 });
    return NextResponse.json({ review: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update review.";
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

  const { error } = await supabase
    .from("product_reviews")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("reviews", { expire: 0 });
  return NextResponse.json({ deleted: true });
}
