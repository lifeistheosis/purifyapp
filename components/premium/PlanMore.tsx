import type { ReactNode } from "react";

import { T } from "@/components/i18n/T";
import { FeatureList, PlusCheck } from "@/components/premium/PremiumUI";
import { CARD_REASONS, PLUS_ITEM_KEYS, freeKeys } from "@/lib/premium/planWords";
import { PRO_ROWS, PRO_SOLD_ROWS, SOON_LABEL } from "@/lib/premium/plusRows";

/**
 * Everything else in each plan, under the cards (2.0; his calls of
 * 2026-11-29). Each card gives its first CARD_REASONS; the rest of each plan
 * stands here, once, in a column under its card on a computer. So no feature
 * is named twice on the page (his rule of each thing once on a screen), and
 * the second copy of the free list that stood under the cards ("Free, and
 * always") is gone. Pro's coming rows stand here and nowhere it is sold,
 * marked Coming soon (PRO_SOLD_ROWS).
 *
 * No hooks: the plans page renders it on the server.
 */
export function PlanMore() {
  const free = freeKeys().slice(CARD_REASONS);
  const plus = PLUS_ITEM_KEYS.slice(CARD_REASONS);
  const onProCard = new Set(PRO_SOLD_ROWS.slice(0, CARD_REASONS).map((r) => r.id));
  const pro = PRO_ROWS.filter((r) => !onProCard.has(r.id));
  if (free.length + plus.length + pro.length === 0) return null;

  return (
    <section id="more" data-plan-more="" className="scroll-mt-24 px-5 pb-6 pt-10 md:px-8 md:pt-14">
      <div className="mx-auto max-w-[1120px]">
        <h2 className="mb-8 text-center text-title font-bold tracking-[-0.01em] text-paper md:mb-10">
          <T k="premium.compareHeading" />
        </h2>
        <div className="grid gap-10 lg:grid-cols-3 lg:gap-5">
          {free.length > 0 ? (
            <Group name={<T k="premium.standardName" />}>
              <ul className="grid gap-3.5">
                {free.map((key) => (
                  <li key={key} className="flex gap-3">
                    <PlusCheck size={15} className="mt-[3px]" />
                    <span className="font-sans text-ui leading-snug text-paper/90">
                      <T k={key} />
                    </span>
                  </li>
                ))}
              </ul>
            </Group>
          ) : (
            <span aria-hidden className="hidden lg:block" />
          )}
          {plus.length > 0 ? (
            <Group name={<T k="plus.badge" />}>
              <FeatureList
                items={plus.map((k) => ({ id: k.id, title: <T k={k.title} />, sub: <T k={k.sub} /> }))}
                soonLabel={<T k={SOON_LABEL} />}
              />
            </Group>
          ) : (
            <span aria-hidden className="hidden lg:block" />
          )}
          {pro.length > 0 ? (
            <Group name={<T k="profile.badge.pro" />}>
              <FeatureList
                items={pro.map((r) => ({ id: r.id, title: <T k={r.name} />, sub: <T k={r.body} />, soon: r.soon }))}
                soonLabel={<T k={SOON_LABEL} />}
              />
            </Group>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Group({ name, children }: { name: ReactNode; children: ReactNode }) {
  return (
    <div className="lg:px-7">
      <h3 className="mb-5 font-sans text-detail font-semibold text-paper/65">{name}</h3>
      {children}
    </div>
  );
}
