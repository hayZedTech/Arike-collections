"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export function StoreFooter({ settings }) {
  const [subEmail, setSubEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}`;
  const igHandle = (settings.instagram_handle || "").trim().replace(/^@/, "");
  const ttHandle = (settings.tiktok_handle || "").trim().replace(/^@/, "");
  const twHandle = (settings.twitter_handle || "").trim().replace(/^@/, "");
  const fbUrl = (settings.facebook_url || "").trim();

  async function handleSubscribe(e) {
    e.preventDefault();
    if (!subEmail.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not subscribe.");
        return;
      }
      setSubscribed(true);
      setSubEmail("");
      toast.success("Welcome to ArikeCollections VIP updates!");
    } catch {
      toast.error("Network error while subscribing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="bg-[#F4F8FF] dark:bg-[#040A16] border-t border-blue-100 dark:border-slate-800 text-[#0A2540] dark:text-white mt-auto">
      {/* Top VIP Restock & New Arrivals Strip */}
      <div className="bg-gradient-to-r from-[#093258] via-[#0F4C81] to-[#1D4ED8] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-200 mb-1">
              VIP Restock &amp; Drop Alerts
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              First access to new arrivals &amp; promo codes
            </h3>
            <p className="text-xs sm:text-sm text-white/85 mt-1">
              Join our mailing list for weekly curations, flash deals, and
              restock alerts.
            </p>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/15 border border-white/25 text-sm font-semibold text-white">
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-300" />
              <span>You&apos;re on the VIP list!</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[380px]"
            >
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 rounded-full bg-white text-[#0A2540] placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-300"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#093258] hover:bg-slate-950 border border-white/20 text-white text-sm font-bold transition-colors cursor-pointer shrink-0"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Join VIP</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main White & Sapphire Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo />
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {settings.footer_about ||
                "ArikeCollections brings you curated fashion, accessories, beauty, gadgets, and everyday essentials with reliable nationwide delivery."}
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0B172E] border border-blue-200 dark:border-slate-700 text-xs font-semibold text-[#0F4C81] dark:text-sky-200 shadow-2xs">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>{settings.hero_card_title || "Shop Smart, Shop Arike"}</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#0F4C81] dark:text-sky-300 mb-4">
              Explore Store
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              <li>
                <Link
                  href="/"
                  className="hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                >
                  Shop Collection
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                >
                  All Departments
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link
                  href="/how-to-order"
                  className="hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                >
                  How to Order &amp; Pay
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  className="hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                >
                  Customer Care
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#0F4C81] dark:text-sky-300 mb-4">
              Concierge &amp; Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="font-semibold">
                    {settings.whatsapp_number}
                  </span>
                </a>
              </li>
              {settings.secondary_phone && (
                <li>
                  <a
                    href={`tel:${settings.secondary_phone}`}
                    className="inline-flex items-center gap-2.5 hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#0F4C81] dark:text-sky-300 shrink-0" />
                    <span>{settings.secondary_phone}</span>
                  </a>
                </li>
              )}
              {settings.contact_email && (
                <li>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex items-center gap-2.5 hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[#0F4C81] dark:text-sky-300 shrink-0" />
                    <span className="truncate">{settings.contact_email}</span>
                  </a>
                </li>
              )}
              {settings.store_address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#0F4C81] dark:text-sky-300 shrink-0 mt-0.5" />
                  <span className="text-xs leading-relaxed">
                    {settings.store_address}
                  </span>
                </li>
              )}
              <li className="text-xs text-slate-500 dark:text-slate-400 pt-1 leading-relaxed">
                Payment via Bank Transfer with instant receipt upload or
                WhatsApp confirmation.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#0F4C81] dark:text-sky-300 mb-4">
              Connect With Us
            </h3>
            {igHandle || ttHandle || fbUrl || twHandle ? (
              <div className="space-y-2.5 text-sm">
                {igHandle && (
                  <a
                    href={`https://instagram.com/${igHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-[#0F4C81] dark:text-sky-300 shrink-0">
                      IG
                    </span>
                    <span>@{igHandle}</span>
                  </a>
                )}
                {ttHandle && (
                  <a
                    href={`https://tiktok.com/@${ttHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-[#0F4C81] dark:text-sky-300 shrink-0">
                      TT
                    </span>
                    <span>@{ttHandle}</span>
                  </a>
                )}
                {fbUrl && (
                  <a
                    href={
                      fbUrl.startsWith("http")
                        ? fbUrl
                        : `https://facebook.com/${fbUrl.replace(/^@/, "")}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-[#0F4C81] dark:text-sky-300 shrink-0">
                      FB
                    </span>
                    <span>Facebook</span>
                  </a>
                )}
                {twHandle && (
                  <a
                    href={`https://x.com/${twHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 hover:text-[#0F4C81] dark:hover:text-sky-300 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-[#0F4C81] dark:text-sky-300 shrink-0">
                      X
                    </span>
                    <span>@{twHandle}</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Social handles can be added anytime in{" "}
                <span className="font-semibold">
                  Admin &rarr; Storefront &amp; Settings
                </span>
                . Meanwhile, chat directly with us on WhatsApp!
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-blue-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-300">
          <p>
            © {new Date().getFullYear()} {settings.store_name}.{" "}
            {settings.tagline || "Curated Quality • Timeless Style."}
          </p>
          <Link
            href="/admin"
            className="text-[#0F4C81] dark:text-sky-300 hover:underline font-semibold transition-colors"
          >
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
