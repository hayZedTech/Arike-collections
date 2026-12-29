import { NextResponse } from "next/server";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { getStoreSettings } from "@/lib/data";
import { isBrevoConfigured, sendSupportMessageEmails } from "@/lib/email";

const ALLOWED_TOPICS = new Set([
  "Order Issue",
  "Delivery Complaint",
  "Product Inquiry",
  "Return / Refund",
  "Payment Verification",
  "General Support",
]);

export async function GET() {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ tickets: [] });
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ tickets: data ?? [] });
}

export async function POST(request) {
  const supabase =
    createAdminSupabaseClient() || (await createServerSupabaseClient());

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const rawTopic = String(body.topic || "General Support").trim();
    const topic = ALLOWED_TOPICS.has(rawTopic) ? rawTopic : "General Support";
    const orderNumber = String(body.order_number || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email, subject, and message." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        {
          error:
            "Please provide a bit more detail in your message (at least 10 characters).",
        },
        { status: 400 }
      );
    }

    const ticketId = `SUP-${Math.floor(100000 + Math.random() * 900000)}`;
    let savedToDb = false;

    if (supabase) {
      const { error: dbErr } = await supabase.from("support_tickets").insert({
        ticket_number: ticketId,
        name,
        email,
        phone: phone || null,
        topic,
        order_number: orderNumber || null,
        subject,
        message,
        status: "open",
      });

      if (!dbErr) {
        savedToDb = true;
      } else {
        console.error("[Support] Failed saving ticket to DB:", dbErr.message);
      }
    }

    let emailSent = false;
    if (isBrevoConfigured()) {
      const settings = await getStoreSettings();
      const result = await sendSupportMessageEmails(
        {
          ticketId,
          name,
          email,
          phone,
          topic,
          orderNumber,
          subject,
          message,
        },
        settings
      );
      emailSent = Boolean(result.admin?.sent);
    }

    if (!savedToDb && !emailSent) {
      return NextResponse.json(
        {
          error:
            "Support portal is temporarily unavailable. Please reach us directly on WhatsApp for immediate help.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ticketId,
        saved: savedToDb,
        emailSent,
        sent: true,
      },
      { status: 201 }
    );
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to submit support message.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
