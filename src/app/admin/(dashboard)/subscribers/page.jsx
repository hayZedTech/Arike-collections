import React from "react";
import { getSubscribers } from "@/lib/data";
import { SubscriberManager } from "@/components/admin/SubscriberManager";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const subscribers = await getSubscribers();
  return <SubscriberManager initialSubscribers={subscribers} />;
}
