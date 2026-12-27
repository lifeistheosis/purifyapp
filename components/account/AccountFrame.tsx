"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { AccountTabs } from "@/components/account/AccountTabs";
import { useColumn } from "@/components/account/useColumn";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { KeepTray } from "@/components/profile/KeepTray";
import { ReaderCard } from "@/components/profile/ReaderCard";
import { CardOutline, TrayOutline } from "@/components/profile/ReaderCardOutline";
import { cn } from "@/lib/cn";
import { useMyCardAwaited } from "@/lib/profile/myCard";

/** The editor draws the reader's own card beside its fields: a second one would stand next to it. */
const EDITOR = "/account/profile/edit";
const SANS = "[--font-heading:var(--font-sans)]";

/**
 * The account on a computer (his note 31, 2026-12-24): who the reader is at the left, held in place on every section,
 * and the section itself at the right, set to the same edges as the bar above it.
 *
 * It was one column 820px wide in the middle of the screen, under a strip and a row of tabs. The strip's "Back to
 * chooser" sent a signed-in reader to /account, which sends them straight back here (DesktopAccountGate), so it goes.
 *
 * From 768 to 1024 the left column lies across the top, in two halves. A phone, and the apps at any width, never draw
 * it: there each section wears its own bar (AccountTopBar) and Profile carries the same pieces itself.
 */
export function AccountFrame({ children }: { children: ReactNode }) {
  const { t } = useTranslate();
  const pathname = usePathname() ?? "";
  const wide = useColumn();
  const awaited = useMyCardAwaited();
  const column = useRef<HTMLElement>(null);
  // How tall the column is, for the place it is held at: a reader's own name, status and badges decide it.
  useEffect(() => {
    const el = column.current;
    if (!el) return;
    const read = () => el.style.setProperty("--column", `${el.offsetHeight}px`);
    const seen = new ResizeObserver(read);
    seen.observe(el);
    return () => seen.disconnect();
  }, [pathname, wide]);
  // Its headings in the app's own sans, as every title in a design, and the editor's with the rest.
  if (pathname.startsWith(EDITOR)) return <div className={SANS}>{children}</div>;
  return (
    <div className="native-md-block lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-14">
      {wide ? (
        <aside
          ref={column}
          className={cn(
            "native-md-hidden hidden",
            "md:mb-12 md:grid md:grid-cols-2 md:items-start md:gap-3.5",
            // Held in place. On a screen shorter than the column it goes up until its foot shows, and holds there.
            "lg:sticky lg:top-[min(88px,calc(100dvh-var(--column,0px)-20px))] lg:mb-0 lg:grid-cols-1",
          )}
          data-account-dashboard=""
        >
          {awaited ? <CardOutline /> : <ReaderCard />}
          {/* Under the card, its place hangs on what the card holds: unseen until that is known, never seen to move. */}
          <div className={cn("space-y-3.5", awaited && "lg:invisible")}>
            {awaited ? <TrayOutline /> : <KeepTray />}
            <div>
              {/* The page's own name (his note 5), over the sections it holds. */}
              <p className="px-4 pb-1 pt-1 font-sans text-caption font-semibold text-paper/55">{t("nav.yourAccount")}</p>
              <AccountTabs />
            </div>
          </div>
        </aside>
      ) : null}
      <div className={cn("min-w-0", SANS)}>{children}</div>
    </div>
  );
}
