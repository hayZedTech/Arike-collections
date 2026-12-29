import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UploadCloud,
} from "lucide-react";
import { getStoreSettings } from "@/lib/data";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export const revalidate = 60;

export const metadata = {
  title: "How to Order & Pay",
  description:
    "Step-by-step guide to ordering from ArikeCollections using Bank Transfer, direct receipt upload, and live order tracking.",
};

export default async function HowToOrderPage() {
  const settings = await getStoreSettings();
  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    `Hello ${settings.store_name || "ArikeCollections"}! I have a question about placing an order.`
  )}`;

  const steps = [
    {
      number: "01",
      icon: ShoppingBag,
      title: "Select Your Pieces",
      description:
        "Browse by department or search for your favorites, choose your preferred size or color, and add items to your shopping bag.",
    },
    {
      number: "02",
      icon: CheckCircle2,
      title: "Checkout & Apply Promos",
      description:
        "Enter your delivery address or select Store Pickup (when enabled), apply any discount code, and view your state delivery fee before placing your order.",
    },
    {
      number: "03",
      icon: Building2,
      title: "Make a Direct Bank Transfer",
      description:
        "Copy our verified account details on your confirmation page and transfer the exact order total from your mobile banking app.",
    },
    {
      number: "04",
      icon: UploadCloud,
      title: "Upload Receipt or Confirm on WhatsApp",
      description:
        "Upload your transfer screenshot right on the order page OR tap the WhatsApp button — then track your order live anytime on our Track Order page!",
    },
  ];

  const faqs = [
    {
      q: "How do I confirm my bank transfer?",
      a: "You have two effortless options: upload your transfer screenshot directly on your Order Confirmation page, or tap the green WhatsApp button with your order pre-filled.",
    },
    {
      q: "How can I track my order after paying?",
      a: "Visit our Track Order page anytime and enter your AC- order reference alongside your checkout phone number to view your live status timeline.",
    },
    {
      q: "Do you deliver across all states in Nigeria?",
      a: "Yes! We deliver nationwide across all 37 Nigerian states. Applicable delivery fees and estimated transit times appear cleanly during checkout.",
    },
    {
      q: "Can I reach your team directly with questions?",
      a: `Yes — message us anytime on WhatsApp at ${settings.whatsapp_number} or submit a request on our Customer Care page.`,
    },
  ];

  return (
    <div className="bg-[#F8FBFF] dark:bg-[#050C1A] min-h-[75vh]">
      <div className="bg-gradient-to-br from-[#F4F8FF] via-white to-[#E8F1FF] dark:from-[#061126] dark:via-[#081733] dark:to-[#0C214A] border-b border-blue-100 dark:border-slate-800 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0F4C81] dark:text-sky-300 mb-2">
            Seamless Ordering Guide
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0A2540] dark:text-white">
            How to Order &amp; Pay
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2.5 max-w-2xl leading-relaxed">
            Shopping with {settings.store_name || "ArikeCollections"} is smooth,
            transparent, and built around fast transfer verification and live
            tracking.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-3xl border border-blue-100 dark:border-slate-800 bg-white dark:bg-[#0B172E] p-7 shadow-xs flex flex-col"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="h-12 w-12 rounded-2xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center">
                  <step.icon className="h-6 w-6" />
                </div>
                <span className="font-display text-3xl font-bold text-blue-100 dark:text-slate-700">
                  {step.number}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#0A2540] dark:text-white mb-2">
                {step.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-[#093258] via-[#0F4C81] to-[#1D4ED8] text-white p-8 sm:p-10 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Curated Style, Delivered Nationwide
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                Every transfer is verified promptly by our team so your package
                leaves right on schedule — with live updates on your Order
                Tracking page.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#0F4C81] hover:bg-sky-50 text-sm font-bold transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Start Shopping</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/track-order"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-bold transition-colors"
                >
                  <PackageSearch className="h-4 w-4" />
                  <span>Track an Order</span>
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  icon: ShieldCheck,
                  title: "Direct Transfers",
                  text: "Verified bank-to-bank payments",
                },
                {
                  icon: Clock,
                  title: "Rapid Verification",
                  text: "Upload proof or send on WhatsApp",
                },
                {
                  icon: Truck,
                  title: "All 37 States",
                  text: "Reliable nationwide logistics",
                },
                {
                  icon: MessageCircle,
                  title: "Concierge Help",
                  text: settings.whatsapp_number,
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl bg-white/12 border border-white/20 p-4 space-y-1"
                >
                  <card.icon className="h-5 w-5 text-sky-200" />
                  <h3 className="text-sm font-bold text-white">{card.title}</h3>
                  <p className="text-xs text-white/90">{card.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-6 w-6 text-[#0F4C81] dark:text-sky-300" />
            <h2 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-blue-100 dark:border-slate-800 bg-white dark:bg-[#0B172E] p-6 space-y-2"
              >
                <h3 className="text-base font-bold text-[#0A2540] dark:text-white">
                  {faq.q}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
