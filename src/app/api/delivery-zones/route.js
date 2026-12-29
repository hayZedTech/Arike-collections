import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { NIGERIAN_STATES } from "@/lib/utils";

export async function GET(request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ zones: [] });
  }

  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("includeInactive") === "true";

  let query = supabase
    .from("delivery_zones")
    .select("*")
    .order("state", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ zones: data ?? [] });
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
    if (body.action === "seed_states") {
      const rows = NIGERIAN_STATES.map((state) => ({
        state,
        fee: 0,
        estimated_days:
          state === "Lagos"
            ? "1-2 business days"
            : state === "Ogun" || state === "Oyo"
              ? "1-3 business days"
              : "2-5 business days",
        is_active: true,
      }));

      const { data, error } = await supabase
        .from("delivery_zones")
        .upsert(rows, { onConflict: "state", ignoreDuplicates: true })
        .select("*")
        .order("state", { ascending: true });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      revalidateTag("delivery_zones", { expire: 0 });
      return NextResponse.json({ zones: data ?? [] }, { status: 201 });
    }

    const state = String(body.state || "").trim();
    const fee = Math.max(0, Number(body.fee || 0));
    const estimatedDays = String(
      body.estimated_days || "2-5 business days"
    ).trim();

    if (!state) {
      return NextResponse.json(
        { error: "State name is required." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("delivery_zones")
      .upsert(
        {
          state,
          fee: Number.isNaN(fee) ? 0 : fee,
          estimated_days: estimatedDays,
          is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
        },
        { onConflict: "state" }
      )
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("delivery_zones", { expire: 0 });
    return NextResponse.json({ zone: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save delivery zone.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request) {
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
    const id = body.id;
    if (!id) {
      return NextResponse.json(
        { error: "Zone id is required." },
        { status: 400 }
      );
    }

    const updateData = {};
    if (body.fee !== undefined) {
      const fee = Number(body.fee);
      if (Number.isNaN(fee) || fee < 0) {
        return NextResponse.json(
          { error: "Fee must be 0 or higher." },
          { status: 400 }
        );
      }
      updateData.fee = fee;
    }
    if (body.estimated_days !== undefined) {
      updateData.estimated_days = String(body.estimated_days || "").trim();
    }
    if (body.is_active !== undefined) {
      updateData.is_active = Boolean(body.is_active);
    }

    const { data, error } = await supabase
      .from("delivery_zones")
      .update(updateData)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("delivery_zones", { expire: 0 });
    return NextResponse.json({ zone: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update delivery zone.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
