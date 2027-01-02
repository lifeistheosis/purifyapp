"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";

import { SafetyLine } from "@/components/campaigns/SafetyLine";
import { TickBox, TickLines } from "@/components/campaigns/TickLines";
import { Facts } from "@/components/community/feed/Facts";
import { AskSheets, type AskSheet } from "@/components/community/pray/AskSheets";
import { firstMissing, useAsk, type Part } from "@/components/community/pray/useAsk";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { LegalLink } from "@/components/legal/LegalLink";
import { ButtonRow } from "@/components/settings/LitPanel";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CAMPAIGN_PRAYERS, CONSENT_LINE, KIND_LABEL, NAME_MAX, WORDS_MAX, type ForWhom } from "@/lib/campaigns/model";
import { dayText, lengthText, placeText, prayerName, setIn } from "@/lib/campaigns/words";
import { movePage } from "@/lib/ui/inPageMove";
import { prefersReducedMotion } from "@/lib/ui/motion";

import "@/components/prayers/prayer-pages.css";
import "./pray.css";

/**
 * Asking for prayers (2.1, note 46): one calm page in the app's own frame. For whom, a first name, a few words; four rows that
 * already say what most would choose; the blessing, and the two ticks. It is called "For Maria" by itself, so nobody is asked
 * for a title. Ask for prayers is always there to be pressed: pressed too soon it goes to what is still needed and says so.
 *
 * What was typed is there again after the rules, the Terms, or a step back by mistake, while the app is open (./useAsk.ts).
 * Until 2.1 it stood under a painting with its words upon it, and the way to the rules lost everything that had been written.
 */
