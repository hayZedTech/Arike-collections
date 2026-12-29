import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  BarChart3,
  Building2,
  Clock,
  FileImage,
  FolderKanban,
  Headphones,
  Package,
  Plus,
  ShoppingCart,
  Tag,
  TrendingUp,
} from "lucide-react";
import {
  getCategories,
  getOrders,
  getProducts,
  getStoreSettings,
  getSupportTickets,
} from "@/lib/data";
import { formatNaira, ORDER_STATUS_META } from "@/lib/utils";
import { ResponsiveMobileCard } from "@/components/admin/ResponsiveMobileCard";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [products, orders, categories, settings, tickets] = await Promise.all([
    getProducts({ includeInactive: true }),
    getOrders(),
    getCategories(),
    getStoreSettings(),
    getSupportTickets(),
  ]);

  const totalProducts = products.length;
  const lowStockCount = products.filter((p) => p.stock <= 3).length;
  const pendingOrders = orders.filter((o) => o.status === "pending_payment");
  const receiptsWaiting = pendingOrders.filter((o) => o.payment_proof_url);
  const openTickets = tickets.filter((t) => t.status !== "resolved");

  const paidOrders = orders.filter((o) =>
    ["payment_confirmed", "processing", "shipped", "delivered"].includes(
      o.status
    )
  );
  const confirmedRevenue = paidOrders.reduce(
    (sum, o) => sum + Number(o.total),
    0
  );
  const avgOrderValue =
    paidOrders.length > 0 ? Math.round(confirmedRevenue / paidOrders.length) : 0;

  // Compute last 7 days revenue bars strictly from real database orders
  const dayBuckets = [];
  const today = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayBuckets.push({
      key,
      label: d.toLocaleDateString("en-NG", { weekday: "short" }),
      revenue: 0,
      count: 0,
    });
  }
  const bucketMap = new Map(dayBuckets.map((b) => [b.key, b]));
  for (const order of orders) {
    if (order.status === "cancelled") continue;
    const key = new Date(order.created_at).toISOString().slice(0, 10);
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.revenue += Number(order.total || 0);
      bucket.count += 1;
    }
  }
  const maxDayRevenue = Math.max(
    1,
    ...dayBuckets.map((b) => b.revenue)
  );

  // Top-selling products strictly from real order_items
  const productSalesMap = new Map();
  for (const order of orders) {
    if (order.status === "cancelled") continue;
    for (const item of order.items || []) {
      const key = item.product_name;
      const existing = productSalesMap.get(key) || {
        name: key,
        units: 0,
        revenue: 0,
      };
      existing.units += Number(item.quantity || 0);
      existing.revenue += Number(item.line_total || 0);
      productSalesMap.set(key, existing);
    }
  }
  const topProducts = Array.from(productSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const recentOrders = orders.slice(0, 6);
  const bankConfigured = Boolean(
    settings.bank_name && settings.account_name && settings.account_number
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0A2540] dark:text-white">
            Analytics &amp; Overview
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Live performance, inventory health, and transfer orders for{" "}
            {settings.store_name}.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white text-sm font-semibold shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Bank Setup Reminder */}
      {!bankConfigured && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Set up your Bank Transfer details
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-100/90 mt-0.5">
                Add your Bank Name, Account Name, and Account Number so shoppers
                see them right after checkout.
              </p>
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 self-start sm:self-center"
          >
            <span>Add Bank Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Receipts Awaiting Verification Alert */}
      {receiptsWaiting.length > 0 && (
        <div className="rounded-2xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 border border-blue-200 dark:border-sky-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <FileImage className="h-5 w-5 text-[#0F4C81] dark:text-sky-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#0A2540] dark:text-white">
                {receiptsWaiting.length} transfer{" "}
                {receiptsWaiting.length === 1 ? "receipt" : "receipts"} ready
                for review
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Customers uploaded payment proof screenshots waiting for
                verification.
              </p>
            </div>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F4C81] text-white text-xs font-bold shrink-0 self-start sm:self-center"
          >
            <span>Verify Receipts</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Confirmed Revenue
            </span>
            <Banknote className="h-4.5 w-4.5 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-3">
            {formatNaira(confirmedRevenue)}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Avg Order Value
            </span>
            <TrendingUp className="h-4.5 w-4.5 text-[#0F4C81] dark:text-sky-300" />
          </div>
          <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-3">
            {formatNaira(avgOrderValue)}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Pending Transfers
            </span>
            <Clock className="h-4.5 w-4.5 text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-3">
            {pendingOrders.length}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Total Products
            </span>
            <Package className="h-4.5 w-4.5 text-[#0F4C81] dark:text-sky-300" />
          </div>
          <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-3">
            {totalProducts}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              Low Stock (≤3)
            </span>
            <AlertTriangle className="h-4.5 w-4.5 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-[#0A2540] dark:text-white mt-3">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* 7-Day Order Volume Chart + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#0F4C81] dark:text-sky-300" />
              <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
                7-Day Order Volume
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Non-cancelled orders
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {dayBuckets.map((day) => {
              const heightPct =
                day.revenue > 0
                  ? Math.max(12, Math.round((day.revenue / maxDayRevenue) * 100))
                  : 4;
              return (
                <div
                  key={day.key}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-[10px] font-bold text-[#0F4C81] dark:text-sky-300 truncate max-w-full">
                    {day.revenue > 0 ? formatNaira(day.revenue) : "₦0"}
                  </span>
                  <div className="w-full max-w-9 flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-xl transition-all ${
                        day.revenue > 0
                          ? "bg-gradient-to-t from-[#0F4C81] to-[#38BDF8]"
                          : "bg-blue-100 dark:bg-slate-800"
                      }`}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
            Top Selling Products
          </h2>
          {topProducts.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-300">
              Top selling items will appear here once customers place orders.
            </div>
          ) : (
            <ul className="space-y-3">
              {topProducts.map((item, idx) => (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-3 text-sm pb-2.5 border-b border-blue-50 dark:border-slate-800 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0A2540] dark:text-white truncate">
                      {idx + 1}. {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-300">
                      {item.units} unit{item.units === 1 ? "" : "s"} sold
                    </p>
                  </div>
                  <span className="font-extrabold text-[#0F4C81] dark:text-sky-300 shrink-0">
                    {formatNaira(item.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Quick Control Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Link
          href="/admin/promotions"
          className="group bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 hover:border-[#0F4C81]/50 transition-all flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center shrink-0">
            <Tag className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2540] dark:text-white">
              Promos &amp; Shipping
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Discount codes &amp; 37-state fees
            </p>
          </div>
        </Link>

        <Link
          href="/admin/categories"
          className="group bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 hover:border-[#0F4C81]/50 transition-all flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center shrink-0">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2540] dark:text-white">
              Departments ({categories.length})
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Organize catalog departments
            </p>
          </div>
        </Link>

        <Link
          href="/admin/support"
          className="group bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 hover:border-[#0F4C81]/50 transition-all flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center shrink-0">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2540] dark:text-white">
              Support ({openTickets.length} open)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Resolve customer tickets
            </p>
          </div>
        </Link>

        <Link
          href="/admin/orders"
          className="group bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 p-5 hover:border-[#0F4C81]/50 transition-all flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0A2540] dark:text-white">
              Manage Orders
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Receipts, slips &amp; CSV export
            </p>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="bg-white dark:bg-[#0B172E] rounded-2xl border border-blue-100 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-blue-50 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0A2540] dark:text-white">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0F4C81] dark:text-sky-300 hover:underline"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingCart className="h-10 w-10 text-[#0F4C81]/40 mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#0A2540] dark:text-white">
              No orders yet
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Customer orders will appear here right after checkout.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FBFF] dark:bg-[#071124] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                  <tr>
                    <th className="px-6 py-3">Order Ref</th>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">State</th>
                    <th className="px-6 py-3">Total</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50 dark:divide-slate-800">
                  {recentOrders.map((order) => {
                    const meta =
                      ORDER_STATUS_META[order.status] ||
                      ORDER_STATUS_META.pending_payment;
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-[#F8FBFF] dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-3.5 font-bold font-mono text-[#0F4C81] dark:text-sky-300">
                          {order.order_number}
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-[#0A2540] dark:text-white">
                            {order.customer_name}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {order.customer_phone}
                          </p>
                        </td>
                        <td className="px-6 py-3.5 text-slate-700 dark:text-slate-200">
                          {order.delivery_state}
                        </td>
                        <td className="px-6 py-3.5 font-bold text-[#0A2540] dark:text-white">
                          {formatNaira(Number(order.total))}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.colorClass}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                            />
                            {meta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden p-3.5 space-y-3 bg-[#F8FBFF] dark:bg-[#071124]">
              {recentOrders.map((order) => {
                const meta =
                  ORDER_STATUS_META[order.status] ||
                  ORDER_STATUS_META.pending_payment;
                return (
                  <ResponsiveMobileCard
                    key={order.id}
                    avatar={
                      <div className="h-9 w-9 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center">
                        <ShoppingCart className="h-4.5 w-4.5" />
                      </div>
                    }
                    title={order.customer_name}
                    subtitle={order.order_number}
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
                      { label: "Phone", value: order.customer_phone },
                      { label: "State", value: order.delivery_state },
                      {
                        label: "Total",
                        value: formatNaira(Number(order.total)),
                      },
                    ]}
                    actions={
                      <Link
                        href="/admin/orders"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F0F6FF] text-[#0F4C81] text-xs font-bold"
                      >
                        <span>Manage</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    }
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
