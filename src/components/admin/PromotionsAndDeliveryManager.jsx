"use client";

import React, { useState } from "react";
import {
  Check,
  Loader2,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatNaira } from "@/lib/utils";
import { confirmAction } from "@/lib/swal";

const EMPTY_PROMO = {
  code: "",
  description: "",
  discount_type: "percentage",
  discount_value: "",
  min_order_amount: "0",
  max_discount_amount: "",
  max_uses: "",
  expires_at: "",
};

export function PromotionsAndDeliveryManager({
  initialPromos = [],
  initialZones = [],
}) {
  const [promos, setPromos] = useState(initialPromos);
  const [zones, setZones] = useState(initialZones);
  const [tab, setTab] = useState("promos");

  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [promoForm, setPromoForm] = useState(EMPTY_PROMO);
  const [savingPromo, setSavingPromo] = useState(false);

  const [seedingZones, setSeedingZones] = useState(false);
  const [savingZoneId, setSavingZoneId] = useState(null);
  const [zoneEdits, setZoneEdits] = useState({});

  async function handleCreatePromo(e) {
    e.preventDefault();
    setSavingPromo(true);
    try {
      const res = await fetch("/api/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(promoForm),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create promo code.");
        return;
      }
      setPromos((prev) => [data.promo, ...prev]);
      setPromoForm(EMPTY_PROMO);
      setPromoModalOpen(false);
      toast.success(`Promo code ${data.promo.code} created!`);
    } catch {
      toast.error("Network error creating promo code.");
    } finally {
      setSavingPromo(false);
    }
  }

  async function handleTogglePromo(promo) {
    const res = await fetch(`/api/promos/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !promo.is_active }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Update failed.");
      return;
    }
    setPromos((prev) =>
      prev.map((p) => (p.id === promo.id ? data.promo : p))
    );
    toast.success(
      data.promo.is_active ? "Promo code activated" : "Promo code paused"
    );
  }

  async function handleDeletePromo(promo) {
    const confirmed = await confirmAction({
      title: `Delete promo "${promo.code}"?`,
      text: "Customers will no longer be able to apply this code at checkout.",
      confirmText: "Yes, delete",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/promos/${promo.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete promo code.");
      return;
    }
    setPromos((prev) => prev.filter((p) => p.id !== promo.id));
    toast.success("Promo code deleted");
  }

  async function handleSeedStates() {
    setSeedingZones(true);
    try {
      const res = await fetch("/api/delivery-zones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_states" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not load states.");
        return;
      }
      setZones(data.zones || []);
      toast.success("All 37 Nigerian states loaded!");
    } catch {
      toast.error("Network error loading delivery zones.");
    } finally {
      setSeedingZones(false);
    }
  }

  function getZoneValue(zone, field) {
    return zoneEdits[zone.id]?.[field] ?? zone[field];
  }

  function setZoneField(zoneId, field, value) {
    setZoneEdits((prev) => ({
      ...prev,
      [zoneId]: {
        ...(prev[zoneId] || {}),
        [field]: value,
      },
    }));
  }

  async function handleSaveZone(zone) {
    setSavingZoneId(zone.id);
    try {
      const draft = zoneEdits[zone.id] || {};
      const res = await fetch("/api/delivery-zones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: zone.id,
          fee: draft.fee !== undefined ? Number(draft.fee) : Number(zone.fee),
          estimated_days:
            draft.estimated_days !== undefined
              ? draft.estimated_days
              : zone.estimated_days,
          is_active:
            draft.is_active !== undefined ? draft.is_active : zone.is_active,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update zone.");
        return;
      }
      setZones((prev) =>
        prev.map((z) => (z.id === zone.id ? data.zone : z))
      );
      setZoneEdits((prev) => {
        const copy = { ...prev };
        delete copy[zone.id];
        return copy;
      });
      toast.success(`${zone.state} delivery rate saved`);
    } catch {
      toast.error("Failed to save delivery zone.");
    } finally {
      setSavingZoneId(null);
    }
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Promos &amp; Shipping Rates
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Create discount codes for campaigns and configure state-by-state
            delivery fees.
          </p>
        </div>

        {tab === "promos" && (
          <button
            type="button"
            onClick={() => setPromoModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-semibold shadow-md shadow-sky-500/20 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>New Promo Code</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("promos")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === "promos"
              ? "bg-[#0284C7] text-white shadow-xs shadow-sky-500/20"
              : "bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0284C7]"
          }`}
        >
          <Tag className="h-4 w-4" />
          <span>Promo Codes ({promos.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("zones")}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
            tab === "zones"
              ? "bg-[#0284C7] text-white shadow-xs shadow-sky-500/20"
              : "bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0284C7]"
          }`}
        >
          <Truck className="h-4 w-4" />
          <span>State Delivery Rates ({zones.length})</span>
        </button>
      </div>

      {tab === "promos" ? (
        promos.length === 0 ? (
          <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-dashed border-sky-200 dark:border-slate-700 p-12 text-center space-y-3">
            <Tag className="h-11 w-11 text-[#0284C7]/50 mx-auto" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              No promo codes yet
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              Create percentage or Naira discount codes for flash sales, VIP
              customers, or seasonal launches.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {promos.map((promo) => (
              <div
                key={promo.id}
                className="bg-white dark:bg-[#0B172E] rounded-2xl border border-sky-100 dark:border-slate-800 p-5 flex flex-col gap-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-3 py-1 rounded-lg bg-sky-50 dark:bg-[#0284C7]/25 text-[#0284C7] dark:text-sky-200 font-mono font-extrabold text-sm border border-sky-200 dark:border-sky-500/30">
                      {promo.code}
                    </span>
                    <p className="text-base font-bold text-slate-900 dark:text-white mt-2">
                      {promo.discount_type === "percentage"
                        ? `${promo.discount_value}% OFF`
                        : `${formatNaira(Number(promo.discount_value))} OFF`}
                    </p>
                    {promo.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {promo.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTogglePromo(promo)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                      promo.is_active
                        ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200"
                    }`}
                  >
                    {promo.is_active ? "Active" : "Paused"}
                  </button>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap gap-x-4 gap-y-1 pt-2 border-t border-sky-100 dark:border-slate-800">
                  <span>
                    Min spend: {formatNaira(Number(promo.min_order_amount || 0))}
                  </span>
                  <span>
                    Used: {promo.times_used}
                    {promo.max_uses ? ` / ${promo.max_uses}` : ""}
                  </span>
                  {promo.expires_at && (
                    <span>
                      Expires:{" "}
                      {new Date(promo.expires_at).toLocaleDateString("en-NG")}
                    </span>
                  )}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleDeletePromo(promo)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Code</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {zones.length === 0 ? (
            <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-dashed border-sky-200 dark:border-slate-700 p-12 text-center space-y-4">
              <Truck className="h-11 w-11 text-[#0284C7]/50 mx-auto" />
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  No delivery zones loaded yet
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
                  Load all 37 Nigerian states in one click, then set custom
                  delivery fees for any state (leave 0 for WhatsApp confirmation).
                </p>
              </div>
              <button
                type="button"
                disabled={seedingZones}
                onClick={handleSeedStates}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] text-white text-sm font-bold shadow-md shadow-sky-500/20 cursor-pointer"
              >
                {seedingZones ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>Load All 37 Nigerian States</span>
              </button>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-sky-100 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sky-50/70 dark:bg-[#071124] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                    <tr>
                      <th className="px-5 py-3">State</th>
                      <th className="px-5 py-3">Delivery Fee (₦)</th>
                      <th className="px-5 py-3">Est. Transit Window</th>
                      <th className="px-5 py-3">Active</th>
                      <th className="px-5 py-3 text-right">Save</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100 dark:divide-slate-800">
                    {zones.map((zone) => {
                      const dirty = Boolean(zoneEdits[zone.id]);
                      return (
                        <tr key={zone.id}>
                          <td className="px-5 py-3 font-bold text-slate-900 dark:text-white">
                            {zone.state}
                          </td>
                          <td className="px-5 py-3">
                            <input
                              type="number"
                              min="0"
                              value={getZoneValue(zone, "fee")}
                              onChange={(e) =>
                                setZoneField(zone.id, "fee", e.target.value)
                              }
                              className="w-32 px-3 py-1.5 rounded-lg bg-sky-50/40 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:border-[#0284C7]"
                            />
                          </td>
                          <td className="px-5 py-3">
                            <input
                              type="text"
                              value={getZoneValue(zone, "estimated_days")}
                              onChange={(e) =>
                                setZoneField(
                                  zone.id,
                                  "estimated_days",
                                  e.target.value
                                )
                              }
                              className="w-44 px-3 py-1.5 rounded-lg bg-sky-50/40 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm focus:outline-none focus:border-[#0284C7]"
                            />
                          </td>
                          <td className="px-5 py-3">
                            <input
                              type="checkbox"
                              checked={Boolean(getZoneValue(zone, "is_active"))}
                              onChange={(e) =>
                                setZoneField(
                                  zone.id,
                                  "is_active",
                                  e.target.checked
                                )
                              }
                              className="rounded border-slate-300 text-[#0284C7]"
                            />
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              disabled={!dirty || savingZoneId === zone.id}
                              onClick={() => handleSaveZone(zone)}
                              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                dirty
                                  ? "bg-[#0284C7] text-white hover:bg-[#0369A1]"
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-default"
                              }`}
                            >
                              {savingZoneId === zone.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              <span>Save</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {promoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Create Promo Code
              </h2>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="p-2 rounded-full text-slate-500 hover:bg-sky-50 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePromo} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={promoForm.code}
                    onChange={(e) =>
                      setPromoForm((p) => ({
                        ...p,
                        code: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="e.g. ARIKE10"
                    className={`${inputClass} font-mono uppercase`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Discount Type *
                  </label>
                  <select
                    value={promoForm.discount_type}
                    onChange={(e) =>
                      setPromoForm((p) => ({
                        ...p,
                        discount_type: e.target.value,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₦)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={promoForm.discount_value}
                    onChange={(e) =>
                      setPromoForm((p) => ({
                        ...p,
                        discount_value: e.target.value,
                      }))
                    }
                    placeholder={
                      promoForm.discount_type === "percentage" ? "10" : "2000"
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Min Order Subtotal (₦)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={promoForm.min_order_amount}
                    onChange={(e) =>
                      setPromoForm((p) => ({
                        ...p,
                        min_order_amount: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Max Uses (Optional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={promoForm.max_uses}
                    onChange={(e) =>
                      setPromoForm((p) => ({ ...p, max_uses: e.target.value }))
                    }
                    placeholder="Unlimited"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={promoForm.expires_at}
                    onChange={(e) =>
                      setPromoForm((p) => ({
                        ...p,
                        expires_at: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={promoForm.description}
                  onChange={(e) =>
                    setPromoForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="e.g. Launch welcome discount"
                  className={inputClass}
                />
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(false)}
                  className="px-4 py-2.5 rounded-full border border-sky-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPromo}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-sm font-bold shadow-md shadow-sky-500/20 cursor-pointer"
                >
                  {savingPromo && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Create Code</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
