import React from "react";
import { getSupportTickets } from "@/lib/data";
import { SupportManager } from "@/components/admin/SupportManager";

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  const tickets = await getSupportTickets();
  return <SupportManager initialTickets={tickets} />;
}
