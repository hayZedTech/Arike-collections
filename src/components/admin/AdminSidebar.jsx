"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderKanban,
  Headphones,
  LayoutDashboard,
  LogOut,
  MailCheck,
  Menu,
  MessageSquareHeart,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShoppingCart,
  Tag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { confirmAction } from "@/lib/swal";

const SIDEBAR_STORAGE_KEY = "arike_admin_sidebar_collapsed";
const SIDEBAR_EVENT = "arike-admin-sidebar-toggle";

function subscribeSidebar(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e.key || e.key === SIDEBAR_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarSnapshot() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerSidebarSnapshot() {
  return false;
}

export function AdminSidebar({
  userEmail,
  pendingOrdersCount = 0,
  openTicketsCount = 0,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getServerSidebarSnapshot
  );

  function toggleCollapsed() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "0" : "1");
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // Ignore
    }
  }

  useEffect(() => {
    if (!isSupabaseClientConfigured()) return;
    const supabase = createClient();
    supabase.auth.startAutoRefresh();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        router.push("/admin/login");
      }
    });
    return () => {
      supabase.auth.stopAutoRefresh();
      subscription.unsubscribe();
    };
  }, [router]);

  const navItems = [
    { href: "/admin", label: "Overview & Analytics", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/categories", label: "Departments", icon: FolderKanban },
    {
      href: "/admin/orders",
      label: "Orders",
      icon: ShoppingCart,
      badge: pendingOrdersCount,
    },
    { href: "/admin/promotions", label: "Promos & Shipping", icon: Tag },
    { href: "/admin/reviews", label: "Reviews", icon: MessageSquareHeart },
    {
      href: "/admin/support",
      label: "Support Inbox",
      icon: Headphones,
      badge: openTicketsCount,
    },
    { href: "/admin/subscribers", label: "VIP Mailing List", icon: MailCheck },
    { href: "/admin/settings", label: "Storefront & Settings", icon: Settings },
  ];

  async function handleSignOut() {
    const confirmed = await confirmAction({
      title: "Sign out of Admin?",
      text: "You will need to sign in again to manage products and orders.",
      confirmText: "Yes, sign out",
      icon: "question",
      isDanger: false,
    });
    if (!confirmed) return;

    if (isSupabaseClientConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    toast.success("Signed out");
    router.push("/admin/login");
    router.refresh();
  }

  function renderSidebarContent(isCollapsed) {
    return (
      <div className="flex flex-col h-full bg-white dark:bg-[#071124] text-[#0A2540] dark:text-white border-r border-blue-100 dark:border-slate-800">
        <div
          className={`border-b border-blue-100 dark:border-slate-800 transition-all ${
            isCollapsed
              ? "px-3 py-4 flex flex-col items-center gap-3"
              : "px-5 py-5 flex items-start justify-between gap-2"
          }`}
        >
          {isCollapsed ? (
            <>
              <Link
                href="/admin"
                title="ArikeCollections Admin"
                className="h-10 w-10 rounded-xl bg-[#0F4C81] text-white flex items-center justify-center font-extrabold text-sm tracking-tight shadow-sm"
              >
                AC
              </Link>
              <button
                type="button"
                onClick={toggleCollapsed}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="h-9 w-9 rounded-xl bg-[#F4F8FF] dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center text-[#0F4C81] dark:text-sky-300 cursor-pointer"
              >
                <PanelLeftOpen className="h-4.5 w-4.5" />
              </button>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <Link href="/admin" onClick={() => setMobileOpen(false)}>
                  <BrandLogo compact />
                </Link>
                <p className="text-[11px] uppercase tracking-widest text-[#0F4C81] dark:text-sky-300 font-bold mt-2.5">
                  Merchant Workspace
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                  className="hidden lg:inline-flex h-9 w-9 rounded-xl bg-[#F4F8FF] dark:bg-slate-800 border border-blue-100 dark:border-slate-700 items-center justify-center text-[#0F4C81] dark:text-sky-300 cursor-pointer"
                >
                  <PanelLeftClose className="h-4.5 w-4.5" />
                </button>
              </div>
            </>
          )}
        </div>

        <nav
          className={`flex-1 py-4 space-y-1 overflow-y-auto ${
            isCollapsed ? "px-2.5" : "px-3.5"
          }`}
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center rounded-xl text-sm font-semibold transition-all ${
                  isCollapsed
                    ? "justify-center p-3"
                    : "justify-between gap-2 px-3.5 py-2.5"
                } ${
                  isActive
                    ? "bg-[#0F4C81] dark:bg-[#1D4ED8] text-white shadow-sm shadow-blue-900/15"
                    : "text-slate-700 dark:text-slate-200 hover:bg-[#F4F8FF] dark:hover:bg-slate-800/70 hover:text-[#0F4C81] dark:hover:text-sky-300"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <item.icon className="h-4.5 w-4.5 shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </span>

                {!isCollapsed && item.badge > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                      isActive
                        ? "bg-white text-[#0F4C81]"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div
          className={`border-t border-blue-100 dark:border-slate-800 space-y-2 ${
            isCollapsed ? "p-2.5 flex flex-col items-center" : "p-4"
          }`}
        >
          {isCollapsed && <ThemeToggle />}

          {!isCollapsed && userEmail && (
            <p className="px-3 text-xs text-slate-500 dark:text-slate-300 truncate">
              {userEmail}
            </p>
          )}

          <Link
            href="/"
            target="_blank"
            title={isCollapsed ? "View Live Store" : undefined}
            className={`flex items-center rounded-xl text-xs font-semibold text-[#0F4C81] dark:text-sky-300 hover:bg-[#F4F8FF] dark:hover:bg-slate-800 transition-colors ${
              isCollapsed ? "justify-center p-2.5 w-full" : "gap-2.5 px-4 py-2.5"
            }`}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>View Live Store</span>}
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            title={isCollapsed ? "Sign Out" : undefined}
            className={`w-full flex items-center rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer ${
              isCollapsed ? "justify-center p-2.5" : "gap-2.5 px-4 py-2.5"
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 ease-in-out ${
          collapsed ? "w-20" : "w-68"
        }`}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      <div className="lg:hidden sticky top-0 z-30 bg-white dark:bg-[#071124] text-[#0A2540] dark:text-white px-3 py-2.5 flex items-center justify-between gap-2 shadow-xs border-b border-blue-100 dark:border-slate-800">
        <Link href="/admin" className="shrink-0">
          <BrandLogo compact />
        </Link>
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="h-9 w-9 rounded-xl bg-[#F4F8FF] dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center cursor-pointer"
            aria-label="Toggle admin navigation"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-50">
            {renderSidebarContent(false)}
          </div>
        </div>
      )}
    </>
  );
}
