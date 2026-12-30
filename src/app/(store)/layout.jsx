import React from "react";
import { MessageCircle } from "lucide-react";
import { getProducts, getStoreSettings } from "@/lib/data";
import { normalizeWhatsAppNumber } from "@/lib/utils";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { StoreHeader } from "@/components/store/StoreHeader";
import { StoreFooter } from "@/components/store/StoreFooter";
import { CartDrawer } from "@/components/store/CartDrawer";
import { WishlistDrawer } from "@/components/store/WishlistDrawer";

export const revalidate = 60;

export default async function StoreLayout({ children }) {
  const [settings, products] = await Promise.all([
    getStoreSettings(),
    getProducts(),
  ]);
  const searchProducts = (products || []).map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description || "",
    price: p.price,
    compare_at_price: p.compare_at_price,
    image: p.images?.[0]?.url || "",
    categoryName: p.category?.name || "",
    sizes: p.sizes || [],
    colors: p.colors || [],
  }));
  const floatingWaUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    `Hello ${settings.store_name || "ArikeCollections"}! I need help with an order or product.`
  )}`;

  return (
    <CurrencyProvider globalConfig={settings.global_config}>
      <div className="min-h-screen flex flex-col bg-white dark:bg-[#040B16] text-slate-900 dark:text-white transition-colors">
        <StoreHeader settings={settings} searchProducts={searchProducts} />
        <main className="flex-1">{children}</main>
        <StoreFooter settings={settings} />
        <CartDrawer />
        <WishlistDrawer />

        <a
          href={floatingWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title={`Chat with ${settings.store_name} on WhatsApp`}
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 p-3.5 sm:px-4.5 sm:py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs sm:text-sm shadow-xl shadow-emerald-950/25 hover:scale-105 transition-all"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">WhatsApp Us</span>
        </a>
      </div>
    </CurrencyProvider>
  );
}
