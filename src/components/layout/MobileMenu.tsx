"use client";

import { useEffect, useCallback, useState, useRef } from "react";
import { NavigationLink as Link } from "@/components/ui/NavigationLink";
import { X, User, LogOut, Package } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/utils/cn";
import { useAuth } from "@/contexts/AuthContext";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Must be at least the longest exit animation in globals.css (0.25s). */
const EXIT_MS = 260;

/**
 * Full-screen mobile navigation overlay.
 *
 * This was the last framer-motion import reachable from the root layout (the
 * menu lives in the header), so every route in the app downloaded the whole
 * framer-motion runtime to render an overlay most visitors never open. The
 * motion is CSS now - `menu-overlay-in/out` and `menu-item-in/out` in
 * globals.css - which also keeps `prefers-reduced-motion` working through the
 * global rule that collapses animation durations.
 *
 * AnimatePresence gave us the fade-out on close. To keep it, the panel stays
 * mounted for `EXIT_MS` and the exit phase is *derived* (`isRendered &&
 * !isOpen`) rather than stored, so a re-render landing mid-close can never
 * leave the overlay stuck on screen.
 */
export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const { user, isAdmin, signOut } = useAuth();

  const [isRendered, setIsRendered] = useState(isOpen);
  const isClosing = isRendered && !isOpen;

  useEffect(() => {
    // State is updated from callbacks, never synchronously in the effect body.
    if (isOpen) {
      const frame = window.requestAnimationFrame(() => setIsRendered(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const timeout = window.setTimeout(() => setIsRendered(false), EXIT_MS);
    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !isRendered || !dialog) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const inertElements: [HTMLElement, boolean][] = [];
    let branch: HTMLElement = dialog;
    while (branch.parentElement) {
      for (const sibling of branch.parentElement.children) {
        if (sibling !== branch && sibling instanceof HTMLElement) {
          inertElements.push([sibling, sibling.inert]);
          sibling.inert = true;
        }
      }
      branch = branch.parentElement;
      if (branch === document.body) break;
    }
    const focusable = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
        ),
      ).filter((el) => el.getClientRects().length > 0);
    (focusable()[0] ?? dialog).focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      const first = elements[0];
      const last = elements.at(-1);
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      for (const [element, inert] of inertElements) element.inert = inert;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isOpen, isRendered, onClose]);

  const handleLinkClick = useCallback(() => {
    setIsRendered(false);
    onClose();
  }, [onClose]);

  if (!isRendered) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      className={cn(
        "bg-void/98 fixed inset-0 z-50 flex flex-col backdrop-blur-sm xl:hidden",
        isClosing ? "menu-overlay-out" : "menu-overlay-in",
      )}
    >
      <div className="flex items-center justify-between px-6 py-5 sm:px-8">
        <span className="font-display text-ivory text-lg">
          {siteConfig.name}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="border-gold/40 text-gold hover:bg-gold/10 flex h-11 w-11 items-center justify-center rounded-sm border transition-colors"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex flex-1 flex-col justify-center px-8"
      >
        <ul className="space-y-6">
          {siteConfig.navigation.main.map((item, index) => (
            <li
              key={item.href}
              className={isClosing ? "menu-item-out" : "menu-item-in"}
              // Stagger only on the way in; the exit should feel immediate.
              style={
                isClosing ? undefined : { animationDelay: `${0.05 * index}s` }
              }
            >
              <Link
                href={item.href}
                eager={isOpen}
                onClick={handleLinkClick}
                className={cn(
                  "group font-display text-ivory flex items-center gap-3 text-2xl transition-colors duration-300",
                  "after:bg-gold after:mt-2 after:block after:h-px after:w-0 after:transition-all after:duration-300",
                  "hover:text-gold hover:after:w-12",
                )}
              >
                {item.label}
              </Link>
              {item.href === "/services" ? (
                <ul className="border-gold/25 mt-3 ml-3 space-y-1 border-l pl-4">
                  <li>
                    <Link
                      href="/services/drone-show"
                      eager={isOpen}
                      onClick={handleLinkClick}
                      className="text-ivory/60 hover:text-gold focus-visible:outline-gold inline-flex min-h-11 items-center text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      Drone Show
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/services/flying-led-display"
                      eager={isOpen}
                      onClick={handleLinkClick}
                      className="text-ivory/60 hover:text-gold focus-visible:outline-gold inline-flex min-h-11 items-center text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      Flying LED Display
                    </Link>
                  </li>
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-gold/20 border-t px-8 pb-8">
        <div className="flex flex-col gap-3">
          <Link
            href="/packages"
            eager={isOpen}
            onClick={handleLinkClick}
            className="border-gold/30 bg-void/50 text-ivory hover:bg-gold/10 hover:text-gold flex items-center justify-between rounded-sm border px-4 py-3 text-lg transition-colors"
          >
            <span className="flex items-center gap-3">
              <Package className="h-5 w-5" aria-hidden="true" />
              Choose a package
            </span>
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              onClick={handleLinkClick}
              className="border-gold/30 bg-void/50 text-ivory hover:bg-gold/10 hover:text-gold flex items-center gap-3 rounded-sm border px-4 py-3 text-lg transition-colors"
            >
              <User className="h-5 w-5" aria-hidden="true" />
              Admin Panel
            </Link>
          )}

          {user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  void signOut();
                  handleLinkClick();
                }}
                className="border-gold/30 bg-void/50 text-ivory flex items-center gap-3 rounded-sm border px-4 py-3 text-lg transition-colors hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut className="h-5 w-5" aria-hidden="true" />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={handleLinkClick}
              className="border-gold/30 bg-void/50 text-ivory hover:bg-gold/10 hover:text-gold flex items-center gap-3 rounded-sm border px-4 py-3 text-lg transition-colors"
            >
              <User className="h-5 w-5" aria-hidden="true" />
              Sign In / Sign Up
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
