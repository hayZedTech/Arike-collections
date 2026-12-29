export const SUPPORTED_CURRENCIES = [
  { code: "NGN", symbol: "₦", name: "Nigerian Naira", short: "NGN ₦" },
  { code: "USD", symbol: "$", name: "US Dollar", short: "USD $" },
  { code: "LRD", symbol: "L$", name: "Liberian Dollar", short: "LRD L$" },
  { code: "GBP", symbol: "£", name: "British Pound", short: "GBP £" },
  { code: "EUR", symbol: "€", name: "Euro", short: "EUR €" },
  { code: "GHS", symbol: "₵", name: "Ghana Cedi", short: "GHS ₵" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan", short: "CNY ¥" },
];

export const DEFAULT_GLOBAL_CONFIG = {
  currency_switcher_enabled: true,
  enabled_currencies: ["NGN", "USD", "LRD", "GBP", "EUR", "GHS", "CNY"],
  rates: {
    NGN: 1,
    USD: 1600,
    LRD: 8.5,
    GBP: 2020,
    EUR: 1740,
    GHS: 105,
    CNY: 220,
  },
  intl_shipping_fee: 0,
  intl_payment_label: "",
  intl_payment_details: "",
};

export const INTERNATIONAL_COUNTRIES = [
  "Liberia",
  "Ghana",
  "United Kingdom",
  "United States",
  "Canada",
  "Sierra Leone",
  "South Africa",
  "United Arab Emirates",
  "China",
  "Germany",
  "France",
  "Cameroon",
  "Kenya",
];

export const UNIT_LABELS = [
  "Piece",
  "Set",
  "Pack",
  "Dozen",
  "Pair",
  "Carton",
  "Box",
];

export const DEFAULT_PRODUCT_META = {
  sourcing: "in_stock",
  lead_time: "",
  unit_label: "Piece",
  wholesale_min_qty: null,
  wholesale_price: null,
};

export function resolveProductMeta(raw) {
  const sourcing =
    raw?.sourcing === "china_preorder" ? "china_preorder" : "in_stock";
  const lead_time = String(raw?.lead_time || "").trim();
  const unit_label = String(raw?.unit_label || "Piece").trim() || "Piece";
  const rawMin = Number(raw?.wholesale_min_qty);
  const rawWholesale = Number(raw?.wholesale_price);
  const hasWholesale =
    !Number.isNaN(rawMin) &&
    rawMin >= 2 &&
    !Number.isNaN(rawWholesale) &&
    rawWholesale > 0;

  return {
    sourcing,
    lead_time,
    unit_label,
    wholesale_min_qty: hasWholesale ? Math.floor(rawMin) : null,
    wholesale_price: hasWholesale ? rawWholesale : null,
  };
}

export function getEffectiveUnitPrice(productOrItem, quantity = 1) {
  const basePrice = Number(productOrItem?.price || 0);
  const meta = resolveProductMeta(
    productOrItem?.market_meta || {
      wholesale_min_qty: productOrItem?.wholesaleMinQty,
      wholesale_price: productOrItem?.wholesalePrice,
    }
  );
  if (
    meta.wholesale_min_qty &&
    meta.wholesale_price &&
    Number(quantity) >= meta.wholesale_min_qty
  ) {
    return meta.wholesale_price;
  }
  return basePrice;
}

export function formatNaira(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatCurrency(
  amountNgn,
  currencyCode = "NGN",
  rates = DEFAULT_GLOBAL_CONFIG.rates
) {
  const nairaVal = Number(amountNgn || 0);
  if (!currencyCode || currencyCode === "NGN") {
    return formatNaira(nairaVal);
  }

  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === currencyCode);
  const rate = Number(rates?.[currencyCode] || DEFAULT_GLOBAL_CONFIG.rates[currencyCode] || 0);
  if (!meta || !rate || rate <= 0) {
    return formatNaira(nairaVal);
  }

  const converted = nairaVal / rate;
  const zeroDecimal = currencyCode === "LRD";
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: zeroDecimal ? 0 : converted < 100 ? 2 : 2,
    maximumFractionDigits: zeroDecimal ? 0 : 2,
  });

  return `${meta.symbol}${formatted}`;
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeWhatsAppNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "2349015151503";
  if (digits.startsWith("0") && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  if (digits.startsWith("234")) {
    return digits;
  }
  return digits;
}

export function phonesMatch(phoneA, phoneB) {
  const digitsA = String(phoneA || "").replace(/\D/g, "");
  const digitsB = String(phoneB || "").replace(/\D/g, "");
  if (!digitsA || !digitsB) return false;
  if (digitsA === digitsB) return true;
  if (digitsA.length >= 10 && digitsB.length >= 10) {
    return digitsA.slice(-10) === digitsB.slice(-10);
  }
  return false;
}

