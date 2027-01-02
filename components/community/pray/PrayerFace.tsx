"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { StageIcon } from "@/components/prayers/StageIcon";
import { PurifyMark } from "@/components/ui/PurifyMark";
import type { HeadIcon } from "@/lib/prayers/headIcon";
import { goBack } from "@/lib/nav/goBack";
import { movePage } from "@/lib/ui/inPageMove";
import { haptic } from "@/lib/ui/motion";

import "./pray.css";

/** Pray together, where each page of it goes back to. */
export const PRAY_HOME = "/community#pray";

/**
 * A prayer of Pray together on its own page (2.1, note 46; his Yes of 2026-12-26): one person's (./PrayerPage.tsx), and the one
 * everyone says at nine (./NinePage.tsx). An icon whole, a name, a quiet line, the prayer large in the reader's own letters,
 * and one button, Amen.
 *
 * Amen is answered: the icon and the name stand where they are, and under them the prayer gives way to the cross, drawn from
 * the line, and "Glory to God." (app/globals.css, "A finish, the same at every end"). Then the page offers what was held back
 * until the prayer was said. Nothing is told to anyone: that it was prayed stays on this screen.
 */
export function PrayerFace({
  icon,
  carry,
  name,
  under,
  stays,
  prayer,
  long = false,
  instead,
  quiet,
  after,
}: {
  icon: HeadIcon;
  /** The icon of the row it was opened from lands in this one (lib/ui/routeMotion.ts). */
  carry: string;
  name: string;
  /** Under the name: whose words ask, what for and until when. */
  under: ReactNode;
  /** Said under it, and still there once the prayer is said. */
  stays?: ReactNode;
  prayer: ReactNode;
  /** More than a few lines: the page scrolls, and its icon keeps its size. */
  long?: boolean;
  /** In Amen's place, where there is something else to do. */
  instead?: ReactNode;
  /** The quiet actions, before and after. */
  quiet: ReactNode;
  /** What is offered once it has been prayed. */
  after?: ReactNode;
}) {
  const { t } = useTranslate();
  const router = useRouter();
  const [prayed, setPrayed] = useState(false);
  const face = useRef<HTMLDivElement>(null);
  const below = useRef<HTMLDivElement>(null);
  const glory = useRef<HTMLHeadingElement>(null);

  function amen() {
    haptic("medium");
    // The icon stands where it stood, whatever is under it now.
    const stage = face.current?.querySelector<HTMLElement>(".prayer-stage");
    if (stage) face.current?.style.setProperty("--stood", `${stage.offsetHeight}px`);
    // Said at the foot of a long prayer, the page turns back up to its icon: then all of it changes, and not one part.
    const atHead = window.scrollY < 8;
    movePage(() => setPrayed(true), atHead ? { grows: [below.current], glides: [], rest: "still" } : {});
  }
  useLayoutEffect(() => {
    if (!prayed) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    glory.current?.focus({ preventScroll: true });
  }, [prayed]);

  return (
    <div ref={face} data-pray-face="" data-prayed={prayed || undefined} data-long={long || undefined} className="pray-face">
      <div className="prayer-stage">
        <StageIcon icon={icon} data-carry-into={carry} />
      </div>
      <h1 id="pray-name" dir="auto" className="prayer-name pray-face-name">
        {name}
      </h1>
      {prayed ? (
        <div key="prayed" ref={below} data-moment="" data-pray-finish="" className="pray-face-below">
          <div className="pray-face-finish">
            <div aria-hidden className="rule-complete-lamp">
              <PurifyMark size={30} />
            </div>
            <h2 ref={glory} tabIndex={-1} data-finish-words="" className="ui-heading focus:outline-none">
              {t("prayers.rope.glory")}
            </h2>
          </div>
          {stays}
          <div data-finish-after="" className="pray-face-foot">
            <button type="button" onClick={() => goBack(router, PRAY_HOME)} data-pray-done="" className="ui-quiet tap-press pray-face-go">
              {t("common.done")}
            </button>
            <div className="pray-face-quiet">
              {after}
              {quiet}
            </div>
          </div>
        </div>
      ) : (
        <div key="prayer" ref={below} className="pray-face-below">
          <div className="pray-face-under">
            {under}
            {stays}
          </div>
          <div className="pray-face-prayer">{prayer}</div>
          <div className="pray-face-foot">
            {instead ?? (
              <button type="button" onClick={amen} data-amen="" className="ui-full tap-press pray-face-go">
                {t("community.respond.amen")}
              </button>
            )}
            <div className="pray-face-quiet">{quiet}</div>
          </div>
        </div>
      )}
    </div>
  );
}
