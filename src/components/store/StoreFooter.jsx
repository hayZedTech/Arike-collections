import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export function StoreFooter({ settings }) {
  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}`;
  const igHandle = (settings.instagram_handle || "").trim().replace(/^@/, "");
  const ttHandle = (settings.tiktok_handle || "").trim().replace(/^@/, "");
  const twHandle = (settings.twitter_handle || "").trim().replace(/^@/, "");
  const fbUrl = (settings.facebook_url || "").trim();

  return (
    <footer className="bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] dark:from-[#040B18] dark:via-[#071D3D] dark:to-[#0C2E61] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-white/95 leading-relaxed">
              {settings.footer_about ||
                "ArikeCollections brings you curated fashion, accessories, beauty, gadgets, and everyday essentials with reliable nationwide delivery."}
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-200" />
              <span>{settings.hero_card_title || "Shop Smart, Shop Arike"}</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-sky-100 mb-4">
              Explore Store
            </h3>
            <ul className="space-y-2.5 text-sm text-white/95">
              <li>
                <Link href="/" className="hover:text-sky-100 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-sky-100 transition-colors"
                >
                  Shop Collection
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-sky-100 transition-colors"
                >
                  All Departments
                </Link>
              </li>
              <li>
                <Link
                  href="/track-order"
                  className="hover:text-sky-100 transition-colors"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link
                  href="/how-to-order"
                  className="hover:text-sky-100 transition-colors"
                >
                  How to Order &amp; Pay
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  className="hover:text-sky-100 transition-colors"
                >
                  Customer Care
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-sky-100 mb-4">
              Call / WhatsApp
            </h3>
            <ul className="space-y-3 text-sm text-white">
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-sky-100 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-200 shrink-0" />
                  <span className="font-semibold">
                    {settings.whatsapp_number}
                  </span>
                </a>
              </li>
              {settings.secondary_phone && (
                <li>
                  <a
                    href={`tel:${settings.secondary_phone}`}
                    className="inline-flex items-center gap-2.5 hover:text-sky-100 transition-colors"
                  >
                    <Phone className="h-4 w-4 text-sky-100 shrink-0" />
                    <span>{settings.secondary_phone}</span>
                  </a>
                </li>
              )}
              {settings.contact_email && (
                <li>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="inline-flex items-center gap-2.5 hover:text-sky-100 transition-colors"
                  >
                    <Mail className="h-4 w-4 text-sky-100 shrink-0" />
                    <span className="truncate">{settings.contact_email}</span>
                  </a>
                </li>
              )}
              {settings.store_address && (
                <li className="flex items-start gap-2.5 text-white/95">
                  <MapPin className="h-4 w-4 text-sky-100 shrink-0 mt-0.5" />
                  <span className="text-xs leading-relaxed">
                    {settings.store_address}
                  </span>
                </li>
              )}
              <li className="text-xs text-white/90 pt-1 leading-relaxed">
                Bank Transfer, receipt upload &amp; global buyer support.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-sky-100 mb-4">
              Follow Us
            </h3>
            {igHandle || ttHandle || fbUrl || twHandle ? (
              <div className="space-y-2.5 text-sm">
                {igHandle && (
                  <a
                    href={`https://instagram.com/${igHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-white hover:text-sky-100 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center text-xs font-bold shrink-0">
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
                    className="flex items-center gap-2.5 text-white hover:text-sky-100 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center text-xs font-bold shrink-0">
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
                    className="flex items-center gap-2.5 text-white hover:text-sky-100 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center text-xs font-bold shrink-0">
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
                    className="flex items-center gap-2.5 text-white hover:text-sky-100 transition-colors"
                  >
                    <span className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center text-xs font-bold shrink-0">
                      X
                    </span>
                    <span>@{twHandle}</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="text-xs text-white/90 leading-relaxed">
                Social links can be added anytime from Storefront Settings.
                Message us anytime on WhatsApp!
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/95">
          <p>
            © {new Date().getFullYear()} {settings.store_name}.{" "}
            {settings.tagline || "Curated Quality • Timeless Style."}
          </p>
          <Link
            href="/track-order"
            className="text-white hover:underline font-bold transition-colors"
          >
            Track Your Order
          </Link>
        </div>
      </div>
    </footer>
  );
}
