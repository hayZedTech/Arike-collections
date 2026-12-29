import { unstable_cache } from "next/cache";
import {
  createAdminSupabaseClient,
  createPublicSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import {
  DEFAULT_GLOBAL_CONFIG,
  resolveProductMeta,
  SUPPORTED_CURRENCIES,
} from "@/lib/utils";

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

export function normalizeGlobalConfig(rawConfig) {
  const src = rawConfig && typeof rawConfig === "object" ? rawConfig : {};
  const validCodes = new Set(SUPPORTED_CURRENCIES.map((c) => c.code));

  const enabledList = Array.isArray(src.enabled_currencies)
    ? src.enabled_currencies.filter((c) => validCodes.has(c))
    : DEFAULT_GLOBAL_CONFIG.enabled_currencies;

  if (!enabledList.includes("NGN")) {
    enabledList.unshift("NGN");
  }

  const mergedRates = { ...DEFAULT_GLOBAL_CONFIG.rates };
  if (src.rates && typeof src.rates === "object") {
    for (const code of validCodes) {
      if (code === "NGN") {
        mergedRates.NGN = 1;
        continue;
      }
      const val = Number(src.rates[code]);
      if (!Number.isNaN(val) && val > 0) {
        mergedRates[code] = val;
      }
    }
  }

  const intlFee = Number(src.intl_shipping_fee ?? 0);

  return {
    currency_switcher_enabled:
      src.currency_switcher_enabled !== undefined
        ? Boolean(src.currency_switcher_enabled)
        : true,
    enabled_currencies: Array.from(new Set(enabledList)),
    rates: mergedRates,
    intl_shipping_fee: !Number.isNaN(intlFee) && intlFee >= 0 ? intlFee : 0,
    intl_payment_label: String(src.intl_payment_label || "").trim(),
    intl_payment_details: String(src.intl_payment_details || "").trim(),
  };
}

export function normalizeProductMetaMap(rawMap) {
  if (!rawMap || typeof rawMap !== "object") return {};
  const result = {};
  for (const [productId, meta] of Object.entries(rawMap)) {
    if (productId && meta && typeof meta === "object") {
      result[productId] = resolveProductMeta(meta);
    }
  }
  return result;
}

export function buildStoredHeroMedia(
  heroMedia,
  { globalConfig, productMetaMap } = {}
) {
  const cleanHero = normalizeHeroMedia(heroMedia);
  const cleanGlobal = normalizeGlobalConfig(
    globalConfig ?? heroMedia?._global_config
  );
  const cleanProducts = normalizeProductMetaMap(
    productMetaMap ?? heroMedia?._product_meta
  );

  return {
    ...cleanHero,
    _global_config: cleanGlobal,
    _product_meta: cleanProducts,
  };
}

export async function upsertProductMarketMeta(supabase, productId, rawMeta) {
  if (!supabase || !productId || !rawMeta) return null;
  const resolved = resolveProductMeta(rawMeta);
  const { data: settingsRow } = await supabase
    .from("store_settings")
    .select("hero_media")
    .eq("id", 1)
    .maybeSingle();

  const existingHero = settingsRow?.hero_media || DEFAULT_HERO_MEDIA;
  const nextMetaMap = {
    ...normalizeProductMetaMap(existingHero._product_meta),
    [productId]: resolved,
  };

  await supabase
    .from("store_settings")
    .update({
      hero_media: buildStoredHeroMedia(existingHero, {
        globalConfig: existingHero._global_config,
        productMetaMap: nextMetaMap,
      }),
    })
    .eq("id", 1);

  return resolved;
}

export async function removeProductMarketMeta(supabase, productId) {
  if (!supabase || !productId) return;
  const { data: settingsRow } = await supabase
    .from("store_settings")
    .select("hero_media")
    .eq("id", 1)
    .maybeSingle();

  const existingMetaMap = normalizeProductMetaMap(
    settingsRow?.hero_media?._product_meta
  );
  if (!existingMetaMap[productId]) return;
  delete existingMetaMap[productId];

  const existingHero = settingsRow?.hero_media || DEFAULT_HERO_MEDIA;
  await supabase
    .from("store_settings")
    .update({
      hero_media: buildStoredHeroMedia(existingHero, {
        globalConfig: existingHero._global_config,
        productMetaMap: existingMetaMap,
      }),
    })
    .eq("id", 1);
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
  global_config: DEFAULT_GLOBAL_CONFIG,
  product_meta: {},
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
      global_config: normalizeGlobalConfig(data.hero_media?._global_config),
      product_meta: normalizeProductMetaMap(data.hero_media?._product_meta),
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

    const [{ data, error }, reviewMap, settings] = await Promise.all([
      supabase
        .from("products")
        .select("*, category:categories(id, name, slug)")
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
      fetchCachedReviewSummaries(),
      fetchCachedStoreSettings(),
    ]);

    if (error || !data) return [];
    const metaMap = settings?.product_meta || {};
    return data.map((product) => ({
      ...product,
      market_meta: resolveProductMeta(metaMap[product.id]),
      reviewCount: reviewMap[product.id]?.reviewCount || 0,
      avgRating: reviewMap[product.id]?.avgRating || 0,
    }));
  },
  ["arike-active-products-v1"],
  { revalidate: 60, tags: ["products", "reviews", "settings"] }
);

export async function getProducts(options = {}) {
  if (options.includeInactive) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    const [{ data, error }, settingsRes] = await Promise.all([
      supabase
        .from("products")
        .select("*, category:categories(id, name, slug)")
        .order("created_at", { ascending: false }),
      supabase
        .from("store_settings")
        .select("hero_media")
        .eq("id", 1)
        .maybeSingle(),
    ]);

    if (error || !data) return [];
    const metaMap = normalizeProductMetaMap(
      settingsRes?.data?.hero_media?._product_meta
    );
    return data.map((product) => ({
      ...product,
      market_meta: resolveProductMeta(metaMap[product.id]),
    }));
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
  const [reviewMap, settings] = await Promise.all([
    fetchCachedReviewSummaries(),
    fetchCachedStoreSettings(),
  ]);
  return {
    ...data,
    market_meta: resolveProductMeta(settings?.product_meta?.[data.id]),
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
