"use client";

import { leafTitle } from "@/components/reading/leafTitle";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlanPicture } from "@/components/plans/PlanPicture";
import { getPlan } from "@/lib/plans/plans";
import { usePlans } from "@/lib/plans/progress";
import { useMounted } from "@/lib/useMounted";

import "./plans.css";

/**
 * The head of a reading plan's page: one card with the saint's picture whole beside the plan's name, how long it is or how far
 * it is read, and what it is. The picture is the one its tile wears on the plans' list, and travels from there into this card
 * and back (lib/ui/routeMotion.ts, "A picture that leads to its own page").
 *
 * Until January 2, 2027 the picture was a band from the screen's top, with the clock, the bar's buttons and the plan's name
 * over it. A band as wide as the screen cannot hold a whole head clear of all three: on a tablet and on a phone's side every
 * saint was cut at the mouth, and on a phone the kings lost their crowns (the checker's find 6). Nothing stands on the picture
 * now, and it is held by where the head is in it (lib/plans/heads.ts).
 *
 * Until a day is read the plan's length stands under its name, unless the name says it ("Acts in 28 days"), and from the first
 * day the count and its line: no zero as a first sight (his note 7 of build 97). One room is kept for either, so the name
 * stands still when the first day is marked.
 */
export function PlanHead({ id }: { id: string }) {
  const { t, tn } = useTranslate();
  const mounted = useMounted();
  const progress = usePlans()[id];
  const plan = getPlan(id);
  if (!plan) return null;
  const name = t(`plans.${id}.name`);
  const total = plan.days.length;
  const read = mounted && progress ? Object.keys(progress.done).length : 0;
  return (
    <header data-plan-head="" className="ui-card pl-card">
      <PlanPicture plan={plan} into />
      <div className="pl-words">
        <h1 id="plan-title" className="ui-heading pl-name text-balance" {...planName(name)}>
          {name}
        </h1>
        <div data-plan-state={read > 0 ? "count" : "days"} className="pl-facts ui-caption tabular-nums">
          {read > 0 ? (
            <>
              <p>{t("plans.progress", { read, total })}</p>
              <PlanRead read={read} total={total} />
            </>
          ) : name.includes(String(total)) ? null : (
            <p>{tn("plans.days", total)}</p>
          )}
        </div>
      </div>
      <p className="ui-line pl-line">{t(`plans.${id}.body`)}</p>
    </header>
  );
}

/** From this many letters a word is wider than half a phone's card even at a row's size, and may be parted. */
const LONG = 11;

/** A plan's name on its card: as large as its longest word allows (plans.css, .pl-name). */
export function planName(name: string) {
  return { style: leafTitle(name), "data-long": name.split(/\s+/).some((word) => word.length > LONG) ? "" : undefined };
}

/** How far a plan is read, drawn. */
export function PlanRead({ read, total }: { read: number; total: number }) {
  return (
    <div aria-hidden className="pl-read">
      <i style={{ "--read": `${Math.round((read / total) * 100)}%` } as React.CSSProperties} />
    </div>
  );
}
