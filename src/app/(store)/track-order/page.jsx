import React from "react";
import { getStoreSettings } from "@/lib/data";
import { TrackOrderClient } from "@/components/store/TrackOrderClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Track Your Order",
  description:
    "Track your ArikeCollections order status in real time using your order reference and phone number.",
};

export default async function TrackOrderPage({ searchParams }) {
  const [settings, params] = await Promise.all([
    getStoreSettings(),
    searchParams,
  ]);
  const initialOrderRef = params.ref ? String(params.ref).toUpperCase() : "";

  return (
    <TrackOrderClient settings={settings} initialOrderRef={initialOrderRef} />
  );
}
