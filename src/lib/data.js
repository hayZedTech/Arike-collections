import { unstable_cache } from "next/cache";
import {
  createAdminSupabaseClient,
  createPublicSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";

export const DEFAULT_HERO_MEDIA = {
  background: {
    url: "/images/hero-bg.jpg",
    public_id: "",
  },
  highlights: [
    {
      title: "Curated Fashion & Bags",
      tag: "Signature Edit",
      href: "/shop?category=womens-fashion",
      url: "/images/highlight-fashion.jpg",
      public_id: "",
    },
    {
      title: "Beauty & Fine Jewellery",
      tag: "Luxe Essentials",
      href: "/shop?category=beauty-and-personal-care",
      url: "/images/highlight-beauty.jpg",
      public_id: "",
    },
    {
      title: "Smart Living & Gadgets",
      tag: "Modern Picks",
      href: "/shop?category=gadgets-and-electronics",
      url: "/images/highlight-gadgets.jpg",
      public_id: "",
    },
  ],
};

export function normalizeHeroMedia(raw) {
  const bgUrl = raw?.background?.url?.trim() || DEFAULT_HERO_MEDIA.background.url;
  const bgPublicId = raw?.background?.public_id || "";
  const rawHighlights = Array.isArray(raw?.highlights) ? raw.highlights : [];

  const highlights = DEFAULT_HERO_MEDIA.highlights.map((fallback, idx) => {
    const item = rawHighlights[idx] || {};
    return {
      title: item.title?.trim() || fallback.title,
      tag: item.tag?.trim() || fallback.tag,
      href: item.href?.trim() || fallback.href,
      url: item.url?.trim() || fallback.url,
      public_id: item.public_id || "",
    };
  });

  return {
    background: { url: bgUrl, public_id: bgPublicId },
    highlights,
  };
}

export const DEFAULT_STORE_SETTINGS = {
  id: 1,
  store_name: "ArikeCollections",
  tagline: "Curated Quality • Timeless Style • Nationwide Delivery",
  announcement_text:
    "New Arrivals Weekly • Curated Fashion, Bags, Beauty & Lifestyle • Fast Delivery Nationwide",
  hero_badge: "ArikeCollections • Curated Everyday Luxury",
  hero_title: "Elevate Your Everyday Style Without Compromise.",
  hero_subtitle:
    "Discover curated fashion, footwear, statement bags, jewellery, beauty essentials, home appliances, and smart gadgets — handpicked for quality and value with seamless nationwide delivery.",
  hero_cta_text: "Explore Collection",
  hero_card_eyebrow: "Signature Edit",
  hero_card_title: "Shop Smart, Shop Arike",
  footer_about:
    "ArikeCollections brings you curated fashion, accessories, beauty, gadgets, and everyday essentials with reliable nationwide delivery.",
  bank_name: "",
  account_name: "",
  account_number: "",
  whatsapp_number: "+2349015151503",
  secondary_phone: "",
  contact_email: "arikeadeireoluwa31@gmail.com",
  store_address: "",
  instagram_handle: "",
  tiktok_handle: "",
  facebook_url: "",
  twitter_handle: "",
  default_delivery_fee: 0,
  free_shipping_threshold: null,
  pickup_enabled: false,
  pickup_instructions: "",
  hero_media: DEFAULT_HERO_MEDIA,
  updated_at: new Date().toISOString(),
};

const fetchCachedStoreSettings = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return DEFAULT_STORE_SETTINGS;

    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_STORE_SETTINGS;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...data,
      hero_media: normalizeHeroMedia(data.hero_media),
    };
  },
  ["arike-store-settings-v1"],
  { revalidate: 60, tags: ["settings"] }
);

export async function getStoreSettings() {
  return fetchCachedStoreSettings();
}

const fetchCachedCategories = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true })
      .order("name", { ascending: true });

    if (error || !data) return [];
    return data;
  },
  ["arike-store-categories-v1"],
  { revalidate: 60, tags: ["categories"] }
);

export async function getCategories() {
  return fetchCachedCategories();
}

