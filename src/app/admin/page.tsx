"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Gift,
  Menu,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";

import AdminSidebar from "./components/admin-sidebar";

const stats = [
  {
    label: "LANDING PAGE VISITORS",
    value: "12,482",
    change: "+18.4%",
    positive: true,
    icon: Users,
  },
  {
    label: "UNIQUE VISITORS",
    value: "8,914",
    change: "+14.2%",
    positive: true,
    icon: Activity,
  },
  {
    label: "SIGNUPS",
    value: "1,842",
    change: "+22.8%",
    positive: true,
    icon: Users,
  },
  {
    label: "APPLICATIONS",
    value: "436",
    change: "+11.6%",
    positive: true,
    icon: FileText,
  },
  {
    label: "IPO DEMAND",
    value: "₦286.4M",
    change: "+31.2%",
    positive: true,
    icon: Wallet,
  },
  {
    label: "$DNGT REQUESTED",
    value: "54.55M",
    change: "+31.2%",
    positive: true,
    icon: BarChart3,
  },
  {
    label: "AIRDROP PARTICIPANTS",
    value: "6,241",
    change: "+26.7%",
    positive: true,
    icon: Gift,
  },
  {
    label: "CONVERSION RATE",
    value: "3.49%",
    change: "+0.42%",
    positive: true,
    icon: ArrowUpRight,
  },
];

const traffic = [
  42, 48, 45, 53, 51, 58, 64, 61, 69, 74, 71, 78, 82, 79, 87, 91, 88,
  96, 93, 100, 94, 98, 91, 87, 83, 89, 95, 92, 97, 100,
];

const activity = [
  {
    type: "signup",
    title: "New account created",
    detail: "user_1842",
    time: "12 sec ago",
    icon: Users,
  },
  {
    type: "application",
    title: "New IPO application",
    detail: "₦4,250,000",
    time: "28 sec ago",
    icon: FileText,
  },
  {
    type: "wallet",
    title: "Wallet connected",
    detail: "0x7A...91F2",
    time: "43 sec ago",
    icon: Wallet,
  },
  {
    type: "airdrop",
    title: "Airdrop task completed",
    detail: "+2,500 $DNGT",
    time: "1 min ago",
    icon: Gift,
  },
  {
    type: "application",
    title: "New IPO application",
    detail: "₦850,000",
    time: "2 min ago",
    icon: FileText,
  },
  {
    type: "signup",
    title: "New account created",
    detail: "user_1841",
    time: "3 min ago",
    icon: Users,
  },
];

const sources = [
  { name: "Direct", visitors: "4,281", percentage: 34.3 },
  { name: "X / Twitter", visitors: "3,842", percentage: 30.8 },
  { name: "WhatsApp", visitors: "2,614", percentage: 20.9 },
  { name: "Referral", visitors: "1,142", percentage: 9.1 },
  { name: "Other", visitors: "603", percentage: 4.9 },
];

