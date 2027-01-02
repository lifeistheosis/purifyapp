"use client";

import type { ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PartSwitch } from "@/components/prayers/mine/PartSwitch";
import { StageIcon } from "@/components/prayers/StageIcon";
import { headIcon } from "@/lib/prayers/headIcon";
import { MY_RULE_IDS, MY_RULE_PARTS, type MyRulePart } from "@/lib/prayers/myRule";

/**
 * The head of Your rule, drawn anew for 2.1 (N25, Ven's word for the whole Prayers section: "i want a full redesign"). From the
 * top: Morning or Evening, the half's own icon whole, the page's name, one quiet line and one button. Until 2.1 the icon
 * filled the top of the screen under the clear bar, washed out, and the page's name lay across Christ's mouth.
 *
 * Both halves are always drawn in the one place, the chosen one seen, so the switch moves nothing: the icon, the line and
 * the button cross (./my-rule.css). `part` is null until the device has said which half it is (the hour, the address, the
 * rule kept on it): until then neither stands, and the page keeps their place.
 *
 * The icons are the prayer book's own for its Morning and Evening prayers: the Resurrection and Christ Pantocrator
 * (docs/editorial-standards.md, item 26). The name is the page's one h1, and the bar takes it once it has scrolled away.
 */
export function RuleHead({ part, onTurn, says }: { part: MyRulePart | null; onTurn: (part: MyRulePart) => void; /** A half's quiet line and its button. */ says: (part: MyRulePart) => ReactNode }) {
  const { t } = useTranslate();
  return (
    <header className="prayer-two-head">
      <PartSwitch value={part} onChange={onTurn} />
      <div data-rule-icon={part ?? undefined} className="prayer-stage">
        {MY_RULE_PARTS.map((p) => (
          <StageIcon key={p} icon={headIcon(MY_RULE_IDS[p])} data-part={p} data-on={p === part ? "" : undefined} />
        ))}
      </div>
      <div className="prayer-two-words">
        <h1 id="mine-title" className="prayer-name">
          {t("prayers.mine.title")}
        </h1>
        <div className="rule-says">
          {MY_RULE_PARTS.map((p) => (
            <div key={p} data-part={p} data-on={p === part ? "" : undefined}>
              {says(p)}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
