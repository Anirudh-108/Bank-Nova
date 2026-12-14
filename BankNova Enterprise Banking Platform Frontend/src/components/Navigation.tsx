import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Sparkles,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { homePathFor } from "@/lib/authPaths";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string; isAi?: boolean };

function getInitials(name?: string) {
  if (!name) return "BN";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  // Signed-in users get task-only navigation; marketing pages (Home, About) are for visitors.
  const links = useMemo<NavLink[]>(() => {
    if (!user) {
      return [
        { href: "/", label: "Home" },
        { href: "/dashboard", label: "Banking" },
        { href: "/assistant", label: "AI Concierge", isAi: true },
        { href: "/about", label: "About" },
      ];
    }
    if (user.role === "ADMIN") {
      return [{ href: "/admin", label: "Admin Console" }];
    }
    return [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/assistant", label: "AI Concierge", isAi: true },
    ];
  }, [user]);

  if (
    location === "/login" ||
    location === "/register" ||
    location === "/oauth/callback"
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href={user ? homePathFor(user) : "/"}
          className="flex items-center gap-2 transition-opacity hover:opacity-90"
        >
          <BrandLogo imgClassName="h-9 w-9" textClassName="text-xl" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((link) => {
            const isActive =
              link.href === "/"
                ? location === "/"
                : location === link.href ||
                  (link.href === "/assistant" && location === "/chat");

            return (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all",
                  isActive
                    ? "bg-brand-soft text-brand-premium shadow-xs"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-brand-navy",
                )}
              >
                {link.isAi && (
                  <Sparkles
                    className={cn(
                      "h-3.5 w-3.5",
                      isActive ? "text-brand" : "text-brand/80",
                    )}
                  />
                )}
                {link.label}
                {link.isAi && (
                  <span className="relative ml-0.5 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-slate-50/80 py-1 pl-1.5 pr-3">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-navy font-outfit text-xs font-semibold text-white">
                  {getInitials(user.fullName)}
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-xs font-semibold text-brand-navy">
                    {user.fullName}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                    {user.role === "ADMIN" ? "Administrator" : "Personal"}
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void logout()}
                className="rounded-xl"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="rounded-xl px-4">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="rounded-xl px-4">
                  Open Account
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-brand-navy md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200/80 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          {user && (
            <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy font-outfit text-xs font-semibold text-white">
                  {getInitials(user.fullName)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-brand-navy">
                    {user.fullName}
                  </p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
              </div>
              <Badge variant={user.role === "ADMIN" ? "navy" : "default"}>
                {user.role === "ADMIN" ? (
                  <>
                    <Shield className="h-3 w-3" />
                    Admin
                  </>
                ) : (
                  <>
                    <LayoutDashboard className="h-3 w-3" />
                    Customer
                  </>
                )}
              </Badge>
            </div>
          )}

          <div className="flex flex-col gap-1">
            {links.map((link) => {
              const isActive =
                link.href === "/"
                  ? location === "/"
                  : location === link.href ||
                    (link.href === "/assistant" && location === "/chat");
              return (
                <Link
                  key={`${link.href}-${link.label}-m`}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-brand-soft text-brand-premium"
                      : "text-slate-600 hover:bg-slate-100",
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    {link.isAi && <Sparkles className="h-4 w-4 text-brand" />}
                    {link.label}
                  </span>
                  {link.isAi && (
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {user ? (
              <Button
                variant="outline"
                className="w-full justify-center"
                onClick={() => {
                  setOpen(false);
                  void logout();
                }}
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign in
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">Open Account</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
