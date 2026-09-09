import { Link, useLocation } from "wouter";
import { LogOut, Menu, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { homePathFor } from "@/lib/authPaths";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = useMemo(() => {
    const items = [{ href: "/", label: "Home" }];
    if (user) {
      items.push({
        href: homePathFor(user),
        label: user.role === "ADMIN" ? "Admin" : "Dashboard",
      });
    } else {
      items.push({ href: "/dashboard", label: "Dashboard" });
    }
    return items;
  }, [user]);

  if (
    location === "/login" ||
    location === "/register" ||
    location === "/oauth/callback"
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-black">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center rounded-md bg-white px-2 py-1">
          <BrandLogo imgClassName="h-9 max-w-[200px]" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "font-outfit text-sm text-zinc-400 transition hover:text-white",
                location === link.href &&
                  "border-b-2 border-[#FF5A48] pb-0.5 text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-zinc-400">{user.fullName}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void logout()}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-zinc-300"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-zinc-800 bg-black px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-zinc-300"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <Button variant="outline" onClick={() => void logout()}>
                Logout
              </Button>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