export default function AdminDashboard() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [range, setRange] = useState("7 DAYS");

  return (
    <main className="min-h-screen bg-[#F2F4F5] text-[#003B73]">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* MAIN AREA */}
      <div className="lg:ml-64">
        {/* HEADER */}
        <header className="sticky top-0 z-30 border-b border-[#003B73]/10 bg-white/95 backdrop-blur">
          <div className="flex h-20 items-center justify-between px-5 md:px-8">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="text-[#003B73] lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div>
                <div className="text-[8px] font-black tracking-[0.2em] text-[#003B73]/35">
                  DNGT CONTROL CENTRE
                </div>

                <div className="mt-1 text-sm font-black">
                  OVERVIEW
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="hidden items-center gap-2 md:flex">
                <span className="h-2 w-2 rounded-full bg-[#24A148]" />
                <span className="text-[8px] font-black tracking-[0.15em] text-[#003B73]/45">
                  ALL SYSTEMS OPERATIONAL
                </span>
              </div>

              <button
                type="button"
                className="relative flex h-10 w-10 items-center justify-center border border-[#003B73]/10"
              >
                <Bell size={16} />

                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F5E900]" />
              </button>

              <div className="flex items-center gap-3 border-l border-[#003B73]/10 pl-4">
                <div className="hidden text-right sm:block">
                  <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/35">
                    SIGNED IN AS
                  </div>
                  <div className="mt-1 text-[10px] font-black">
                    ADMIN
                  </div>
                </div>

                <div className="flex h-9 w-9 items-center justify-center bg-[#003B73] text-xs font-black text-white">
                  A
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="px-5 py-7 md:px-8 md:py-9">
          {/* TITLE */}
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="mb-3 flex items-center gap-3 text-[9px] font-black tracking-[0.2em] text-[#0057A8]">
                <span className="h-[2px] w-7 bg-[#F5E900]" />
                LIVE CONTROL CENTRE
              </div>

              <h1 className="text-4xl font-black tracking-[-0.05em] md:text-5xl">
                DNGT OVERVIEW.
              </h1>

              <p className="mt-3 max-w-xl text-xs leading-5 text-[#003B73]/50">
                Monitor traffic, users, applications, demand, airdrop
                activity and treasury operations from one place.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {["24 HOURS", "7 DAYS", "30 DAYS"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRange(item)}
                  className={`px-3 py-2 text-[8px] font-black tracking-[0.12em] transition ${
                    range === item
                      ? "bg-[#003B73] text-white"
                      : "bg-white text-[#003B73]/45 hover:text-[#003B73]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* KPI GRID */}
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="border border-[#003B73]/10 bg-white p-5"
                >
                  <div className="flex items-start justify-between">
                    <div className="text-[8px] font-black tracking-[0.14em] text-[#003B73]/40">
                      {stat.label}
                    </div>

                    <Icon
                      size={15}
                      className="text-[#0057A8]"
                    />
                  </div>

                  <div className="mt-5 text-2xl font-black tracking-[-0.04em] md:text-3xl">
                    {stat.value}
                  </div>

                  <div className="mt-2 flex items-center gap-1 text-[8px] font-black tracking-[0.1em] text-[#24A148]">
                    <ArrowUpRight size={11} />
                    {stat.change}
                    <span className="ml-1 text-[#003B73]/30">
                      VS PREVIOUS
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TRAFFIC + FUNNEL */}
          <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_0.8fr]">
            {/* TRAFFIC */}
            <section className="border border-[#003B73]/10 bg-white">
              <div className="flex items-center justify-between border-b border-[#003B73]/10 p-5 md:p-6">
                <div>
                  <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                    LANDING PAGE
                  </div>

                  <h2 className="mt-1 text-lg font-black">
                    TRAFFIC
                  </h2>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-black">
                    12,482
                  </div>
                  <div className="mt-1 text-[8px] font-black tracking-[0.1em] text-[#24A148]">
                    +18.4% THIS PERIOD
                  </div>
                </div>
              </div>

              <div className="p-5 md:p-6">
                <div className="relative h-64">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[100, 75, 50, 25, 0].map((value) => (
                      <div
                        key={value}
                        className="flex items-center gap-3"
                      >
                        <span className="w-7 text-[8px] font-bold text-[#003B73]/25">
                          {value}%
                        </span>

                        <div className="h-px flex-1 bg-[#003B73]/7" />
                      </div>
                    ))}
                  </div>

                  <div className="absolute inset-x-10 bottom-0 top-2 flex items-end gap-[3px]">
                    {traffic.map((value, index) => (
                      <div
                        key={index}
                        className="group relative flex h-full flex-1 items-end"
                      >
                        <div
                          className="w-full bg-[#0057A8] transition hover:bg-[#F5E900]"
                          style={{ height: `${value}%` }}
                        />

                        <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap bg-[#003B73] px-2 py-1 text-[8px] font-black text-white group-hover:block">
                          {Math.round(value * 124)} VISITORS
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex justify-between px-10 text-[8px] font-black tracking-[0.12em] text-[#003B73]/30">
                  <span>MON</span>
                  <span>TUE</span>
                  <span>WED</span>
                  <span>THU</span>
                  <span>FRI</span>
                  <span>SAT</span>
                  <span>SUN</span>
                </div>
              </div>
            </section>

            {/* FUNNEL */}
            <section className="border border-[#003B73]/10 bg-[#003B73] text-white">
              <div className="border-b border-white/10 p-5 md:p-6">
                <div className="text-[8px] font-black tracking-[0.18em] text-white/40">
                  USER JOURNEY
                </div>

                <h2 className="mt-1 text-lg font-black">
                  CONVERSION FUNNEL
                </h2>
              </div>

              <div className="p-5 md:p-6">
                <div className="space-y-5">
                  <FunnelRow
                    label="LANDING PAGE"
                    value="12,482"
                    percentage="100%"
                    width="100%"
                  />

                  <FunnelRow
                    label="ACCOUNT CREATED"
                    value="1,842"
                    percentage="14.75%"
                    width="74%"
                  />

                  <FunnelRow
                    label="APPLICATION STARTED"
                    value="721"
                    percentage="5.78%"
                    width="58%"
                  />

                  <FunnelRow
                    label="APPLICATION SUBMITTED"
                    value="436"
                    percentage="3.49%"
                    width="35%"
                  />

                  <FunnelRow
                    label="PAYMENT"
                    value="351"
                    percentage="2.81%"
                    width="28%"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* ACTIVITY + SOURCES */}
          <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.75fr]">
            {/* LIVE ACTIVITY */}
            <section className="border border-[#003B73]/10 bg-white">
              <div className="flex items-center justify-between border-b border-[#003B73]/10 p-5 md:p-6">
                <div>
                  <div className="flex items-center gap-2 text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                    <span className="h-2 w-2 rounded-full bg-[#24A148]" />
                    LIVE FEED
                  </div>

                  <h2 className="mt-1 text-lg font-black">
                    RECENT ACTIVITY
                  </h2>
                </div>

                <Link
                  href="/admin/activity"
                  className="flex items-center gap-2 text-[8px] font-black tracking-[0.12em] text-[#0057A8]"
                >
                  VIEW ALL
                  <ArrowRight size={12} />
                </Link>
              </div>

              <div className="divide-y divide-[#003B73]/7">
                {activity.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={index}
                      className="flex items-center gap-4 px-5 py-4 md:px-6"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#F2F4F5] text-[#0057A8]">
                        <Icon size={15} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-black">
                          {item.title}
                        </div>

                        <div className="mt-1 text-[9px] text-[#003B73]/40">
                          {item.detail}
                        </div>
                      </div>

                      <div className="shrink-0 text-[8px] font-bold text-[#003B73]/30">
                        {item.time}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* TRAFFIC SOURCES */}
            <section className="border border-[#003B73]/10 bg-white">
              <div className="border-b border-[#003B73]/10 p-5 md:p-6">
                <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                  ACQUISITION
                </div>

                <h2 className="mt-1 text-lg font-black">
                  TRAFFIC SOURCES
                </h2>
              </div>

              <div className="p-5 md:p-6">
                <div className="space-y-6">
                  {sources.map((source) => (
                    <div key={source.name}>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[9px] font-black">
                          {source.name.toUpperCase()}
                        </span>

                        <span className="text-[9px] font-black text-[#003B73]/45">
                          {source.visitors}
                        </span>
                      </div>

                      <div className="h-2 bg-[#003B73]/7">
                        <div
                          className="h-full bg-[#0057A8]"
                          style={{
                            width: `${source.percentage * 2.5}%`,
                          }}
                        />
                      </div>

                      <div className="mt-1 text-[8px] font-bold text-[#003B73]/30">
                        {source.percentage}% OF TOTAL
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* OPERATIONAL SNAPSHOT */}
          <section className="mt-5 border border-[#003B73]/10 bg-white">
            <div className="border-b border-[#003B73]/10 p-5 md:p-6">
              <div className="text-[8px] font-black tracking-[0.18em] text-[#003B73]/40">
                OPERATIONS
              </div>

              <h2 className="mt-1 text-lg font-black">
                OPERATIONAL SNAPSHOT
              </h2>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-4">
              <OperationalCard
                title="APPLICATIONS"
                value="436"
                detail="351 paid"
                icon={FileText}
                href="/admin/applications"
              />

              <OperationalCard
                title="AIRDROP"
                value="6,241"
                detail="participants"
                icon={Gift}
                href="/admin/airdrop"
              />

              <OperationalCard
                title="WALLETS"
                value="392"
                detail="connected"
                icon={Wallet}
                href="/admin/users"
              />

              <OperationalCard
                title="FLAGGED"
                value="7"
                detail="requires review"
                icon={XCircle}
                href="/admin/applications"
                danger
              />
            </div>
          </section>

          {/* FOOTER */}
          <div className="mt-8 flex flex-col justify-between gap-3 border-t border-[#003B73]/10 pt-5 text-[8px] font-black tracking-[0.12em] text-[#003B73]/30 md:flex-row">
            <span>DNGT ADMIN • DEMO ENVIRONMENT</span>

            <span>
              LAST UPDATED JUST NOW • MOCK DATA
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

function FunnelRow({
  label,
  value,
  percentage,
  width,
}: {
  label: string;
  value: string;
  percentage: string;
  width: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[8px] font-black tracking-[0.12em] text-white/45">
          {label}
        </span>

        <div className="flex items-center gap-3">
          <span className="text-xs font-black">{value}</span>
          <span className="text-[8px] font-black text-[#F5E900]">
            {percentage}
          </span>
        </div>
      </div>

      <div className="h-2 bg-white/10">
        <div
          className="h-full bg-[#F5E900]"
          style={{ width }}
        />
      </div>
    </div>
  );
}

function OperationalCard({
  title,
  value,
  detail,
  icon: Icon,
  href,
  danger = false,
}: {
  title: string;
  value: string;
  detail: string;
  icon: typeof FileText;
  href: string;
  danger?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group border-b border-[#003B73]/7 p-5 transition hover:bg-[#F7F7F2] md:p-6 xl:border-b-0 xl:border-r xl:last:border-r-0"
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center ${
            danger
              ? "bg-red-50 text-red-500"
              : "bg-[#F2F4F5] text-[#0057A8]"
          }`}
        >
          <Icon size={15} />
        </div>

        <ArrowRight
          size={15}
          className="text-[#003B73]/20 transition group-hover:translate-x-1 group-hover:text-[#003B73]"
        />
      </div>

      <div className="mt-5 text-[8px] font-black tracking-[0.15em] text-[#003B73]/40">
        {title}
      </div>

      <div className="mt-1 text-2xl font-black">
        {value}
      </div>

      <div className="mt-1 text-[9px] font-bold text-[#003B73]/35">
        {detail}
      </div>
    </Link>
  );
}