"use client";

import { usePrayerLetters } from "@/components/community/pray/letters";
import { PrayerFace } from "@/components/community/pray/PrayerFace";
import { SharePrayer } from "@/components/community/pray/SharePrayer";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useInReadersLanguage } from "@/components/i18n/useInReadersLanguage";
import { RULE_FILES } from "@/components/prayers/RuleInReadersLanguage";
import { UndoBar } from "@/components/ui/UndoBar";
import { NINE_ICON, NINE_PRAYER } from "@/lib/campaigns/nine";
import { textDir } from "@/lib/i18n/textDir";
import { stanzasOf } from "@/lib/prayers/lines";
import type { Rule } from "@/lib/prayers/types";
import { useModernRule } from "@/lib/prayers/useModernRule";
import { useUndo } from "@/lib/ui/useUndo";

const FILE = `rules/${NINE_PRAYER.rule}.json`;

/**
 * Tonight's prayer (2.1, note 46; his Yes of 2026-12-26): the one everyone says at nine, each where they are, under Rublev's
 * Trinity. It is the Trisagion, from the morning prayers' own file, in the reader's language and English as that rule is
 * (components/prayers/RuleInReadersLanguage.tsx). It stands at every hour, and it stands in the page itself, so it is there
 * with no signal.
 *
 * `rule` is the file cut to this one prayer (app/(app)/campaigns/nine/page.tsx).
 */
export function NinePage({ rule }: { rule: Rule }) {
  const { t } = useTranslate();
  const read = useInReadersLanguage<Rule>(rule, RULE_FILES[FILE], FILE);
  const { rule: shown } = useModernRule(read.value, FILE, read.coming ? "" : read.lang);
  const prayer = shown.prayers.find((p) => p.id === NINE_PRAYER.id) ?? rule.prayers[0];
  const letters = usePrayerLetters(true);
  const { entry, offer, undo } = useUndo();
  const words = { lang: read.lang, dir: textDir(read.lang) };
  return (
    <>
      <PrayerFace
        icon={NINE_ICON}
        carry="nine"
        name={t("prayers.rope.nameTrisagion")}
        long
        under={<p className="ui-line">{t("prayNew.nine")}</p>}
        prayer={
          <>
            {prayer.instruction ? (
              <p {...words} className="ui-line">
                {prayer.instruction}
              </p>
            ) : null}
            <div {...words} {...letters}>
              {stanzasOf(prayer.text ?? "").map((lines, i) => (
                <p key={i}>
                  {lines.map((line) => line.text).join("\n")}
                </p>
              ))}
            </div>
            <p className="ui-caption">{t("prayNew.icon")}</p>
            <p className="ui-caption">
              {t("prayers.reader.sourceLabel")} <span {...words}>{shown.source}</span>
            </p>
          </>
        }
        quiet={<SharePrayer icon={NINE_ICON} line={t("prayNew.nine")} url="/community#pray" onSay={(label) => offer({ label, restore: () => {}, only: true })} />}
      />
      <UndoBar entry={entry} onUndo={undo} />
    </>
  );
}
