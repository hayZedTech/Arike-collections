import React from "react";
import { getDeliveryZones, getPromoCodes } from "@/lib/data";
import { PromotionsAndDeliveryManager } from "@/components/admin/PromotionsAndDeliveryManager";

export const dynamic = "force-dynamic";

export default async function AdminPromotionsPage() {
  const [promos, zones] = await Promise.all([
    getPromoCodes(),
    getDeliveryZones({ includeInactive: true }),
  ]);

  return (
    <PromotionsAndDeliveryManager
      initialPromos={promos}
      initialZones={zones}
    />
  );
}
