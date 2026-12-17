import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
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
import { APPLE_EASE, APPLE_SPRING } from "@/lib/animations";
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
    <header className="apple-glass sticky top-0 z-40 border-b border-black/[0.06]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href={user ? homePathFor(user) : "/"}
          className="flex items-center gap-2 transition-opacity duration-200 hover:opacity-80"
        >
          <BrandLogo imgClassName="h-8 w-8" textClassName="text-[19px]" />
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-full border border-black/[0.05] bg-black/[0.025] p-1 md:flex"
          aria-label="Primary"
        >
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
                  "relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-200",
                  isActive
                    ? "text-[#1D1D1F]"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-xs ring-1 ring-black/[0.05]"
                  />
                )}
                {link.isAi && (
                  <Sparkles
                    className={cn(
                      "h-3.5 w-3.5 transition-colors",
                      isActive ? "text-[#0071E3]" : "text-[#0071E3]/75",
                    )}
                  />
                )}
                <span>{link.label}</span>
                {link.isAi && (
                  <span className="relative ml-0.5 flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 rounded-full border border-black/[0.06] bg-white/80 py-1 pl-1.5 pr-3.5 shadow-xs">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D1D1F] text-[11px] font-semibold text-white">
                  {getInitials(user.fullName)}
                </div>
                <div className="flex flex-col leading-none">
                  <span className="text-xs font-semibold text-[#1D1D1F]">
                    {user.fullName}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium text-[#86868B]">
                    {user.role === "ADMIN" ? "Administrator" : "Personal"}
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void logout()}
                className="px-3.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="px-4 text-[13px]">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="px-4 text-[13px]">
                  Open Account
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white/90 text-[#1D1D1F] transition hover:bg-[#F5F5F7] md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: APPLE_EASE }}
            className="overflow-hidden border-t border-black/[0.06] bg-white/95 backdrop-blur-2xl md:hidden"
          >
            <div className="px-4 pb-5 pt-3">
              {user && (
                <div className="mb-3 flex items-center justify-between rounded-2xl border border-black/[0.06] bg-[#F5F5F7] p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1D1D1F] text-xs font-semibold text-white">
                      {getInitials(user.fullName)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1D1D1F]">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-[#6E6E73]">{user.email}</p>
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
                        "flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition",
                        isActive
                          ? "bg-[#EBF4FF] text-[#0051A8]"
                          : "text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]",
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        {link.isAi && (
                          <Sparkles className="h-4 w-4 text-[#0071E3]" />
                        )}
                        {link.label}
                      </span>
                      {link.isAi && (
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      )}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-2 border-t border-black/[0.06] pt-4">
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
                  <div className="grid grid-cols-2 gap-2.5">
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