export function AskPage() {
  const { t, tn, locale } = useTranslate();
  const ask = useAsk();
  const { draft, change } = ask;
  const [sheet, setSheet] = useState<AskSheet | null>(null);
  const [needed, setNeeded] = useState<Part | null>(null);
  const page = useRef<HTMLDivElement>(null);
  // Said of what was missing at the press, for as long as it is missing.
  const wanting = needed && firstMissing(draft) === needed ? needed : null;

  function press() {
    const missing = firstMissing(draft);
    setNeeded(missing);
    if (!missing) return void ask.send();
    const part = page.current?.querySelector<HTMLElement>(`[data-ask-part="${missing}"]`);
    part?.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "instant" : "smooth" });
    part?.querySelector<HTMLElement>("input, button")?.focus({ preventScroll: true });
  }

  if (ask.writer === "out") {
    return (
      <div data-ask-signed-out="" className="pray-ask">
        <Head />
        <p className="ui-text">{t("prayNew.signIn")}</p>
        <Link href="/signin?next=/campaigns/new" className="ui-full tap-press pray-ask-go">
          {t("common.signIn")}
        </Link>
      </div>
    );
  }

  const prayer = CAMPAIGN_PRAYERS.find((p) => p.rule === draft.prayer?.rule && p.id === draft.prayer?.id);
  const living = draft.whom === "living";
  return (
    <div ref={page} data-campaign-new="" className="pray-ask">
      <Head>
        {ask.again ? (
          <p role="status" data-campaign-again="" className="ui-line mt-3">
            {t("prayNew.againNote")}
          </p>
        ) : null}
      </Head>

      <div className="pray-ask-part">
        <div role="group" aria-label={t("shop.forTheLivingOrThe")} className="ui-choice">
          {(["living", "departed"] as const satisfies ForWhom[]).map((whom) => (
            <button key={whom} type="button" aria-pressed={draft.whom === whom} onClick={() => movePage(() => change({ whom }))}>
              {t(whom === "living" ? "prayers.diptychs.livingHeading" : "prayers.diptychs.reposedHeading")}
            </button>
          ))}
        </div>

        <Field part="name" id="ask-name" label={t("prayers.diptychs.name")} hint={t("prayNew.nameHint")} wanting={wanting}>
          <input
            dir="auto"
            id="ask-name"
            value={draft.name}
            onChange={(e) => change({ name: e.target.value })}
            maxLength={NAME_MAX}
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder={t("campaigns.new.namePlaceholder")}
            aria-describedby="ask-name-hint"
            aria-invalid={wanting === "name" || undefined}
            className="ui-field"
          />
        </Field>

        <Field id="ask-words" label={`${t("campaigns.new.words")} (${t("common.optional")})`} hint={t("campaigns.new.counsel")}>
          <textarea
            dir="auto"
            id="ask-words"
            value={draft.words}
            onChange={(e) => change({ words: e.target.value })}
            rows={3}
            maxLength={WORDS_MAX}
            placeholder={t("shop.oneOrTwoLinesNo")}
            aria-describedby="ask-words-hint"
            className="ui-field field-sizing-content resize-none leading-[1.45]"
          />
        </Field>
      </div>

      <div data-ask-part="kind">
        <div className="ui-group">
          {living ? <ButtonRow label={t("campaigns.new.whatFor")} description={draft.kind ? t(KIND_LABEL[draft.kind]) : t("chant.ask.choose")} onClick={() => setSheet("kind")} opens data-ask-row="kind" /> : null}
          <ButtonRow
            label={t("campaigns.new.howLong")}
            description={t("campaigns.lengthTo", { length: lengthText(ask.days, t, tn), date: dayText(ask.lastDay, locale) })}
            onClick={() => setSheet("length")}
            opens
            data-ask-row="length"
          />
          {living ? <ButtonRow label={t("campaigns.thePrayer")} description={prayer ? prayerName(prayer, t) : t("campaigns.new.psalmNone")} onClick={() => setSheet("prayer")} opens data-ask-row="prayer" /> : null}
          {/* Only for a reader who is in a circle: nobody is offered a choice they do not have. */}
          {ask.circles.length > 0 ? <ButtonRow label={t("campaigns.new.audience")} description={ask.kept?.name ?? t("campaigns.audience.everyone")} onClick={() => setSheet("audience")} opens data-ask-row="audience" /> : null}
          <ButtonRow
            label={t("campaigns.new.place")}
            description={ask.place ? placeText({ place_country: ask.place.country, place_name: ask.place.town }, locale) : t("common.optional")}
            onClick={() => setSheet("place")}
            opens
            data-ask-row="place"
          />
        </div>
        {wanting === "kind" ? <Needed /> : null}
      </div>

      <div data-ask-part="blessing">
        {living ? (
          <>
            <p id="ask-blessing" className="ui-line pray-ask-label">
              {t("together.kind")}
            </p>
            <TickLines
              value={draft.consent}
              options={[
                { id: "blessing" as const, label: t("campaigns.new.forOther"), desc: t(CONSENT_LINE.blessing) },
                { id: "self" as const, label: t("campaigns.new.forMe"), desc: t(CONSENT_LINE.self) },
                { id: "guardian" as const, label: t("campaigns.new.forChild"), desc: t(CONSENT_LINE.guardian) },
              ]}
              onChange={(consent) => change({ consent })}
              labelledBy="ask-blessing"
            />
          </>
        ) : (
          <div className="ui-group">
            <TickBox on={draft.family} onChange={(family) => change({ family })}>
              {t(CONSENT_LINE.family)}
            </TickBox>
          </div>
        )}
        {wanting === "blessing" ? <Needed /> : null}
      </div>

      <div>
        <div data-ask-part="rules">
          <TickBox
            on={draft.rules}
            onChange={(rules) => change({ rules })}
            link={
              <button type="button" onClick={() => setSheet("rules")} data-ask-rules="" className="hit-44 font-semibold text-ink underline underline-offset-4">
                {t("campaigns.rules.read")}
              </button>
            }
          >
            {t("campaigns.new.rulesAgree")}
          </TickBox>
          {wanting === "rules" ? <Needed /> : null}
        </div>
        {/* The Terms are accepted on asking (his word, 2026-11-10): the sign-up form's own words, and the Terms in their sheet. */}
        <div data-ask-part="terms" data-campaign-terms="">
          <TickBox
            on={draft.terms}
            onChange={(terms) => change({ terms })}
            link={
              <LegalLink doc="terms" className="font-semibold text-ink underline underline-offset-4">
                {t("ui.termsOfServiceX")}
              </LegalLink>
            }
          >
            {t("ui.iAgreeToThe")}
          </TickBox>
          {wanting === "terms" ? <Needed /> : null}
        </div>
      </div>

      <div className="pray-ask-foot">
        {ask.error ? (
          <p role="alert" data-ask-error="" className="ui-line !text-red">
            {ask.error}
          </p>
        ) : null}
        <button type="button" onClick={press} disabled={ask.busy || ask.writer === null} aria-busy={ask.busy} data-ask-send="" className="ui-full tap-press pray-ask-go">
          {t("prayNew.ask")}
        </button>
        <p data-ask-audience={ask.kept ? "circle" : "everyone"} className="ui-caption">
          <Facts of={[ask.asker && setIn(t("prayNew.askedBy"), { name: ask.asker }), ask.kept ? setIn(t("campaigns.onlyCircle"), { circle: ask.kept.name }) : t("community.postingPublicly")]} />
        </p>
        <SafetyLine className="mt-5 text-start" />
      </div>

      <AskSheets ask={ask} open={sheet} onClose={() => setSheet(null)} />
      <ConfirmDialog
        open={ask.askFiltered}
        title={t("community.filteredTitle")}
        description={t("prayNew.filtered")}
        confirmLabel={t("campaigns.filteredSend")}
        cancelLabel={t("campaigns.filteredEdit")}
        pending={ask.busy}
        onConfirm={() => void ask.send(true)}
        onCancel={ask.editFiltered}
      />
    </div>
  );
}

function Head({ children }: { children?: ReactNode }) {
  const { t } = useTranslate();
  return (
    <header>
      <h1 id="ask-title" className="text-title text-ink">
        {t("prayNew.ask")}
      </h1>
      <p className="ui-line mt-1">{t("prayNew.askLine")}</p>
      {children}
    </header>
  );
}

function Needed() {
  const { t } = useTranslate();
  return (
    <p role="alert" data-ask-needed="" className="ui-line mt-2 !text-red">
      {t("prayNew.needed")}
    </p>
  );
}

function Field({ part, id, label, hint, wanting, children }: { part?: Part; id: string; label: string; hint: string; wanting?: Part | null; children: ReactNode }) {
  return (
    <div data-ask-part={part}>
      <label htmlFor={id} className="ui-line pray-ask-label">
        {label}
      </label>
      {children}
      {part && wanting === part ? <Needed /> : null}
      <p id={`${id}-hint`} className="ui-caption mt-2">
        {hint}
      </p>
    </div>
  );
}