export function computePromoDiscount(promo, subtotal) {
  if (!promo || !promo.is_active) {
    return { valid: false, discount: 0, error: "Promo code is not active." };
  }

  if (promo.expires_at && new Date(promo.expires_at).getTime() < Date.now()) {
    return { valid: false, discount: 0, error: "This promo code has expired." };
  }

  if (promo.max_uses && Number(promo.times_used || 0) >= Number(promo.max_uses)) {
    return {
      valid: false,
      discount: 0,
      error: "This promo code has reached its usage limit.",
    };
  }

  const minSpend = Number(promo.min_order_amount || 0);
  if (subtotal < minSpend) {
    return {
      valid: false,
      discount: 0,
      error: `Minimum order of ${formatNaira(minSpend)} required for ${promo.code}.`,
    };
  }

  const val = Number(promo.discount_value || 0);
  let discount = 0;
  if (promo.discount_type === "percentage") {
    discount = Math.round((subtotal * val) / 100);
    if (promo.max_discount_amount) {
      discount = Math.min(discount, Number(promo.max_discount_amount));
    }
  } else {
    discount = val;
  }

  discount = Math.max(0, Math.min(subtotal, Math.round(discount)));
  return { valid: true, discount, error: null };
}

export function computeDeliveryFee({
  deliveryMethod = "delivery",
  zone = null,
  settings = null,
  subtotal = 0,
}) {
  if (deliveryMethod === "pickup") {
    return { fee: 0, isFreeByThreshold: false };
  }

  const threshold =
    settings?.free_shipping_threshold !== null &&
    settings?.free_shipping_threshold !== undefined &&
    Number(settings.free_shipping_threshold) > 0
      ? Number(settings.free_shipping_threshold)
      : null;

  if (threshold !== null && subtotal >= threshold) {
    return { fee: 0, isFreeByThreshold: true };
  }

  const zoneFee = zone && Number(zone.fee) > 0 ? Number(zone.fee) : 0;
  const fallbackFee = Number(settings?.default_delivery_fee || 0);
  const fee = zoneFee > 0 ? zoneFee : fallbackFee;

  return { fee: Math.max(0, Math.round(fee)), isFreeByThreshold: false };
}

