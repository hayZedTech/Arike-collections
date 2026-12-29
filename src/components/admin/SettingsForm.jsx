"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Building2,
  ImagePlus,
  Images,
  LayoutTemplate,
  Loader2,
  MessageCircle,
  RotateCcw,
  Save,
  Share2,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { compressImageForUpload } from "@/lib/imageCompression";
import { confirmAction } from "@/lib/swal";
import { AccountSecurityPanel } from "@/components/admin/AccountSecurityPanel";

const FALLBACK_HERO_MEDIA = {
  background: { url: "/images/hero-bg.jpg", public_id: "" },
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

const TABS = [
  { id: "hero", label: "Homepage & Hero", icon: LayoutTemplate },
  { id: "media", label: "Hero Images", icon: Images },
  { id: "bank", label: "Bank & Transfer", icon: Building2 },
  { id: "shipping", label: "Shipping & Pickup", icon: Truck },
  { id: "contact", label: "Phones & Socials", icon: Share2 },
  { id: "account", label: "Account & Security", icon: ShieldCheck },
];

function ensureHeroMedia(raw) {
  const highlights = FALLBACK_HERO_MEDIA.highlights.map((fb, i) => ({
    ...fb,
    ...(raw?.highlights?.[i] || {}),
  }));
  return {
    background: {
      ...FALLBACK_HERO_MEDIA.background,
      ...(raw?.background || {}),
    },
    highlights,
  };
}

export function SettingsForm({
  initialSettings,
  categories = [],
  currentUserEmail = "",
}) {
  const [form, setForm] = useState({
    ...initialSettings,
    hero_media: ensureHeroMedia(initialSettings.hero_media),
  });
  const [activeTab, setActiveTab] = useState("hero");
  const [uploadingSlot, setUploadingSlot] = useState(null);
  const [saving, setSaving] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateHighlightField(index, field, value) {
    setForm((prev) => {
      const nextHighlights = [...prev.hero_media.highlights];
      nextHighlights[index] = { ...nextHighlights[index], [field]: value };
      return {
        ...prev,
        hero_media: {
          ...prev.hero_media,
          highlights: nextHighlights,
        },
      };
    });
  }

  async function deleteCloudinaryIfCustom(publicId) {
    if (!publicId) return;
    await fetch("/api/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ public_id: publicId }),
    }).catch(() => {});
  }

  async function handleHeroImageUpload(slot, e) {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    setUploadingSlot(slot);
    try {
      let readyFile;
      try {
        readyFile = await compressImageForUpload(rawFile);
      } catch (compErr) {
        toast.error(
          compErr instanceof Error
            ? compErr.message
            : "Image exceeds the 4 MB upload limit."
        );
        return;
      }

      const fd = new FormData();
      fd.append("file", readyFile);
      fd.append("folder", "arike-collections/hero");

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Image upload failed.");
        return;
      }

      if (slot === "background") {
        const oldPublicId = form.hero_media.background.public_id;
        setForm((prev) => ({
          ...prev,
          hero_media: {
            ...prev.hero_media,
            background: { url: data.url, public_id: data.public_id },
          },
        }));
        await deleteCloudinaryIfCustom(oldPublicId);
        toast.success("Hero background uploaded — click Save All Changes!");
      } else {
        const idx = Number(slot.replace("highlight-", ""));
        const oldPublicId = form.hero_media.highlights[idx]?.public_id;
        setForm((prev) => {
          const nextHighlights = [...prev.hero_media.highlights];
          nextHighlights[idx] = {
            ...nextHighlights[idx],
            url: data.url,
            public_id: data.public_id,
          };
          return {
            ...prev,
            hero_media: {
              ...prev.hero_media,
              highlights: nextHighlights,
            },
          };
        });
        await deleteCloudinaryIfCustom(oldPublicId);
        toast.success(
          `Spotlight card ${idx + 1} uploaded — click Save All Changes!`
        );
      }
    } catch {
      toast.error("Failed to upload hero image.");
    } finally {
      setUploadingSlot(null);
      e.target.value = "";
    }
  }

  async function handleResetHeroImage(slot) {
    const confirmed = await confirmAction({
      title: "Reset image to default?",
      text: "This restores the default ArikeCollections image and deletes the uploaded file from Cloudinary.",
      confirmText: "Yes, reset",
      icon: "question",
      isDanger: false,
    });
    if (!confirmed) return;

    if (slot === "background") {
      const oldPublicId = form.hero_media.background.public_id;
      setForm((prev) => ({
        ...prev,
        hero_media: {
          ...prev.hero_media,
          background: { ...FALLBACK_HERO_MEDIA.background },
        },
      }));
      await deleteCloudinaryIfCustom(oldPublicId);
      toast.success("Background reset — click Save All Changes to publish.");
    } else {
      const idx = Number(slot.replace("highlight-", ""));
      const oldPublicId = form.hero_media.highlights[idx]?.public_id;
      setForm((prev) => {
        const nextHighlights = [...prev.hero_media.highlights];
        nextHighlights[idx] = {
          ...nextHighlights[idx],
          url: FALLBACK_HERO_MEDIA.highlights[idx].url,
          public_id: "",
        };
        return {
          ...prev,
          hero_media: {
            ...prev.hero_media,
            highlights: nextHighlights,
          },
        };
      });
      await deleteCloudinaryIfCustom(oldPublicId);
      toast.success("Card image reset — click Save All Changes to publish.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save settings.");
        return;
      }
      setForm({
        ...data.settings,
        hero_media: ensureHeroMedia(data.settings.hero_media),
      });
      toast.success("Storefront settings updated live!");
    } catch {
      toast.error("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-blue-100 dark:border-slate-700 text-[#0A2540] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#0F4C81]";

  const highlightLabels = [
    "Spotlight Card 1",
    "Spotlight Card 2",
    "Spotlight Card 3",
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0A2540] dark:text-white">
            Storefront &amp; Settings
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Customize hero copy, hero photos, bank transfer details, delivery
            defaults, socials, and admin security.
          </p>
        </div>

        {activeTab !== "account" && (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || Boolean(uploadingSlot)}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer shrink-0"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Save All Changes</span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? "bg-[#0F4C81] dark:bg-[#1D4ED8] text-white shadow-sm"
                  : "bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-700 text-slate-700 dark:text-slate-100"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "hero" && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-white via-[#F4F8FF] to-[#E6F0FF] dark:from-[#071124] dark:to-[#0C214A] border border-blue-100 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-3">
            <p className="text-[11px] uppercase tracking-widest text-[#0F4C81] dark:text-sky-300 font-bold">
              Live Hero Preview
            </p>
            {form.hero_badge && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0F2042] border border-blue-200 dark:border-sky-500/30 text-xs font-semibold text-[#0F4C81] dark:text-sky-200">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{form.hero_badge}</span>
              </div>
            )}
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A2540] dark:text-white leading-tight">
              {form.hero_title || "Your Hero Headline"}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {form.hero_subtitle || "Your hero subtitle description."}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
              <span className="px-4 py-2 rounded-full bg-[#0F4C81] text-white font-bold">
                {form.hero_cta_text || "Explore Collection"}
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                Badge: <strong>{form.hero_card_eyebrow}</strong> —{" "}
                {form.hero_card_title}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                value={form.announcement_text || ""}
                onChange={(e) =>
                  updateField("announcement_text", e.target.value)
                }
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Hero Top Badge
                </label>
                <input
                  type="text"
                  value={form.hero_badge || ""}
                  onChange={(e) => updateField("hero_badge", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={form.hero_cta_text || ""}
                  onChange={(e) => updateField("hero_cta_text", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Hero Main Headline
              </label>
              <input
                type="text"
                value={form.hero_title || ""}
                onChange={(e) => updateField("hero_title", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Hero Subtitle / Description
              </label>
              <textarea
                rows={3}
                value={form.hero_subtitle || ""}
                onChange={(e) => updateField("hero_subtitle", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-blue-50 dark:border-slate-800">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Hero Concierge Pill Eyebrow
                </label>
                <input
                  type="text"
                  value={form.hero_card_eyebrow || ""}
                  onChange={(e) =>
                    updateField("hero_card_eyebrow", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Hero Concierge Pill Title
                </label>
                <input
                  type="text"
                  value={form.hero_card_title || ""}
                  onChange={(e) =>
                    updateField("hero_card_title", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Footer About Description
              </label>
              <textarea
                rows={2}
                value={form.footer_about || ""}
                onChange={(e) => updateField("footer_about", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === "media" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
                  Hero Lookbook Main Photo
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Main right-side showcase image on the homepage (max 4 MB).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer">
                  {uploadingSlot === "background" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {uploadingSlot === "background"
                      ? "Uploading..."
                      : "Change Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={Boolean(uploadingSlot)}
                    onChange={(e) => handleHeroImageUpload("background", e)}
                    className="hidden"
                  />
                </label>

                {form.hero_media.background.url !==
                  FALLBACK_HERO_MEDIA.background.url && (
                  <button
                    type="button"
                    onClick={() => handleResetHeroImage("background")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-blue-100 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden border border-blue-100 dark:border-slate-700 bg-slate-100">
              <Image
                src={form.hero_media.background.url}
                alt="Hero showcase"
                fill
                sizes="900px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
              3 Department Spotlight Cards
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {form.hero_media.highlights.map((card, idx) => {
                const slot = `highlight-${idx}`;
                const isUploading = uploadingSlot === slot;
                const isCustomImg =
                  card.url !== FALLBACK_HERO_MEDIA.highlights[idx].url;

                return (
                  <div
                    key={slot}
                    className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-4 sm:p-5 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
                  >
                    <div className="md:col-span-4 space-y-2.5">
                      <p className="text-xs font-bold text-[#0F4C81] dark:text-sky-300">
                        {highlightLabels[idx]}
                      </p>
                      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-blue-100 dark:border-slate-700">
                        <Image
                          src={card.url}
                          alt={card.title}
                          fill
                          sizes="280px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-200 text-xs font-bold cursor-pointer">
                          {isUploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {isUploading ? "Uploading..." : "Upload Photo"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={Boolean(uploadingSlot)}
                            onChange={(e) => handleHeroImageUpload(slot, e)}
                            className="hidden"
                          />
                        </label>

                        {isCustomImg && (
                          <button
                            type="button"
                            onClick={() => handleResetHeroImage(slot)}
                            className="p-2 rounded-xl border border-blue-100 text-slate-600 cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-100 mb-1">
                          Card Title
                        </label>
                        <input
                          type="text"
                          value={card.title}
                          onChange={(e) =>
                            updateHighlightField(idx, "title", e.target.value)
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-100 mb-1">
                          Badge Tag
                        </label>
                        <input
                          type="text"
                          value={card.tag}
                          onChange={(e) =>
                            updateHighlightField(idx, "tag", e.target.value)
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-100 mb-1">
                          Destination Link
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <select
                            value={
                              categories.some(
                                (c) => `/shop?category=${c.slug}` === card.href
                              )
                                ? card.href
                                : ""
                            }
                            onChange={(e) => {
                              if (e.target.value) {
                                updateHighlightField(
                                  idx,
                                  "href",
                                  e.target.value
                                );
                              }
                            }}
                            className={inputClass}
                          >
                            <option value="">Quick-pick department...</option>
                            <option value="/shop">All Products (/shop)</option>
                            {categories.map((cat) => (
                              <option
                                key={cat.id}
                                value={`/shop?category=${cat.slug}`}
                              >
                                {cat.name}
                              </option>
                            ))}
                          </select>

                          <input
                            type="text"
                            value={card.href}
                            onChange={(e) =>
                              updateHighlightField(idx, "href", e.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === "bank" && (
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-blue-50 dark:border-slate-800">
            <div className="h-9 w-9 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
                Bank Transfer Account Details
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Displayed on the Order Confirmation page with one-click copy.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Bank Name
              </label>
              <input
                type="text"
                value={form.bank_name || ""}
                onChange={(e) => updateField("bank_name", e.target.value)}
                placeholder="e.g. GTBank, OPay, Moniepoint"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Account Name
              </label>
              <input
                type="text"
                value={form.account_name || ""}
                onChange={(e) => updateField("account_name", e.target.value)}
                placeholder="e.g. ArikeCollections"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Account Number
              </label>
              <input
                type="text"
                value={form.account_number || ""}
                onChange={(e) => updateField("account_number", e.target.value)}
                placeholder="e.g. 0123456789"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === "shipping" && (
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-blue-50 dark:border-slate-800">
            <div className="h-9 w-9 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
                Default Delivery Fee &amp; Store Pickup
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Set fallback delivery fee, free-shipping threshold, and pickup
                options. Per-state fees can be edited in Promos &amp; Shipping.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Default Delivery Fee (₦)
              </label>
              <input
                type="number"
                min="0"
                value={form.default_delivery_fee ?? 0}
                onChange={(e) =>
                  updateField("default_delivery_fee", e.target.value)
                }
                className={inputClass}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Leave 0 if delivery cost is confirmed with customers on
                WhatsApp.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                Free Shipping Minimum Order (₦, Optional)
              </label>
              <input
                type="number"
                min="0"
                value={form.free_shipping_threshold ?? ""}
                onChange={(e) =>
                  updateField("free_shipping_threshold", e.target.value)
                }
                placeholder="e.g. 100000"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-blue-50 dark:border-slate-800 space-y-3">
              <label className="inline-flex items-center gap-2.5 text-sm font-bold text-[#0A2540] dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.pickup_enabled)}
                  onChange={(e) =>
                    updateField("pickup_enabled", e.target.checked)
                  }
                  className="rounded border-slate-300 text-[#0F4C81]"
                />
                <span>Enable Store Pickup option at Checkout</span>
              </label>

              {form.pickup_enabled && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Pickup Location &amp; Instructions
                  </label>
                  <input
                    type="text"
                    value={form.pickup_instructions || ""}
                    onChange={(e) =>
                      updateField("pickup_instructions", e.target.value)
                    }
                    placeholder="e.g. Ikeja Pickup Hub — Mon–Sat 9am to 6pm"
                    className={inputClass}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "contact" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-blue-50 dark:border-slate-800">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
                  Store Identity &amp; Phone Numbers
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Store Name
                </label>
                <input
                  type="text"
                  required
                  value={form.store_name || ""}
                  onChange={(e) => updateField("store_name", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Footer Tagline
                </label>
                <input
                  type="text"
                  value={form.tagline || ""}
                  onChange={(e) => updateField("tagline", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Primary WhatsApp Number *
                </label>
                <input
                  type="text"
                  required
                  value={form.whatsapp_number || ""}
                  onChange={(e) =>
                    updateField("whatsapp_number", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Secondary Phone Number (Optional)
                </label>
                <input
                  type="text"
                  value={form.secondary_phone || ""}
                  onChange={(e) =>
                    updateField("secondary_phone", e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={form.contact_email || ""}
                  onChange={(e) => updateField("contact_email", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Store Address (Optional)
                </label>
                <input
                  type="text"
                  value={form.store_address || ""}
                  onChange={(e) => updateField("store_address", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-blue-50 dark:border-slate-800">
              <div className="h-9 w-9 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center">
                <Share2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
                  Social Media Links
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Leave any field blank to hide that network in the footer.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={form.instagram_handle || ""}
                  onChange={(e) =>
                    updateField("instagram_handle", e.target.value)
                  }
                  placeholder="arikecollections"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  TikTok Handle
                </label>
                <input
                  type="text"
                  value={form.tiktok_handle || ""}
                  onChange={(e) => updateField("tiktok_handle", e.target.value)}
                  placeholder="arikecollections"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Facebook URL / Username
                </label>
                <input
                  type="text"
                  value={form.facebook_url || ""}
                  onChange={(e) => updateField("facebook_url", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  X / Twitter Handle
                </label>
                <input
                  type="text"
                  value={form.twitter_handle || ""}
                  onChange={(e) =>
                    updateField("twitter_handle", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "account" && (
        <AccountSecurityPanel currentUserEmail={currentUserEmail} />
      )}

      {activeTab !== "account" && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || Boolean(uploadingSlot)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-blue-900/15 transition-all cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Save All Changes</span>
          </button>
        </div>
      )}
    </div>
  );
}
