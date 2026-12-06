"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  History,
  Layers,
  LogOut,
  Radar,
  Settings,
  ShieldCheck,
} from "lucide-react";
import type { UserRecord } from "@/lib/types";

interface AppShellProps {
  user: UserRecord;
  unreadCount?: number;
  children: React.ReactNode;
}

export function AppShell({ user, unreadCount = 0, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [demoEnabled, setDemoEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch("/api/auth/demo")
      .then((res) => res.json())
      .then((data: { enabled?: boolean }) => {
        if (mounted) setDemoEnabled(Boolean(data.enabled));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const navItems = [
    { href: "/inbox", label: "Alert Inbox", icon: Bell, badge: unreadCount },
    { href: "/services", label: "Monitored Services", icon: Layers },
    { href: "/history", label: "History & Trust", icon: History },
    { href: "/settings", label: "Profile & Alerts", icon: Settings },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function switchDemoRole(role: "merchant" | "operator") {
    await fetch("/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    router.push(role === "operator" ? "/operator" : "/inbox");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/inbox" className="flex items-center gap-2 font-semibold text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Radar className="h-4 w-4" />
              </span>
              <span>Change Radar</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href === "/inbox" && pathname.startsWith("/alerts/"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                      active
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              {user.role === "operator" && (
                <Link
                  href="/operator"
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    pathname === "/operator"
                      ? "bg-emerald-700 text-white"
                      : "text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Operator Queue</span>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-semibold text-slate-900">
                {user.storeName}
              </div>
              <div className="text-[11px] text-slate-500">{user.email}</div>
            </div>

            {demoEnabled &&
              (user.role === "merchant" ? (
                <button
                  type="button"
                  onClick={() => switchDemoRole("operator")}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  title="Switch to internal Operator Review Queue demo"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Operator View
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => switchDemoRole("merchant")}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Merchant View
                </button>
              ))}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="flex md:hidden border-t border-slate-100 px-2 py-1.5 gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {user.role === "operator" && (
            <Link
              href="/operator"
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${
                pathname === "/operator"
                  ? "bg-emerald-700 text-white"
                  : "text-emerald-700"
              }`}
            >
              Operator
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
