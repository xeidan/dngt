"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Activity,
  BarChart3,
  ChevronRight,
  Coins,
  FileText,
  Gift,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Users,
  Wallet,
} from "lucide-react";

const navigation = [
  {
    title: "CONTROL",
    items: [
      {
        label: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
      },
      {
        label: "Activity",
        href: "/admin/activity",
        icon: Activity,
      },
    ],
  },

  {
    title: "SALES",
    items: [
      {
        label: "Sales Overview",
        href: "/admin/sales",
        icon: Coins,
      },
      {
        label: "Purchases",
        href: "/admin/sales/purchases",
        icon: FileText,
      },
      {
        label: "Payments",
        href: "/admin/sales/payments",
        icon: Wallet,
      },
      {
        label: "Settlements",
        href: "/admin/sales/settlements",
        icon: Shield,
      },
    ],
  },

  {
    title: "MANAGEMENT",
    items: [
      {
        label: "Users",
        href: "/admin/users",
        icon: Users,
      },
      {
        label: "Airdrop",
        href: "/admin/airdrop",
        icon: Gift,
      },
      {
        label: "Treasury",
        href: "/admin/treasury",
        icon: Wallet,
      },
      {
        label: "Analytics",
        href: "/admin/analytics",
        icon: BarChart3,
      },
    ],
  },

  {
    title: "TRANSPARENCY",
    items: [
      {
        label: "Transparency",
        href: "/admin/transparency",
        icon: Shield,
      },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-[#003B73]/10 bg-[#002A52] text-white lg:flex lg:flex-col">

      {/* LOGO */}
      <div className="flex h-20 items-center border-b border-white/10 px-6">
        <Link
          href="/admin"
          className="flex items-center"
        >
          <img
            src="/dngt-header-logo.png"
            alt="DNGT"
            className="h-8 w-auto brightness-0 invert"
          />
        </Link>
      </div>

      {/* NAVIGATION */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {navigation.map((section) => (
          <div
            key={section.title}
            className="mb-7"
          >
            {/* SECTION TITLE */}
            <div className="mb-3 px-3 text-[8px] font-black tracking-[0.2em] text-white/30">
              {section.title}
            </div>

            {/* ITEMS */}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;

                /*
                 * IMPORTANT:
                 * Exact matching prevents /admin/sales
                 * from also being active when viewing
                 * /admin/sales/purchases.
                 */
                const active =
                  pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`group flex items-center gap-3 px-3 py-3 transition ${
                      active
                        ? "bg-[#F5E900] text-[#003B73]"
                        : "text-white/55 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon
                      size={15}
                      strokeWidth={2.2}
                    />

                    <span className="flex-1 text-[9px] font-black tracking-[0.1em]">
                      {item.label.toUpperCase()}
                    </span>

                    {active && (
                      <ChevronRight size={13} />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* SETTINGS / SECURITY / SIGN OUT */}
      <div className="space-y-1 border-t border-white/10 p-4">

        {/* SETTINGS */}
        <Link
          href="/admin/settings"
          className={`flex items-center gap-3 px-3 py-3 text-[9px] font-black tracking-[0.12em] transition ${
            pathname === "/admin/settings"
              ? "bg-[#F5E900] text-[#003B73]"
              : "text-white/45 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Settings size={15} />

          <span className="flex-1">
            SETTINGS
          </span>

          {pathname === "/admin/settings" && (
            <ChevronRight size={13} />
          )}
        </Link>

        {/* SECURITY */}
        <Link
          href="/admin/settings/security"
          className={`flex items-center gap-3 px-3 py-3 text-[9px] font-black tracking-[0.12em] transition ${
            pathname ===
            "/admin/settings/security"
              ? "bg-[#F5E900] text-[#003B73]"
              : "text-white/45 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Shield size={15} />

          <span className="flex-1">
            SECURITY
          </span>

          {pathname ===
            "/admin/settings/security" && (
            <ChevronRight size={13} />
          )}
        </Link>

        {/* SIGN OUT */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-3 text-left text-[9px] font-black tracking-[0.12em] text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
        >
          <LogOut size={15} />

          <span className="flex-1">
            SIGN OUT
          </span>
        </button>
      </div>
    </aside>
  );
}