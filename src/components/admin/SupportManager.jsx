"use client";

import React, { useMemo, useState } from "react";
import {
  Headphones,
  Loader2,
  Mail,
  MessageCircle,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { normalizeWhatsAppNumber } from "@/lib/utils";
import { confirmAction } from "@/lib/swal";

const STATUS_BADGE = {
  open: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200",
  in_progress:
    "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-200",
  resolved:
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200",
};

export function SupportManager({ initialTickets = [] }) {
  const [tickets, setTickets] = useState(initialTickets);
  const [filter, setFilter] = useState("all");
  const [notesDraft, setNotesDraft] = useState({});
  const [savingId, setSavingId] = useState(null);

  const filtered = useMemo(() => {
    if (filter === "all") return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  async function handleUpdateTicket(ticket, nextStatus, nextNotes) {
    setSavingId(ticket.id);
    try {
      const res = await fetch(`/api/support/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          admin_notes: nextNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update ticket.");
        return;
      }
      setTickets((prev) =>
        prev.map((t) => (t.id === ticket.id ? data.ticket : t))
      );
      toast.success("Support ticket updated");
    } catch {
      toast.error("Network error updating ticket.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(ticket) {
    const confirmed = await confirmAction({
      title: `Delete ticket ${ticket.ticket_number}?`,
      text: "This permanently removes the ticket from your inbox.",
      confirmText: "Yes, delete",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/support/${ticket.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete ticket.");
      return;
    }
    setTickets((prev) => prev.filter((t) => t.id !== ticket.id));
    toast.success("Ticket deleted");
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Support Inbox
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Track customer inquiries, delivery questions, and complaints logged
          from your storefront.
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: "all", label: `All (${tickets.length})` },
          {
            id: "open",
            label: `Open (${tickets.filter((t) => t.status === "open").length})`,
          },
          {
            id: "in_progress",
            label: `In Progress (${tickets.filter((t) => t.status === "in_progress").length})`,
          },
          {
            id: "resolved",
            label: `Resolved (${tickets.filter((t) => t.status === "resolved").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
              filter === tab.id
                ? "bg-[#0284C7] text-white shadow-xs shadow-sky-500/20"
                : "bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#0284C7]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-dashed border-sky-200 dark:border-slate-700 p-12 text-center">
          <Headphones className="h-11 w-11 text-[#0284C7]/50 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            No tickets in this view
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Messages submitted on your Support page will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((ticket) => {
            const draftNotes =
              notesDraft[ticket.id] !== undefined
                ? notesDraft[ticket.id]
                : ticket.admin_notes || "";

            return (
              <div
                key={ticket.id}
                className="bg-white dark:bg-[#0B172E] rounded-2xl border border-sky-100 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-sky-300">
                        {ticket.ticket_number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-200 text-[11px] font-bold">
                        {ticket.topic}
                      </span>
                      {ticket.order_number && (
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-mono font-bold">
                          Order: {ticket.order_number}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">
                      {ticket.subject}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      From <strong>{ticket.name}</strong> ({ticket.email}
                      {ticket.phone ? ` • ${ticket.phone}` : ""}) •{" "}
                      {new Date(ticket.created_at).toLocaleDateString("en-NG")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={ticket.status}
                      disabled={savingId === ticket.id}
                      onChange={(e) =>
                        handleUpdateTicket(ticket, e.target.value, draftNotes)
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                        STATUS_BADGE[ticket.status] || STATUS_BADGE.open
                      }`}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDelete(ticket)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label="Delete ticket"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 bg-sky-50/40 dark:bg-[#071124] rounded-xl p-4 border border-sky-100 dark:border-slate-800 whitespace-pre-line">
                  {ticket.message}
                </p>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-1">
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={draftNotes}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({
                          ...prev,
                          [ticket.id]: e.target.value,
                        }))
                      }
                      placeholder="Add internal resolution note..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-sky-50/40 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                    />
                    <button
                      type="button"
                      disabled={savingId === ticket.id}
                      onClick={() =>
                        handleUpdateTicket(ticket, ticket.status, draftNotes)
                      }
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {savingId === ticket.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>Save Note</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Re: [${ticket.ticket_number}] ${ticket.subject}`)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 text-xs font-bold text-[#0284C7] dark:text-sky-300 hover:bg-sky-50"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email</span>
                    </a>
                    {ticket.phone && (
                      <a
                        href={`https://wa.me/${normalizeWhatsAppNumber(ticket.phone)}?text=${encodeURIComponent(`Hello ${ticket.name}, regarding your support ticket ${ticket.ticket_number}:`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
