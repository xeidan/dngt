"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Coins,
  FileText,
  Gift,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Users,
  Wallet,
  X,
} from "lucide-react";

const navigation = [
  {
    section: "CONTROL",
    items: [
      {
        label: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
      },
      {
        label: "Live Activity",
        href: "/admin/activity",
        icon: Activity,
      },
    ],
  },
  {
    section: "OPERATIONS",
    items: [
      {
        label: "Applications",
        href: "/admin/applications",
        icon: FileText,
      },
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
        label: "IPO",
        href: "/admin/ipo",
        icon: Coins,
      },
      {
        label: "Treasury",
        href: "/admin/treasury",
        icon: Wallet,
      },
    ],
  },
  {
    section: "INTELLIGENCE",
    items: [
      {
        label: "Analytics",
        href: "/admin/analytics",
        icon: BarChart3,
      },
      {
        label: "Transparency",
        href: "/admin/transparency",
        icon: Shield,
      },
    ],
  },
];

export default function AdminSidebar({
  mobileOpen = false,
  onClose,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#003B73]/60 lg:hidden"
          aria-label="Close menu"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-[#002A52] text-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link href="/admin">
            <img
              src="/dngt-header-logo.png"
              alt="DNGT"
              className="h-8 w-auto brightness-0 invert"
            />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="text-white/40 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.section} className="mb-7">
              <div className="mb-3 px-3 text-[8px] font-black tracking-[0.22em] text-white/30">
                {group.section}
              </div>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const active =
                    pathname === item.href ||
                    (item.href !== "/admin" &&
                      pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center gap-3 px-3 py-3 text-[9px] font-black tracking-[0.12em] transition ${
                        active
                          ? "bg-[#F5E900] text-[#003B73]"
                          : "text-white/55 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <Icon size={15} strokeWidth={2.2} />
                      {item.label.toUpperCase()}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 p-4">
          <Link
            href="/admin/settings"
            className="flex items-center gap-3 px-3 py-3 text-[9px] font-black tracking-[0.12em] text-white/45 hover:text-white"
          >
            <Settings size={15} />
            SETTINGS
          </Link>

          <Link
            href="/admin/login"
            className="mt-1 flex items-center gap-3 px-3 py-3 text-[9px] font-black tracking-[0.12em] text-white/45 hover:text-white"
          >
            <LogOut size={15} />
            SIGN OUT
          </Link>
        </div>
      </aside>
    </>
  );
}