export function buildOrderWhatsAppUrl(
  order,
  storeWhatsAppNumber,
  storeName = "ArikeCollections"
) {
  const phone = normalizeWhatsAppNumber(storeWhatsAppNumber);
  const itemsText = (order.items || [])
    .map((item, idx) => {
      const variantParts = [
        item.selected_size ? `Size: ${item.selected_size}` : null,
        item.selected_color ? `Color: ${item.selected_color}` : null,
      ].filter(Boolean);
      const variantStr =
        variantParts.length > 0 ? ` (${variantParts.join(", ")})` : "";
      return `${idx + 1}. ${item.product_name}${variantStr} × ${item.quantity} — ${formatNaira(item.line_total)}`;
    })
    .join("\n");

  const discountLine =
    Number(order.discount_amount) > 0
      ? `*Discount${order.promo_code ? ` (${order.promo_code})` : ""}:* -${formatNaira(order.discount_amount)}`
      : null;

  const deliveryLine =
    order.delivery_method === "pickup"
      ? `*Delivery Method:* Store Pickup`
      : Number(order.delivery_fee) > 0
        ? `*Delivery Fee:* ${formatNaira(order.delivery_fee)}`
        : `*Delivery:* Confirmed on WhatsApp`;

  const lines = [
    `Hello ${storeName}! 👋`,
    `I have made a bank transfer for my order and would like to confirm payment.`,
    ``,
    `*Order Reference:* ${order.order_number}`,
    `*Customer:* ${order.customer_name}`,
    `*Phone:* ${order.customer_phone}`,
    `*Delivery Address:* ${order.delivery_address}, ${order.delivery_state}`,
    ``,
    `*Order Items:*`,
    itemsText,
    ``,
    `*Subtotal:* ${formatNaira(order.subtotal)}`,
    discountLine,
    deliveryLine,
    `*Total Paid:* ${formatNaira(order.total)}`,
    order.payment_reference
      ? `*Transfer Reference:* ${order.payment_reference}`
      : null,
    order.notes ? `*Note:* ${order.notes}` : null,
    ``,
    `I will attach my transfer receipt below. Thank you!`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines)}`;
}

export function buildProductInquiryWhatsAppUrl(
  productName,
  price,
  storeWhatsAppNumber,
  selectedSize,
  selectedColor,
  storeName = "ArikeCollections"
) {
  const phone = normalizeWhatsAppNumber(storeWhatsAppNumber);
  const variantParts = [
    selectedSize ? `Size: ${selectedSize}` : null,
    selectedColor ? `Color: ${selectedColor}` : null,
  ].filter(Boolean);
  const variantStr =
    variantParts.length > 0 ? ` (${variantParts.join(", ")})` : "";

  const message = `Hello ${storeName}! 👋\nI'm interested in *${productName}*${variantStr} listed at ${formatNaira(price)}. Is it currently available?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerWhatsAppUrl(
  customerPhone,
  orderNumber,
  customerName,
  storeName = "ArikeCollections"
) {
  const phone = normalizeWhatsAppNumber(customerPhone);
  const message = `Hello ${customerName}, this is ${storeName} regarding your order *${orderNumber}*.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export const ORDER_STATUS_META = {
  pending_payment: {
    label: "Pending Transfer",
    colorClass:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-500/30",
    dotClass: "bg-amber-500",
  },
  payment_confirmed: {
    label: "Payment Confirmed",
    colorClass:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-500/30",
    dotClass: "bg-emerald-500",
  },
  processing: {
    label: "Processing",
    colorClass:
      "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-200 dark:border-sky-500/30",
    dotClass: "bg-sky-500",
  },
  shipped: {
    label: "Shipped",
    colorClass:
      "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-200 dark:border-blue-500/30",
    dotClass: "bg-blue-600",
  },
  delivered: {
    label: "Delivered",
    colorClass:
      "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-500/15 dark:text-teal-200 dark:border-teal-500/30",
    dotClass: "bg-teal-600",
  },
  cancelled: {
    label: "Cancelled",
    colorClass:
      "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-500/30",
    dotClass: "bg-rose-500",
  },
};

export const ORDER_TIMELINE_STEPS = [
  {
    key: "pending_payment",
    label: "Order Placed",
    desc: "Awaiting bank transfer confirmation",
  },
  {
    key: "payment_confirmed",
    label: "Payment Confirmed",
    desc: "Transfer verified by ArikeCollections",
  },
  {
    key: "processing",
    label: "Preparing Package",
    desc: "Quality check & secure packaging",
  },
  {
    key: "shipped",
    label: "Dispatched",
    desc: "On the way to your delivery address",
  },
  {
    key: "delivered",
    label: "Delivered",
    desc: "Completed & received",
  },
];

export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT - Abuja",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

export const CATEGORY_LIBRARY = [
  { name: "Women's Fashion", slug: "womens-fashion", description: "Stylish dresses, tops, two-piece sets, and everyday wear for women.", display_order: 1 },
  { name: "Men's Fashion", slug: "mens-fashion", description: "Quality polos, jackets, shirts, trousers, and smart-casual outfits for men.", display_order: 2 },
  { name: "Kids' Clothing", slug: "kids-clothing", description: "Comfortable, adorable outfits and everyday essentials for kids.", display_order: 3 },
  { name: "Shoes & Footwear", slug: "shoes", description: "Trendy sneakers, loafers, heels, slides, and everyday footwear.", display_order: 4 },
  { name: "Bags & Accessories", slug: "bags-and-accessories", description: "Handbags, totes, backpacks, wallets, sunglasses, and statement accessories.", display_order: 5 },
  { name: "Jewellery & Watches", slug: "jewellery", description: "Necklaces, bracelets, earrings, rings, and luxury-inspired timepieces.", display_order: 6 },
  { name: "Beauty & Personal Care", slug: "beauty-and-personal-care", description: "Skincare, cosmetics, grooming kits, and self-care essentials.", display_order: 7 },
  { name: "Home Appliances", slug: "home-appliances", description: "Blenders, air fryers, irons, and smart everyday home appliances.", display_order: 8 },
  { name: "Gadgets & Electronics", slug: "gadgets-and-electronics", description: "Smartwatches, wireless earbuds, power banks, and everyday tech.", display_order: 9 },
  { name: "Kitchen Utensils & More", slug: "kitchen-utensils-and-more", description: "Cookware, storage sets, flasks, and practical kitchen tools.", display_order: 10 },
  { name: "Perfumes & Fragrances", slug: "perfumes-and-fragrances", description: "Long-lasting perfumes, body mists, oud, and signature scents.", display_order: 11 },
  { name: "Hair & Wigs", slug: "hair-and-wigs", description: "Wigs, extensions, hair tools, and hair care essentials.", display_order: 12 },
  { name: "Lingerie & Sleepwear", slug: "lingerie-and-sleepwear", description: "Comfortable loungewear, pyjamas, and intimate essentials.", display_order: 13 },
  { name: "Activewear & Sportswear", slug: "activewear-and-sportswear", description: "Gym sets, jerseys, tracksuits, and fitness accessories.", display_order: 14 },
  { name: "Home Decor & Bedding", slug: "home-decor-and-bedding", description: "Bedsheets, duvets, organizers, lamps, and modern home accents.", display_order: 15 },
  { name: "Baby & Maternity", slug: "baby-and-maternity", description: "Diaper bags, baby gear, feeding essentials, and maternity wear.", display_order: 16 },
  { name: "Phone & Tech Accessories", slug: "phone-accessories", description: "Phone cases, fast chargers, ring lights, stands, and cables.", display_order: 17 },
  { name: "Travel & Luggage", slug: "travel-and-luggage", description: "Suitcases, duffel bags, travel organizers, and neck pillows.", display_order: 18 },
  { name: "Stationery & Office", slug: "stationery-and-office", description: "Notebooks, desk organizers, office tools, and school supplies.", display_order: 19 },
  { name: "Gift Sets & Combos", slug: "gift-sets-and-combos", description: "Curated gift boxes, value bundles, and special occasion sets.", display_order: 20 },
  { name: "Wholesale & Bulk Lots", slug: "wholesale-and-bulk", description: "Carton deals, dozen packs, and wholesale China market stock.", display_order: 21 },
  { name: "Solar & Power Solutions", slug: "solar-and-power", description: "Solar lights, rechargeable fans, inverters, and high-capacity power banks.", display_order: 22 },
];

export const FLYER_DEFAULT_CATEGORIES = CATEGORY_LIBRARY.slice(0, 10);

export const SIZE_PRESET_GROUPS = [
  {
    group: "Clothing",
    items: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "One Size", "Free Size"],
  },
  {
    group: "Shoes (EU)",
    items: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"],
  },
  {
    group: "Kids / Age",
    items: ["0-3M", "3-6M", "6-12M", "1-2Y", "2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-7Y", "8-10Y", "10-12Y"],
  },
  {
    group: "Bags / Volume / Pack",
    items: ["Mini", "Small", "Medium", "Large", "Extra Large", "50ml", "100ml", "250ml", "500ml", "1L", "2L", "5L"],
  },
];

export const SIZE_QUICK_BUNDLES = [
  { label: "Clothing (S–XL)", values: ["S", "M", "L", "XL"] },
  { label: "Full Clothing (S–3XL)", values: ["S", "M", "L", "XL", "2XL", "3XL"] },
  { label: "Women Shoes (37–42)", values: ["37", "38", "39", "40", "41", "42"] },
  { label: "Men Shoes (40–45)", values: ["40", "41", "42", "43", "44", "45"] },
];

export const COLOR_PRESETS = [
  { name: "Black", hex: "#0F172A" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Royal Blue", hex: "#1D4ED8" },
  { name: "Sapphire Blue", hex: "#0F4C81" },
  { name: "Sky Blue", hex: "#38BDF8" },
  { name: "Red", hex: "#DC2626" },
  { name: "Wine", hex: "#7F1D1D" },
  { name: "Burgundy", hex: "#881337" },
  { name: "Pink", hex: "#EC4899" },
  { name: "Blush Pink", hex: "#F9A8D4" },
  { name: "Rose Gold", hex: "#D4A373" },
  { name: "Gold", hex: "#D97706" },
  { name: "Silver", hex: "#CBD5E1" },
  { name: "Grey", hex: "#64748B" },
  { name: "Charcoal", hex: "#334155" },
  { name: "Brown", hex: "#78350F" },
  { name: "Coffee", hex: "#5C3A21" },
  { name: "Beige", hex: "#E7D8C9" },
  { name: "Cream", hex: "#FEF3C7" },
  { name: "Nude", hex: "#E6B89C" },
  { name: "Green", hex: "#16A34A" },
  { name: "Olive Green", hex: "#4D7C0F" },
  { name: "Mint", hex: "#6EE7B7" },
  { name: "Yellow", hex: "#EAB308" },
  { name: "Mustard", hex: "#CA8A04" },
  { name: "Orange", hex: "#EA580C" },
  { name: "Purple", hex: "#7C3AED" },
  { name: "Lilac", hex: "#C4B5FD" },
  { name: "Multicolor", hex: "conic-gradient(#EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6, #EF4444)" },
];

export function getColorSwatch(colorName) {
  const normalized = String(colorName || "").trim().toLowerCase();
  const exact = COLOR_PRESETS.find((c) => c.name.toLowerCase() === normalized);
  if (exact) return exact.hex;
  const partial = COLOR_PRESETS.find(
    (c) =>
      normalized.includes(c.name.toLowerCase()) ||
      c.name.toLowerCase().includes(normalized)
  );
  return partial ? partial.hex : "#94A3B8";
}
