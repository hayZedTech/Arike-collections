"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Headphones,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { normalizeWhatsAppNumber } from "@/lib/utils";

const TOPICS = [
  "Order Issue",
  "Delivery Complaint",
  "Product Inquiry",
  "Return / Refund",
  "Payment Verification",
  "General Support",
];

export function SupportForm({ settings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("Order Issue");
  const [orderNumber, setOrderNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState("");

  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    `Hello ${settings.store_name || "ArikeCollections"} Support! I need assistance.`
  )}`;

  const inputClass =
    "w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-blue-100 dark:border-slate-700 text-[#0A2540] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#0F4C81]";

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          topic,
          order_number: orderNumber,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not send your message.");
        return;
      }

      setTicketId(data.ticketId);
      setName("");
      setEmail("");
      setPhone("");
      setOrderNumber("");
      setSubject("");
      setMessage("");
      toast.success("Support ticket logged! Our team will respond shortly.");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 border border-blue-100 dark:border-sky-500/30 text-xs font-bold uppercase tracking-wider mb-3">
          <Headphones className="h-3.5 w-3.5" />
          Customer Care &amp; Concierge
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0A2540] dark:text-white tracking-tight">
          How Can We Help You?
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
          Have a question, order inquiry, or delivery update request? Log a
          support ticket below and our team will follow up directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-[#0B172E] rounded-3xl border border-blue-100 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
          {ticketId ? (
            <div className="py-8 text-center space-y-4">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-[#0A2540] dark:text-white">
                  Support Ticket Received!
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Your Ticket ID is{" "}
                  <span className="font-mono font-bold text-[#0F4C81] dark:text-sky-300">
                    {ticketId}
                  </span>
                  . Our team has received your request and will get back to you
                  promptly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTicketId("")}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#0A2540] dark:text-white mb-2">
                  What is this about?
                </label>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        topic === t
                          ? "bg-[#0F4C81] dark:bg-[#1D4ED8] text-white border-[#0F4C81]"
                          : "bg-[#F8FBFF] dark:bg-[#071124] text-slate-700 dark:text-slate-200 border-blue-100 dark:border-slate-700 hover:border-[#0F4C81]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Amina Bello"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0901 515 1503"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                    Order Reference (Optional)
                  </label>
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="e.g. AC-123456"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your question or request"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Message Details *
                </label>
                <textarea
                  rows={5}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Please share full details so we can resolve your request quickly..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Submit Support Ticket</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-gradient-to-br from-[#093258] via-[#0F4C81] to-[#1D4ED8] text-white rounded-3xl p-6 space-y-4 shadow-md">
            <h2 className="font-display text-2xl font-bold">
              Direct WhatsApp Care
            </h2>
            <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
              Chat directly with our concierge team on WhatsApp for payment
              confirmations, sizing advice, or dispatch updates.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm shadow-sm transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="bg-white dark:bg-[#0B172E] rounded-3xl border border-blue-100 dark:border-slate-800 p-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-300">
              Direct Channels
            </h3>
            <div className="space-y-3 text-sm">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-[#0A2540] dark:text-slate-100 hover:text-[#0F4C81]"
              >
                <span className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    WhatsApp Hotline
                  </p>
                  <p className="font-bold">{settings.whatsapp_number}</p>
                </div>
              </a>

              {settings.secondary_phone && (
                <a
                  href={`tel:${settings.secondary_phone}`}
                  className="flex items-center gap-3 text-[#0A2540] dark:text-slate-100 hover:text-[#0F4C81]"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#F0F6FF] dark:bg-blue-500/15 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center shrink-0">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Phone Call
                    </p>
                    <p className="font-bold">{settings.secondary_phone}</p>
                  </div>
                </a>
              )}

              {settings.contact_email && (
                <div className="flex items-center gap-3 text-[#0A2540] dark:text-slate-100">
                  <span className="h-9 w-9 rounded-xl bg-[#F0F6FF] dark:bg-blue-500/15 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center shrink-0">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Email Support
                    </p>
                    <p className="font-bold truncate">{settings.contact_email}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
