"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileImage,
  MessageCircle,
  Printer,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildCustomerWhatsAppUrl,
  formatNaira,
  ORDER_STATUS_META,
} from "@/lib/utils";
import { confirmAction } from "@/lib/swal";
import { ResponsiveMobileCard } from "@/components/admin/ResponsiveMobileCard";
import { TablePagination } from "@/components/admin/TablePagination";
import { ImageLightbox } from "@/components/store/ImageLightbox";

const ALL_STATUSES = [
  "pending_payment",
  "payment_confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

function csvEscape(val) {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function OrderManager({ initialOrders, storeName = "ArikeCollections" }) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [proofPreviewOrder, setProofPreviewOrder] = useState(null);
  const [slipOrder, setSlipOrder] = useState(null);
  const [dateFilter, setDateFilter] = useState("all");
  const [receiptFilter, setReceiptFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [nowMs] = useState(() => Date.now());
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (statusFilter !== "all") {
      list = list.filter((o) => o.status === statusFilter);
    }
    if (receiptFilter === "has_receipt") {
      list = list.filter((o) => Boolean(o.payment_proof_url));
    } else if (receiptFilter === "no_receipt") {
      list = list.filter((o) => !o.payment_proof_url);
    }
    if (dateFilter !== "all") {
      const startOfToday = new Date(nowMs);
      startOfToday.setHours(0, 0, 0, 0);
      const cutoff =
        dateFilter === "today"
          ? startOfToday.getTime()
          : dateFilter === "7d"
            ? nowMs - 7 * 24 * 60 * 60 * 1000
            : nowMs - 30 * 24 * 60 * 60 * 1000;
      list = list.filter(
        (o) => o.created_at && new Date(o.created_at).getTime() >= cutoff
      );
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          o.customer_phone.toLowerCase().includes(q) ||
          o.delivery_state.toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    if (sortBy === "newest") {
      sorted.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    } else if (sortBy === "oldest") {
      sorted.sort(
        (a, b) =>
          new Date(a.created_at || 0).getTime() -
          new Date(b.created_at || 0).getTime()
      );
    } else if (sortBy === "total_desc") {
      sorted.sort((a, b) => Number(b.total_amount) - Number(a.total_amount));
    } else if (sortBy === "total_asc") {
      sorted.sort((a, b) => Number(a.total_amount) - Number(b.total_amount));
    }
    return sorted;
  }, [orders, statusFilter, receiptFilter, dateFilter, searchQuery, sortBy, nowMs]);

  const hasActiveFilters =
    statusFilter !== "all" ||
    receiptFilter !== "all" ||
    dateFilter !== "all" ||
    Boolean(searchQuery.trim()) ||
    sortBy !== "newest";

  function resetOrderFilters() {
    setStatusFilter("all");
    setReceiptFilter("all");
    setDateFilter("all");
    setSearchQuery("");
    setSortBy("newest");
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredOrders.slice(start, start + PAGE_SIZE);
  }, [filteredOrders, safePage]);

  function handleExportCsv() {
    const headers = [
      "Order Number",
      "Date",
      "Customer Name",
      "Phone",
      "Email",
      "Fulfillment",
      "Address",
      "State",
      "Promo Code",
      "Subtotal",
      "Discount",
      "Delivery Fee",
      "Total",
      "Status",
      "Receipt Uploaded",
    ];
    const rows = filteredOrders.map((o) => [
      o.order_number,
      new Date(o.created_at).toISOString(),
      o.customer_name,
      o.customer_phone,
      o.customer_email || "",
      o.delivery_method || "delivery",
      o.delivery_address,
      o.delivery_state,
      o.promo_code || "",
      o.subtotal,
      o.discount_amount || 0,
      o.delivery_fee || 0,
      o.total,
      o.status,
      o.payment_proof_url ? "Yes" : "No",
    ]);

    const csvContent = [
      headers.map(csvEscape).join(","),
      ...rows.map((r) => r.map(csvEscape).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `arike-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Orders CSV exported");
  }

  async function handleStatusChange(order, nextStatus) {
    if (nextStatus === "cancelled" && order.status !== "cancelled") {
      const confirmed = await confirmAction({
        title: `Cancel order ${order.order_number}?`,
        text: `Are you sure you want to mark ${order.customer_name}'s order as cancelled? Product stock will be restored automatically.`,
        confirmText: "Yes, cancel & restore stock",
        icon: "warning",
        isDanger: true,
      });
      if (!confirmed) return;
    }

    setUpdatingId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not update order status.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? data.order : o))
      );
      toast.success(
        data.stockChanged
          ? `Order updated (${ORDER_STATUS_META[nextStatus].label}) & inventory synced!`
          : data.emailNotification?.sent
            ? `Order marked as ${ORDER_STATUS_META[nextStatus].label} — customer emailed!`
            : `Order marked as ${ORDER_STATUS_META[nextStatus].label}`
      );
    } catch {
      toast.error("Network error while updating status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDeleteOrder(order) {
    const confirmed = await confirmAction({
      title: `Delete order ${order.order_number}?`,
      text: `This permanently deletes ${order.customer_name}'s order record.`,
      confirmText: "Yes, delete order",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    const res = await fetch(`/api/orders/${order.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete order.");
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    toast.success("Order deleted");
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Orders
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Inspect uploaded transfer receipts, verify payments, print packing
            slips, and export reports.
          </p>
        </div>

        {filteredOrders.length > 0 && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 hover:bg-sky-50 text-[#0284C7] dark:text-sky-200 text-xs sm:text-sm font-bold shadow-2xs transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV ({filteredOrders.length})</span>
          </button>
        )}
      </div>

      {/* Search + Status Pills */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by AC- ref, customer, phone, or state..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter orders by date"
              className="px-3.5 py-2 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7] cursor-pointer"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>

            <select
              value={receiptFilter}
              onChange={(e) => {
                setReceiptFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter orders by receipt"
              className="px-3.5 py-2 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-[#0284C7] cursor-pointer"
            >
              <option value="all">All Receipts</option>
              <option value="has_receipt">Receipt Uploaded</option>
              <option value="no_receipt">No Receipt Yet</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort orders"
              className="px-3.5 py-2 rounded-full bg-sky-50 dark:bg-[#0284C7]/20 border border-sky-200 dark:border-sky-500/40 text-xs font-bold text-[#0284C7] dark:text-sky-200 focus:outline-none cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="total_desc">Amount: High to Low</option>
              <option value="total_asc">Amount: Low to High</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetOrderFilters}
                className="px-3 py-2 rounded-full text-xs font-bold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setStatusFilter("all");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
              statusFilter === "all"
                ? "bg-[#0284C7] text-white shadow-xs shadow-sky-500/20"
                : "bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:border-[#0284C7]"
            }`}
          >
            All ({orders.length})
          </button>
          {ALL_STATUSES.map((status) => {
            const count = orders.filter((o) => o.status === status).length;
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  statusFilter === status
                    ? "bg-[#0284C7] text-white shadow-xs shadow-sky-500/20"
                    : "bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:border-[#0284C7]"
                }`}
              >
                {ORDER_STATUS_META[status].label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-dashed border-sky-200 dark:border-slate-700 p-12 text-center">
          <ShoppingCart className="h-12 w-12 text-[#0284C7]/50 mx-auto mb-3" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            No matching orders
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Customer checkout orders will appear here automatically.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden lg:block bg-white dark:bg-[#0B172E] rounded-2xl border border-sky-100 dark:border-slate-800 shadow-xs overflow-hidden">
            <table className="w-full text-left text-sm">
                <thead className="bg-sky-50/70 dark:bg-[#071124] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                  <tr>
                    <th className="px-5 py-3.5">Order Ref</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Receipt</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100 dark:divide-slate-800">
                  {paginatedOrders.map((order) => {
                    const expanded = expandedId === order.id;
                    const meta =
                      ORDER_STATUS_META[order.status] ||
                      ORDER_STATUS_META.pending_payment;

                    return (
                      <React.Fragment key={order.id}>
                        <tr className="hover:bg-sky-50/40 dark:hover:bg-slate-800/40">
                          <td className="px-5 py-3.5">
                            <p className="font-bold font-mono text-[#0284C7] dark:text-sky-300">
                              {order.order_number}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-300">
                              {new Date(order.created_at).toLocaleDateString(
                                "en-NG",
                                { dateStyle: "medium" }
                              )}
                            </p>
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {order.customer_name}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              {order.customer_phone} • {order.delivery_state}
                            </p>
                          </td>
                          <td className="px-5 py-3.5">
                            {order.payment_proof_url ? (
                              <button
                                type="button"
                                onClick={() => setProofPreviewOrder(order)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 text-xs font-bold cursor-pointer hover:bg-emerald-100"
                              >
                                <FileImage className="h-3.5 w-3.5" />
                                <span>View Proof</span>
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">
                                None uploaded
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                            {formatNaira(Number(order.total))}
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              value={order.status}
                              disabled={updatingId === order.id}
                              onChange={(e) =>
                                handleStatusChange(order, e.target.value)
                              }
                              className={`px-2.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer focus:outline-none ${meta.colorClass}`}
                            >
                              {ALL_STATUSES.map((st) => (
                                <option
                                  key={st}
                                  value={st}
                                  className="bg-white text-slate-900"
                                >
                                  {ORDER_STATUS_META[st].label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedId(expanded ? null : order.id)
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
                              >
                                {expanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                                <span>Items</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setSlipOrder(order)}
                                title="Packing Slip"
                                className="p-1.5 rounded-lg bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 hover:bg-sky-100 cursor-pointer"
                              >
                                <Printer className="h-4 w-4" />
                              </button>

                              <a
                                href={buildCustomerWhatsAppUrl(
                                  order.customer_phone,
                                  order.order_number,
                                  order.customer_name,
                                  storeName
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 text-xs font-bold"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>Chat</span>
                              </a>

                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(order)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                aria-label="Delete order"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {expanded && (
                          <tr className="bg-sky-50/40 dark:bg-[#071124]">
                            <td colSpan={6} className="px-6 py-4 space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                                <div>
                                  <p className="font-semibold text-slate-500 dark:text-slate-300">
                                    Delivery Address
                                  </p>
                                  <p className="text-slate-900 dark:text-white mt-0.5">
                                    {order.delivery_address},{" "}
                                    {order.delivery_state}
                                  </p>
                                </div>
                                {order.payment_reference && (
                                  <div>
                                    <p className="font-semibold text-slate-500 dark:text-slate-300">
                                      Transfer Reference
                                    </p>
                                    <p className="text-slate-900 dark:text-white mt-0.5">
                                      {order.payment_reference}
                                    </p>
                                  </div>
                                )}
                                {order.notes && (
                                  <div>
                                    <p className="font-semibold text-slate-500 dark:text-slate-300">
                                      Customer Note
                                    </p>
                                    <p className="text-slate-900 dark:text-white mt-0.5">
                                      {order.notes}
                                    </p>
                                  </div>
                                )}
                              </div>

                              <ul className="bg-white dark:bg-[#0B172E] rounded-xl border border-sky-100 dark:border-slate-800 divide-y divide-sky-100 dark:divide-slate-800">
                                {(order.items || []).map((item) => (
                                  <li
                                    key={item.id}
                                    className="px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm"
                                  >
                                    <div>
                                      <p className="font-bold text-slate-900 dark:text-white">
                                        {item.product_name}
                                      </p>
                                      <p className="text-xs text-slate-600 dark:text-slate-300">
                                        {formatNaira(Number(item.unit_price))} ×{" "}
                                        {item.quantity}
                                        {item.selected_size
                                          ? ` • Size: ${item.selected_size}`
                                          : ""}
                                        {item.selected_color
                                          ? ` • Color: ${item.selected_color}`
                                          : ""}
                                      </p>
                                    </div>
                                    <p className="font-bold text-[#0284C7] dark:text-sky-300">
                                      {formatNaira(Number(item.line_total))}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
          </div>

          <div className="lg:hidden space-y-3">
            {paginatedOrders.map((order) => {
              const expanded = expandedId === order.id;
              const meta =
                ORDER_STATUS_META[order.status] ||
                ORDER_STATUS_META.pending_payment;

              return (
                <ResponsiveMobileCard
                  key={order.id}
                  avatar={
                    <div className="h-10 w-10 rounded-xl bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-300 flex items-center justify-center">
                      <ShoppingCart className="h-5 w-5" />
                    </div>
                  }
                  title={order.customer_name}
                  subtitle={`${order.order_number} • ${order.customer_phone}`}
                  badge={
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.colorClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                      />
                      {meta.label}
                    </span>
                  }
                  rows={[
                    {
                      label: "Total",
                      value: (
                        <span className="text-[#0284C7] dark:text-sky-300">
                          {formatNaira(Number(order.total))}
                        </span>
                      ),
                    },
                    {
                      label: "State",
                      value: order.delivery_state,
                    },
                    {
                      label: "Proof",
                      value: order.payment_proof_url ? "Uploaded" : "None",
                    },
                  ]}
                  actions={
                    <>
                      <select
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order, e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-sky-200 dark:border-slate-700 bg-sky-50/40 dark:bg-[#071124] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {ORDER_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>

                      {order.payment_proof_url && (
                        <button
                          type="button"
                          onClick={() => setProofPreviewOrder(order)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold cursor-pointer"
                        >
                          <FileImage className="h-3.5 w-3.5" />
                          <span>Proof</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(expanded ? null : order.id)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-200 text-xs font-bold cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{expanded ? "Hide" : "View"}</span>
                      </button>

                      <a
                        href={buildCustomerWhatsAppUrl(
                          order.customer_phone,
                          order.order_number,
                          order.customer_name,
                          storeName
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Chat</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  }
                >
                  {expanded && (
                    <div className="rounded-xl bg-sky-50/40 dark:bg-[#071124] p-3 space-y-2 text-xs">
                      <p className="text-slate-700 dark:text-slate-200">
                        <strong>Address:</strong> {order.delivery_address},{" "}
                        {order.delivery_state}
                      </p>
                      <ul className="divide-y divide-sky-100 dark:divide-slate-800 pt-1">
                        {(order.items || []).map((item) => (
                          <li
                            key={item.id}
                            className="py-1.5 flex items-center justify-between gap-2"
                          >
                            <span className="truncate">
                              {item.product_name} × {item.quantity}
                            </span>
                            <span className="font-bold text-[#0284C7] dark:text-sky-300 shrink-0">
                              {formatNaira(Number(item.line_total))}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </ResponsiveMobileCard>
              );
            })}
          </div>

          <TablePagination
            currentPage={safePage}
            totalItems={filteredOrders.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Payment Proof Lightbox */}
      {proofPreviewOrder?.payment_proof_url && (
        <ImageLightbox
          images={[{ url: proofPreviewOrder.payment_proof_url }]}
          initialIndex={0}
          title={`Receipt — ${proofPreviewOrder.order_number} (${proofPreviewOrder.customer_name})`}
          onClose={() => setProofPreviewOrder(null)}
        />
      )}

      {/* Printable Packing Slip Modal */}
      {slipOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          onClick={() => setSlipOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0284C7]">
                  {storeName} — Packing Slip
                </p>
                <h2 className="text-2xl font-extrabold font-mono mt-0.5">
                  {slipOrder.order_number}
                </h2>
                <p className="text-xs text-slate-500">
                  {new Date(slipOrder.created_at).toLocaleString("en-NG")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSlipOrder(null)}
                className="no-print p-2 rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 rounded-2xl p-4">
              <div>
                <p className="text-slate-500 font-semibold">Recipient</p>
                <p className="font-bold text-sm mt-0.5">
                  {slipOrder.customer_name}
                </p>
                <p>{slipOrder.customer_phone}</p>
              </div>
              <div>
                <p className="text-slate-500 font-semibold">Destination</p>
                <p className="font-medium mt-0.5">
                  {slipOrder.delivery_address}
                </p>
                <p className="font-bold">{slipOrder.delivery_state}</p>
              </div>
            </div>

            <table className="w-full text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 text-left">Item</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(slipOrder.items || []).map((item) => (
                  <tr key={item.id}>
                    <td className="py-2">
                      <p className="font-bold">{item.product_name}</p>
                      {(item.selected_size || item.selected_color) && (
                        <p className="text-slate-500">
                          {[item.selected_size, item.selected_color]
                            .filter(Boolean)
                            .join(" / ")}
                        </p>
                      )}
                    </td>
                    <td className="py-2 text-center font-bold">
                      ×{item.quantity}
                    </td>
                    <td className="py-2 text-right font-bold">
                      {formatNaira(Number(item.line_total))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-sm font-extrabold">
              <span>Order Total</span>
              <span className="text-[#0284C7]">
                {formatNaira(Number(slipOrder.total))}
              </span>
            </div>

            <div className="no-print flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white text-xs font-bold cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Print Packing Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
