import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";

const ALLOWED_STATUSES = new Set(["open", "in_progress", "resolved"]);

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
    const updateData = {};

    if (body.status !== undefined) {
      const st = String(body.status);
      if (!ALLOWED_STATUSES.has(st)) {
        return NextResponse.json(
          { error: "Invalid ticket status." },
          { status: 400 }
        );
      }
      updateData.status = st;
    }

    if (body.admin_notes !== undefined) {
      updateData.admin_notes = body.admin_notes
        ? String(body.admin_notes).trim()
        : null;
    }

    const { data, error } = await supabase
      .from("support_tickets")
      .update(updateData)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ticket: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update support ticket.";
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
    .from("support_tickets")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
