"use client";

import { useMemo } from "react";

import { RulesText } from "@/components/campaigns/CampaignRules";
import { TickLines } from "@/components/campaigns/TickLines";
import type { Ask, LengthChoice } from "@/components/community/pray/useAsk";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { SearchSelect } from "@/components/ui/SearchSelect";
import { Sheet } from "@/components/ui/Sheet";
import { CAMPAIGN_PRAYERS, KIND_LABEL, LENGTHS, LENGTH_LABEL, LIVING_KINDS, MAX_DAYS, PLACE_TOWN_MAX, lastDayOf, townFits } from "@/lib/campaigns/model";
import { dayText, placeCountries, prayerName } from "@/lib/campaigns/words";
import { deviceRegion } from "@/lib/onboarding/clergy";

export type AskSheet = "kind" | "length" | "prayer" | "audience" | "place" | "rules";

/** No place, in the list of countries. */
const NO_PLACE = "__none__";
/** A circle's kind, in the words Read together already has. */
const CIRCLE_KIND: Record<string, string> = { parish: "together.kind.parish", household: "together.kind.household", friends: "together.kind.friends" };

/** What a row of the page for asking opens: one choice each, kept as it is touched, and put away when it is the last word. */
export function AskSheets({ ask, open, onClose }: { ask: Ask; open: AskSheet | null; onClose: () => void }) {
  const { t, locale } = useTranslate();
  const { draft, change, kept, circles } = ask;
  const of = (which: AskSheet, title: string) => ({ open: open === which, onClose, title: t(title), desktop: true, openFull: true });
  return (
    <>
      <Sheet {...of("kind", "campaigns.new.whatFor")}>
        <Named id="ask-kind-label" words={t("campaigns.new.whatFor")} />
        <TickLines
          value={draft.kind}
          options={LIVING_KINDS.map((k) => ({ id: k, label: t(KIND_LABEL[k]) }))}
          onChange={(kind) => {
            ask.chooseKind(kind);
            onClose();
          }}
          labelledBy="ask-kind-label"
        />
      </Sheet>

      <Sheet {...of("length", "campaigns.new.howLong")}>
        <HowLong ask={ask} onDone={onClose} />
      </Sheet>

      <Sheet {...of("prayer", "campaigns.thePrayer")}>
        <p id="ask-prayer-label" className="ui-line mb-3">
          {t("prayNew.prayerNote")}
        </p>
        <TickLines
          value={draft.prayer ? `${draft.prayer.rule}/${draft.prayer.id}` : "none"}
          options={[{ id: "none", label: t("campaigns.new.psalmNone") }, ...CAMPAIGN_PRAYERS.map((p) => ({ id: `${p.rule}/${p.id}`, label: prayerName(p, t) }))]}
          onChange={(id) => {
            const found = CAMPAIGN_PRAYERS.find((p) => `${p.rule}/${p.id}` === id);
            change({ prayer: found ? { rule: found.rule, id: found.id } : null, byHand: true });
            onClose();
          }}
          labelledBy="ask-prayer-label"
        />
      </Sheet>

      <Sheet {...of("audience", "campaigns.new.audience")}>
        <p id="ask-audience-label" className="ui-line mb-3">
          {t("prayNew.circleNote")}
        </p>
        <TickLines
          value={kept?.id ?? "everyone"}
          options={[{ id: "everyone", label: t("campaigns.audience.everyone") }, ...circles.map((c) => ({ id: c.id, label: c.name, desc: CIRCLE_KIND[c.kind] ? t(CIRCLE_KIND[c.kind]) : undefined }))]}
          onChange={(id) => {
            change({ circle: id === "everyone" ? null : id });
            onClose();
          }}
          labelledBy="ask-audience-label"
        />
      </Sheet>

      <Sheet {...of("place", "campaigns.new.place")} keyboard foot={<DoneFoot onClick={onClose} />}>
        <Place ask={ask} locale={locale} />
      </Sheet>

      <Sheet {...of("rules", "campaigns.rules.title")}>
        <RulesText />
      </Sheet>
    </>
  );
}

const Named = ({ id, words }: { id: string; words: string }) => (
  <p id={id} className="sr-only">
    {words}
  </p>
);

