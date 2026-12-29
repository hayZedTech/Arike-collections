import React from "react";
import { getOrders, getStoreSettings } from "@/lib/data";
import { OrderManager } from "@/components/admin/OrderManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const [orders, settings] = await Promise.all([
    getOrders(),
    getStoreSettings(),
  ]);
  return (
    <OrderManager initialOrders={orders} storeName={settings.store_name} />
  );
}
