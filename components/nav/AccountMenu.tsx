"use client";

// The reader's picture on the computer's top bar, and the small menu that hangs
// from it (2.1; his yes of 2026-12-11, "sure looks nice", to docs/plans/v2.1/topbar-revamp/). It holds what
// the bar no longer carries as words of its own: Support, which the footer also
// has, and the reader's own Plus, which "Plus Activated" said in the widest pill
// on the bar. A reader who holds Plus or Pro wears a small check on the picture.
//
// It opens as Discover's does (DiscoverDropdown): on hover or focus, and the
// picture itself still leads to the account, so a tap on a tablet goes there.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlusCheck } from "@/components/premium/PremiumUI";
import { ReaderAvatar } from "@/components/profile/ReaderAvatar";

const OPEN_DELAY = 120;
const CLOSE_DELAY = 200;
const MENU_ANIM_MS = 200;

export function AccountMenu({
  name,
  picture,
  tier,
  pathname,
  lit,
}: {
  name: string | null;
  picture: string | null;
  /** The reader's own plan, as usePremiumTier reads it. */
  tier: "plus" | "pro" | "free" | "loading";
  pathname: string;
  /** On the account's own page: the ring shows where you are. */
  lit: boolean;
}) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const holds = tier === "plus" || tier === "pro";

  /* eslint-disable react-hooks/set-state-in-effect -- mount/visible are the
     animation gate, a frame apart, as in DiscoverDropdown and Sheet. */
  useEffect(() => {
    if (open) {
      setMounted(true);
      const r = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(r);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setMounted(false), MENU_ANIM_MS);
    return () => window.clearTimeout(timer);
  }, [open]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const clearTimers = useCallback(() => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);
  const closeNow = useCallback(() => {
    clearTimers();
    setOpen(false);
  }, [clearTimers]);
  function openNow() {
    clearTimers();
    setOpen(true);
  }
  function scheduleOpen() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    if (open || openTimer.current) return;
    openTimer.current = window.setTimeout(() => {
      openTimer.current = null;
      setOpen(true);
    }, OPEN_DELAY);
  }
  function scheduleClose() {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    openTimer.current = null;
    if (closeTimer.current) return;
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      setOpen(false);
    }, CLOSE_DELAY);
  }

  // Closed on a page change, as Discover's menu is.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }
  useEffect(() => clearTimers, [clearTimers]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNow();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeNow]);

  const rows: { key: string; href: string; label: string; check?: boolean }[] = [
    { key: "account", href: "/account", label: t("nav.yourAccount") },
    ...(holds ? [{ key: "plan", href: "/plan", label: t(tier === "pro" ? "nav.proActivated" : "nav.plusActivated"), check: true }] : []),
    { key: "support", href: "/support", label: t("nav.support") },
    { key: "settings", href: "/settings", label: t("nav.settings") },
  ];

  return (
    <div
      className="relative flex items-center"
      onMouseEnter={scheduleOpen}
      onMouseLeave={scheduleClose}
      onFocus={openNow}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) scheduleClose();
      }}
    >
      <Link
        href="/account"
        aria-label={t("nav.yourAccount")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-current={lit ? "page" : undefined}
        className={cn(
          "hit-44 relative inline-flex rounded-full p-[2px] ring-1 transition-shadow duration-150",
          lit ? "ring-paper/70" : "ring-transparent hover:ring-paper/40",
        )}
      >
        <ReaderAvatar name={name} picture={picture} size={32} />
        {holds ? (
          // The reader's Plus, said quietly: a check in the page's ink, ringed in the bar's ground.
          <span
            aria-hidden
            data-plus-mark=""
            className="absolute -bottom-0.5 -end-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-paper ring-2 ring-night"
          >
            <PlusCheck size={10} className="text-night" />
          </span>
        ) : null}
      </Link>
      {mounted && (
        <div
          role="menu"
          tabIndex={-1}
          className={cn(
            "absolute end-0 top-full mt-3 min-w-[220px] origin-top-right",
            "rounded-md border border-white/12 bg-night/95 backdrop-blur-xl",
            "shadow-[0_10px_40px_rgba(0,0,0,0.55)] py-2 z-50",
            "transition-[opacity,translate,scale] duration-200 ease-linear motion-reduce:transition-none",
            visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-1 scale-[0.97] pointer-events-none",
          )}
          onMouseEnter={openNow}
          onMouseLeave={scheduleClose}
        >
          {rows.map((row) => {
            const here = pathname === row.href || pathname.startsWith(row.href + "/");
            return (
              <Link
                key={row.key}
                href={row.href}
                role="menuitem"
                className={cn(
                  "flex min-h-11 items-center gap-2 px-4 py-2 font-sans text-ui font-medium transition-colors duration-150",
                  here ? "text-paper" : "text-paper/75 hover:text-paper hover:bg-white/[0.04]",
                )}
              >
                {row.check ? <PlusCheck size={13} /> : null}
                {row.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
