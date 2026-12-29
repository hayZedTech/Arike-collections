import React from "react";
import { getStoreSettings } from "@/lib/data";
import { SupportForm } from "@/components/store/SupportForm";

export const revalidate = 60;

export const metadata = {
  title: "Customer Support",
  description:
    "Contact ArikeCollections support for order inquiries, delivery updates, returns, or product questions.",
};

export default async function SupportPage() {
  const settings = await getStoreSettings();
  return <SupportForm settings={settings} />;
}
