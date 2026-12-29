import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata = {
  title: {
    default: "ArikeCollections — Curated Fashion, Lifestyle & Everyday Luxury",
    template: "%s | ArikeCollections",
  },
  description:
    "Curated Quality, Timeless Style, Nationwide Delivery. Shop fashion, statement bags, footwear, jewellery, beauty, gadgets & home essentials at ArikeCollections.",
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('arike_collections_theme_v1');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${cormorant.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-white dark:bg-[#050C1A] text-[#0A2540] dark:text-white font-sans">
        <ThemeProvider>
          <WishlistProvider>
            <CartProvider>
              {children}
              <Toaster
                position="top-right"
                richColors
                toastOptions={{
                  style: {
                    fontFamily: "var(--font-jakarta), sans-serif",
                  },
                }}
              />
            </CartProvider>
          </WishlistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
