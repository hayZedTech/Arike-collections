import React from "react";
import { redirect } from "next/navigation";
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }) {
  let userEmail = null;
  let pendingOrdersCount = 0;
  let openTicketsCount = 0;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const {
      data: { session },
    } = (await supabase?.auth.getSession()) ?? { data: { session: null } };

    if (!session?.user) {
      redirect("/admin/login");
    }
    userEmail = session.user.email ?? null;

    if (supabase) {
      const [{ count: pendingCount }, { count: ticketCount }] =
        await Promise.all([
          supabase
            .from("orders")
            .select("id", { count: "exact", head: true })
            .eq("status", "pending_payment"),
          supabase
            .from("support_tickets")
            .select("id", { count: "exact", head: true })
            .in("status", ["open", "in_progress"]),
        ]);
      pendingOrdersCount = pendingCount ?? 0;
      openTicketsCount = ticketCount ?? 0;
    }
  } else {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#F8FBFF] dark:bg-[#050C1A] text-[#0A2540] dark:text-white flex flex-col lg:flex-row transition-colors">
      <AdminSidebar
        userEmail={userEmail}
        pendingOrdersCount={pendingOrdersCount}
        openTicketsCount={openTicketsCount}
      />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
