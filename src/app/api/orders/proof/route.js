import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import {
  deleteImageFromCloudinary,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";
import { getStoreSettings } from "@/lib/data";
import { sendPaymentProofUploadedEmail } from "@/lib/email";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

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
    const formData = await request.formData();
    const orderNumber = String(formData.get("order_number") || "")
      .trim()
      .toUpperCase();
    const paymentReference = String(
      formData.get("payment_reference") || ""
    ).trim();
    const file = formData.get("file");

    if (!orderNumber) {
      return NextResponse.json(
        { error: "Order number is required." },
        { status: 400 }
      );
    }

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "Please select your bank transfer receipt image." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Receipt image must be smaller than 4 MB." },
        { status: 400 }
      );
    }

    const { data: order, error: findErr } = await supabase
      .from("orders")
      .select("*")
      .eq("order_number", orderNumber)
      .maybeSingle();

    if (findErr || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status === "cancelled") {
      return NextResponse.json(
        { error: "Cannot upload receipt for a cancelled order." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadImageToCloudinary(
      buffer,
      "arike-collections/payment-proofs"
    );

    const oldPublicId = order.payment_proof_public_id;
    const nowIso = new Date().toISOString();

    const { data: updated, error: updateErr } = await supabase
      .from("orders")
      .update({
        payment_proof_url: uploaded.url,
        payment_proof_public_id: uploaded.public_id,
        payment_reference: paymentReference || order.payment_reference || null,
        payment_proof_uploaded_at: nowIso,
      })
      .eq("id", order.id)
      .select("*, items:order_items(*)")
      .single();

    if (updateErr) {
      await deleteImageFromCloudinary(uploaded.public_id);
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    if (oldPublicId) {
      await deleteImageFromCloudinary(oldPublicId);
    }

    try {
      const settings = await getStoreSettings();
      await sendPaymentProofUploadedEmail(updated, settings);
    } catch (emailErr) {
      console.error("[OrderProof] Email alert failed:", emailErr);
    }

    return NextResponse.json({ order: updated }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to upload payment receipt.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
