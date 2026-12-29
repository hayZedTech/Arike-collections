import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import {
  buildStoredHeroMedia,
  DEFAULT_STORE_SETTINGS,
  normalizeGlobalConfig,
  normalizeHeroMedia,
} from "@/lib/data";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ settings: DEFAULT_STORE_SETTINGS });
  }

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ settings: DEFAULT_STORE_SETTINGS });
  }

  return NextResponse.json({
    settings: {
      ...DEFAULT_STORE_SETTINGS,
      ...data,
      hero_media: normalizeHeroMedia(data.hero_media),
      global_config: normalizeGlobalConfig(data.hero_media?._global_config),
    },
  });
}

export async function PATCH(request) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();

    const defaultDeliveryFee = Number(body.default_delivery_fee ?? 0);
    const rawThreshold = body.free_shipping_threshold;
    const freeShippingThreshold =
      rawThreshold !== undefined &&
      rawThreshold !== null &&
      rawThreshold !== ""
        ? Number(rawThreshold)
        : null;

    const { data: existingRow } = await supabase
      .from("store_settings")
      .select("hero_media")
      .eq("id", 1)
      .maybeSingle();

    const existingHeroMedia = existingRow?.hero_media || {};

    const payload = {
      id: 1,
      store_name: String(
        body.store_name ?? DEFAULT_STORE_SETTINGS.store_name
      ).trim(),
      tagline: String(body.tagline ?? DEFAULT_STORE_SETTINGS.tagline).trim(),
      announcement_text: String(
        body.announcement_text ?? DEFAULT_STORE_SETTINGS.announcement_text
      ).trim(),
      hero_badge: String(
        body.hero_badge ?? DEFAULT_STORE_SETTINGS.hero_badge
      ).trim(),
      hero_title: String(
        body.hero_title ?? DEFAULT_STORE_SETTINGS.hero_title
      ).trim(),
      hero_subtitle: String(
        body.hero_subtitle ?? DEFAULT_STORE_SETTINGS.hero_subtitle
      ).trim(),
      hero_cta_text: String(
        body.hero_cta_text ?? DEFAULT_STORE_SETTINGS.hero_cta_text
      ).trim(),
      hero_card_eyebrow: String(
        body.hero_card_eyebrow ?? DEFAULT_STORE_SETTINGS.hero_card_eyebrow
      ).trim(),
      hero_card_title: String(
        body.hero_card_title ?? DEFAULT_STORE_SETTINGS.hero_card_title
      ).trim(),
      footer_about: String(
        body.footer_about ?? DEFAULT_STORE_SETTINGS.footer_about
      ).trim(),
      bank_name: String(body.bank_name ?? "").trim(),
      account_name: String(body.account_name ?? "").trim(),
      account_number: String(body.account_number ?? "").trim(),
      whatsapp_number: String(
        body.whatsapp_number ?? DEFAULT_STORE_SETTINGS.whatsapp_number
      ).trim(),
      secondary_phone: String(body.secondary_phone ?? "").trim(),
      contact_email: String(
        body.contact_email ?? DEFAULT_STORE_SETTINGS.contact_email
      ).trim(),
      store_address: String(body.store_address ?? "").trim(),
      instagram_handle: String(body.instagram_handle ?? "").trim(),
      tiktok_handle: String(body.tiktok_handle ?? "").trim(),
      facebook_url: String(body.facebook_url ?? "").trim(),
      twitter_handle: String(body.twitter_handle ?? "").trim(),
      default_delivery_fee:
        Number.isNaN(defaultDeliveryFee) || defaultDeliveryFee < 0
          ? 0
          : defaultDeliveryFee,
      free_shipping_threshold:
        freeShippingThreshold !== null &&
        !Number.isNaN(freeShippingThreshold) &&
        freeShippingThreshold >= 0
          ? freeShippingThreshold
          : null,
      pickup_enabled: Boolean(body.pickup_enabled),
      pickup_instructions: String(body.pickup_instructions ?? "").trim(),
      hero_media: buildStoredHeroMedia(body.hero_media, {
        globalConfig:
          body.global_config !== undefined
            ? body.global_config
            : existingHeroMedia._global_config,
        productMetaMap: existingHeroMedia._product_meta,
      }),
    };

    const { data, error } = await supabase
      .from("store_settings")
      .upsert(payload, { onConflict: "id" })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("settings", { expire: 0 });
    revalidateTag("products", { expire: 0 });
    return NextResponse.json({
      settings: {
        ...DEFAULT_STORE_SETTINGS,
        ...data,
        hero_media: normalizeHeroMedia(data.hero_media),
        global_config: normalizeGlobalConfig(data.hero_media?._global_config),
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update settings.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
