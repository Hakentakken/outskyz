"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Package, Settings } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/utils/cn";

/**
 * Account control in the header.
 *
 * Signed out: a clear "Login" button.
 * Signed in: an avatar that opens a menu with Packages / Admin / Sign out.
 *
 * Previously this was a bare icon that signed you straight out on click, with
 * no way to reach your orders.
 */
export function AccountMenu() {
  const { user, profile, isLoading, isConfigured, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Avoid a flash of the wrong control while the session resolves.
  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="border-gold/25 bg-gold/5 hidden h-11 w-11 animate-pulse rounded-sm border md:block"
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        aria-label="Sign in to your account"
        className="border-gold/40 text-gold hover:bg-gold/10 hidden min-h-11 items-center justify-center rounded-sm border px-5 text-xs font-semibold tracking-widest uppercase transition-colors md:inline-flex"
      >
        {isConfigured ? "Login" : "Account"}
      </Link>
    );
  }

  const displayName =
    profile?.full_name?.trim() || user.email?.split("@")[0] || "Account";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${displayName}`}
        className="border-gold/40 text-gold hover:bg-gold/10 flex min-h-11 items-center gap-2 rounded-sm border pr-3 pl-1.5 transition-colors"
      >
        <span
          aria-hidden="true"
          className="bg-gold/15 font-display text-gold flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold"
        >
          {initial}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-3.5 w-3.5 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account"
          className="border-gold/25 bg-void/95 absolute top-full right-0 z-50 mt-3 w-56 overflow-hidden rounded-sm border shadow-[0_8px_30px_rgba(0,0,0,0.6)] backdrop-blur-md"
        >
          <div className="border-gold/15 border-b px-4 py-3">
            <p className="text-ivory truncate text-sm font-medium">
              {displayName}
            </p>
            <p className="text-muted truncate text-xs">{user.email}</p>
          </div>

          <div className="py-1.5">
            <Link
              href="/packages"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="text-ivory/80 hover:bg-gold/10 hover:text-gold flex items-center gap-3 px-4 py-2.5 text-sm transition-colors"
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              Explore Packages
            </Link>

            {profile?.is_admin ? (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="text-ivory/80 hover:bg-gold/10 hover:text-gold flex items-center gap-3 px-4 py-2.5 text-sm transition-colors"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Admin Panel
              </Link>
            ) : null}
          </div>

          <div className="border-gold/15 border-t py-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void signOut();
              }}
              className="text-ivory/80 flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
