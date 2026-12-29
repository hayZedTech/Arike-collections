import React from "react";
import { getDeliveryZones, getStoreSettings } from "@/lib/data";
import { CheckoutClient } from "@/components/store/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const [settings, deliveryZones] = await Promise.all([
    getStoreSettings(),
    getDeliveryZones(),
  ]);

  return <CheckoutClient settings={settings} deliveryZones={deliveryZones} />;
}