const fetchCachedReviewSummaries = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return {};

    const { data, error } = await supabase
      .from("product_reviews")
      .select("product_id, rating")
      .eq("is_approved", true);

    if (error || !data) return {};

    const map = {};
    for (const row of data) {
      if (!row.product_id) continue;
      if (!map[row.product_id]) {
        map[row.product_id] = { sum: 0, count: 0 };
      }
      map[row.product_id].sum += Number(row.rating || 0);
      map[row.product_id].count += 1;
    }

    const result = {};
    for (const [productId, agg] of Object.entries(map)) {
      result[productId] = {
        reviewCount: agg.count,
        avgRating: Number((agg.sum / agg.count).toFixed(1)),
      };
    }
    return result;
  },
  ["arike-review-summaries-v1"],
  { revalidate: 60, tags: ["reviews"] }
);

const fetchCachedActiveProducts = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const [{ data, error }, reviewMap] = await Promise.all([
      supabase
        .from("products")
        .select("*, category:categories(id, name, slug)")
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
      fetchCachedReviewSummaries(),
    ]);

    if (error || !data) return [];
    return data.map((product) => ({
      ...product,
      reviewCount: reviewMap[product.id]?.reviewCount || 0,
      avgRating: reviewMap[product.id]?.avgRating || 0,
    }));
  },
  ["arike-active-products-v1"],
  { revalidate: 60, tags: ["products", "reviews"] }
);

export async function getProducts(options = {}) {
  if (options.includeInactive) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("products")
      .select("*, category:categories(id, name, slug)")
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data;
  }

  let list = await fetchCachedActiveProducts();

  if (options.featuredOnly) {
    list = list.filter((p) => p.is_featured);
  }

  if (options.flashDealsOnly) {
    list = list.filter(
      (p) =>
        p.is_flash_deal ||
        (p.compare_at_price && Number(p.compare_at_price) > Number(p.price))
    );
  }

  if (options.inStockOnly) {
    list = list.filter((p) => p.stock > 0);
  }

  if (options.categorySlug) {
    list = list.filter((p) => p.category?.slug === options.categorySlug);
  }

  if (options.search && options.search.trim()) {
    const term = options.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.description && p.description.toLowerCase().includes(term))
    );
  }

  if (options.sort === "price_asc") {
    list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
  } else if (options.sort === "price_desc") {
    list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
  } else if (options.sort === "rating_desc") {
    list = [...list].sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
  }

  if (options.limit) {
    list = list.slice(0, options.limit);
  }

  return list;
}

export async function getProductBySlug(slug) {
  const activeProducts = await fetchCachedActiveProducts();
  const cachedMatch = activeProducts.find((p) => p.slug === slug);
  if (cachedMatch) return cachedMatch;

  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;
  const reviewMap = await fetchCachedReviewSummaries();
  return {
    ...data,
    reviewCount: reviewMap[data.id]?.reviewCount || 0,
    avgRating: reviewMap[data.id]?.avgRating || 0,
  };
}

export async function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const active = await fetchCachedActiveProducts();
  const sameCategory = active.filter(
    (p) => p.id !== product.id && p.category_id === product.category_id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const rest = active.filter(
    (p) => p.id !== product.id && p.category_id !== product.category_id
  );
  return [...sameCategory, ...rest].slice(0, limit);
}

export async function getProductReviews(productId) {
  const supabase = createPublicSupabaseClient();
  if (!supabase || !productId) return [];

  const { data, error } = await supabase
    .from("product_reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}

const fetchCachedDeliveryZones = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("delivery_zones")
      .select("*")
      .eq("is_active", true)
      .order("state", { ascending: true });

    if (error || !data) return [];
    return data;
  },
  ["arike-delivery-zones-v1"],
  { revalidate: 60, tags: ["delivery_zones"] }
);

export async function getDeliveryZones(options = {}) {
  if (options.includeInactive) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("delivery_zones")
      .select("*")
      .order("state", { ascending: true });

    if (error || !data) return [];
    return data;
  }
  return fetchCachedDeliveryZones();
}

export async function getOrderByNumber(orderNumber) {
  const supabase =
    createAdminSupabaseClient() || (await createServerSupabaseClient());
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export async function getOrders() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}

export async function getPromoCodes() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}

export async function getSupportTickets() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}

export async function getAllReviews() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("product_reviews")
    .select("*, product:products(id, name, slug)")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}

export async function getSubscribers() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}
