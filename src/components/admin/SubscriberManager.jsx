"use client";

import React, { useMemo, useState } from "react";
import { Download, MailCheck, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { confirmAction } from "@/lib/swal";

export function SubscriberManager({ initialSubscribers = [] }) {
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter(
      (s) =>
        s.email.toLowerCase().includes(q) ||
        (s.name && s.name.toLowerCase().includes(q))
    );
  }, [subscribers, search]);

  function handleExportCsv() {
    const rows = [
      ["Email", "Name", "Phone", "Subscribed At"],
      ...filtered.map((s) => [
        s.email,
        s.name || "",
        s.phone || "",
        new Date(s.created_at).toISOString(),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arike-vip-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Subscribers CSV exported");
  }

  async function handleDelete(sub) {
    const confirmed = await confirmAction({
      title: "Remove subscriber?",
      text: `Remove ${sub.email} from your VIP mailing list?`,
      confirmText: "Yes, remove",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/subscribers/${sub.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Failed to remove subscriber.");
      return;
    }
    setSubscribers((prev) => prev.filter((s) => s.id !== sub.id));
    toast.success("Subscriber removed");
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0A2540] dark:text-white">
            VIP Mailing List
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Shoppers who signed up for new arrival drops and promo alerts.
          </p>
        </div>

        {filtered.length > 0 && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#0B172E] border border-blue-200 dark:border-slate-700 text-[#0F4C81] dark:text-sky-200 text-xs sm:text-sm font-bold cursor-pointer self-start sm:self-auto"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV ({filtered.length})</span>
          </button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search subscriber emails..."
          className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0B172E] border border-blue-100 dark:border-slate-700 text-sm text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-dashed border-blue-200 dark:border-slate-700 p-12 text-center">
          <MailCheck className="h-11 w-11 text-[#0F4C81]/40 mx-auto mb-3" />
          <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
            No VIP subscribers yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Subscribers who sign up from the storefront footer will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 shadow-xs overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FBFF] dark:bg-[#071124] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
              <tr>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50 dark:divide-slate-800">
              {filtered.map((sub) => (
                <tr key={sub.id}>
                  <td className="px-5 py-3 font-semibold text-[#0A2540] dark:text-white">
                    {sub.email}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500 dark:text-slate-300">
                    {new Date(sub.created_at).toLocaleDateString("en-NG", {
                      dateStyle: "medium",
                    })}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(sub)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Remove subscriber"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