function DoneFoot({ onClick }: { onClick: () => void }) {
  const { t } = useTranslate();
  return (
    <div className="px-5 pb-5 pt-3">
      <button type="button" onClick={onClick} className="ui-full w-full">
        {t("common.done")}
      </button>
    </div>
  );
}

/** A day, a week, thirty days, forty days, or a last day of their own, forty days out at the most: that one folds open under them. */
function HowLong({ ask: { draft, change, today }, onDone }: { ask: Ask; onDone: () => void }) {
  const { t, tn, locale } = useTranslate();
  const own = draft.length[draft.whom] === "own";
  const step = (to: number, label: typeof Plus, off: boolean) => {
    const Icon = label;
    return (
      <button type="button" aria-label={dayText(lastDayOf(today, to), locale)} onClick={() => change({ ownDays: to })} disabled={off} className="ui-icon tap-press bg-fill disabled:opacity-40">
        <Icon size={20} />
      </button>
    );
  };
  return (
    <>
      <Named id="ask-length-label" words={t("campaigns.new.howLong")} />
      <TickLines
        value={draft.length[draft.whom]}
        options={[...LENGTHS.map((d) => ({ id: d as LengthChoice, label: t(LENGTH_LABEL[d]), desc: dayText(lastDayOf(today, d), locale) })), { id: "own" as LengthChoice, label: t("campaigns.new.chooseLastDay") }]}
        onChange={(next) => {
          change({ length: { ...draft.length, [draft.whom]: next } });
          if (next !== "own") onDone();
        }}
        labelledBy="ask-length-label"
      />
      <div inert={!own} data-open={own || undefined} className="book-fold">
        <div>
          <div className="flex items-center gap-3 pt-4">
            {step(Math.max(1, draft.ownDays - 1), Minus, draft.ownDays <= 1)}
            <p role="status" className="min-w-0 flex-1 text-center">
              <span className="ui-text block font-semibold">{dayText(lastDayOf(today, draft.ownDays), locale)}</span>
              <span className="ui-line block">{tn("plans.days", draft.ownDays)}</span>
            </p>
            {step(Math.min(MAX_DAYS, draft.ownDays + 1), Plus, draft.ownDays >= MAX_DAYS)}
          </div>
          <button type="button" onClick={onDone} className="ui-full mt-5 w-full">
            {t("common.done")}
          </button>
        </div>
      </div>
    </>
  );
}

/** A country from the app's own list, and a town or region as typed. Never read from the device, and never an address. */
function Place({ ask: { draft, change, forChild }, locale }: { ask: Ask; locale: string }) {
  const { t } = useTranslate();
  // The one the device's language points to stands first: that is the list's order and nothing more.
  const countries = useMemo(() => placeCountries(locale, deviceRegion(typeof navigator === "undefined" ? [] : (navigator.languages ?? [navigator.language]))), [locale]);
  return (
    <div data-campaign-place="">
      <p className="ui-line pray-ask-label">{t("shop.country")}</p>
      <SearchSelect
        value={draft.country ?? NO_PLACE}
        onChange={(v) => change({ country: v === NO_PLACE ? null : v })}
        options={[{ value: NO_PLACE, label: t("profile.none") }, ...countries.map((c) => ({ value: c.code, label: c.name, terms: c.terms }))]}
        placeholder={t("profile.none")}
        ariaLabel={t("shop.country")}
        searchPlaceholder={t("onboard.clergy.countrySearch")}
        emptyLabel={t("bible.noMatches")}
      />
      {draft.country && !forChild ? (
        <>
          <label htmlFor="ask-town" className="ui-line pray-ask-label mt-4">
            {t("campaigns.new.placeTown")} ({t("common.optional")})
          </label>
          <input
            dir="auto"
            id="ask-town"
            value={draft.town}
            onChange={(e) => change({ town: e.target.value })}
            maxLength={PLACE_TOWN_MAX}
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="done"
            aria-invalid={townFits(draft.town) ? undefined : true}
            aria-describedby="ask-place-note"
            className="ui-field"
          />
          {townFits(draft.town) ? null : (
            <p role="alert" data-campaign-place-error="" className="ui-line mt-2 !text-red">
              {t("campaigns.err.place")}
            </p>
          )}
        </>
      ) : null}
      <p id="ask-place-note" className="ui-caption mt-3">
        {t(draft.country && forChild ? "prayNew.placeChild" : "prayNew.placeNote")}
      </p>
    </div>
  );
}
