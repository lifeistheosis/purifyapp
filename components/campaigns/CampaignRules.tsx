"use client";

import { SafetyLine } from "@/components/campaigns/SafetyLine";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useCampaignPart } from "@/lib/campaigns/useCampaignsOpen";
import { SUPPORT_EMAIL } from "@/lib/legal/entity";

/** The id of the page's own heading: its bar takes the name once this has gone up under it. */
export const RULES_TITLE = "campaign-rules-title";

/**
 * The rules as numbered lines. The rule about pictures stands fourth, where
 * the notes drafted it (3.2), and only while the server has pictures
 * switched on (lib/campaigns/parts.ts): a rule about something a reader
 * cannot do would only puzzle them.
 */
const RULES = ["prayNew.rule", "campaigns.rules.2", "campaigns.rules.3", "campaigns.rules.4", "campaigns.rules.5"] as const;
const PICTURES_RULE = "campaigns.rules.pictures";
const PICTURES_RULE_AFTER = 3;


/**
 * The rules of praying together (1.9): the short page a reader agrees to
 * before they ask for prayers (components/community/pray/AskPage.tsx).
 *
 * THE WORDING IS A DRAFT, shown to testers only. It is the owner's to sign,
 * with the Terms' new section, once a lawyer has read both (item 113 on his
 * page; docs/1.9-build/notes/campaigns-fable.md, 3.2 and 8.3). Campaigns do
 * not open to every reader before that.
 */
export function CampaignRules() {
  const { t } = useTranslate();
  return (
    <section data-campaign-rules="" className="bg-page px-5 pb-12 pt-5 md:px-8 md:py-10">
      <div className="mx-auto w-full max-w-[640px]">
        <h1 id={RULES_TITLE} className="mb-6 text-title text-ink">
          {t("campaigns.rules.title")}
        </h1>
        <RulesText />
      </div>
    </section>
  );
}

/** The rules themselves, with the lines under them: on their page, and over the page where they are agreed to (components/community/pray/AskPage.tsx). */
export function RulesText() {
  const { t } = useTranslate();
  const pictures = useCampaignPart("pictures");
  const rules: string[] = pictures ? [...RULES.slice(0, PICTURES_RULE_AFTER), PICTURES_RULE, ...RULES.slice(PICTURES_RULE_AFTER)] : [...RULES];
  return (
    <>
      <ol className="grid gap-4">
        {rules.map((key, i) => (
          <li key={key} className="ui-text flex gap-3">
            <span aria-hidden className="w-5 flex-none font-semibold tabular-nums text-quiet">
              {i + 1}
            </span>
            <p className="min-w-0 flex-1">{t(key)}</p>
          </li>
        ))}
      </ol>
      {/* Always there, for a reader in danger or one who fears for someone (./SafetyLine.tsx). */}
      <SafetyLine className="mt-8" />
      <p className="ui-caption mt-3">{t("prayNew.discern")}</p>
      <p className="ui-caption mt-3 select-text">{t("prayNew.write", { email: SUPPORT_EMAIL })}</p>
    </>
  );
}
