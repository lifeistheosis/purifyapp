"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { CampaignChangeSheet } from "@/components/campaigns/CampaignChangeSheet";
import { CampaignJoinSheet } from "@/components/campaigns/CampaignJoinSheet";
import { CampaignReportSheet } from "@/components/campaigns/CampaignReportSheet";
import { SafetyLine } from "@/components/campaigns/SafetyLine";
import { Facts } from "@/components/community/feed/Facts";
import { usePrayerLetters } from "@/components/community/pray/letters";
import { PRAY_HOME, PrayerFace } from "@/components/community/pray/PrayerFace";
import { PrayerEnd, PrayerMenu } from "@/components/community/pray/PrayerMenu";
import { SharePrayer } from "@/components/community/pray/SharePrayer";
import { usePrayer } from "@/components/community/pray/usePrayer";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Check } from "@/components/ui/icons/Check";
import { More } from "@/components/ui/icons/More";
import { Plus } from "@/components/ui/icons/Plus";
import { NoSignalLine } from "@/components/ui/NoSignalLine";
import { Skeleton } from "@/components/ui/Skeleton";
import { UndoBar } from "@/components/ui/UndoBar";
import { carriedOne, withBanner, type CarryPick } from "@/lib/campaigns/carried";
import { closeCampaign, keepCampaign, takeDownCampaign } from "@/lib/campaigns/client";
import { dropCampaign } from "@/lib/campaigns/answers";
import { isDay, isRunning, mayRunAgain, type Closing, type PublicCampaign } from "@/lib/campaigns/model";
import { needIcon, needWhole } from "@/lib/campaigns/need";
import { CAMPAIGN_MENU_EVENT } from "@/lib/campaigns/pageMenu";
import { calledFor, needSaid, prayedSaid, untilSaid } from "@/lib/campaigns/personWords";
import { campaignUpkeep } from "@/lib/campaigns/useCampaignUpkeep";
import { updateCarried, useCarried } from "@/lib/campaigns/useCarried";
import { placeText, setIn, standingLabel } from "@/lib/campaigns/words";
import { blockCommunityAuthor } from "@/lib/community/client";
import { goBack } from "@/lib/nav/goBack";
import { departedIn, departedPrayer, livingLine } from "@/lib/prayers/commemoration";
import { usePrayerEnglish } from "@/lib/prayers/usePrayerEnglish";
import { todayKey } from "@/lib/rhythm/dayKey";
import { useUndo } from "@/lib/ui/useUndo";

import "./pray.css";

/**
 * One person who is asked for (2.1, note 46; his Yes of 2026-12-26: "it has to be clean and minimal"). Their icon whole, "For
 * Maria", the words of whoever asked, one quiet line, the Church's prayer with the name in it, and Amen. Everything else waits
 * behind the three dots (./PrayerMenu.tsx), and Add to my prayers comes once the prayer is said.
 *
 * Gone from here: updates and comments, the picture under the page's name, the doors, and the lines at the foot, which stand
 * on the page of rules.
 *
 * The two bars are the page file's own (app/(app)/campaigns/detail/page.tsx), since only a page mounts one
 * (lib/nav/__tests__/backBar.test.ts): `bar` has the three dots, and `plainBar` stands while there is nobody to do anything for.
 */
export function PrayerPage({ bar, plainBar }: { bar: ReactNode; plainBar: ReactNode }) {
  const id = useSearchParams().get("id") ?? "";
  const view = usePrayer(id);
  return (
    <>
      {view.campaign ? bar : plainBar}
      <section data-pray-page="" className="prayer-page bg-page">
        {view.campaign ? <Opened key={view.campaign.id} campaign={view.campaign} put={view.put} reread={view.reread} /> : <Nobody none={view.none ?? "asking"} again={view.again} />}
      </section>
    </>
  );
}

/** Still asked for, gone, or not read. */
function Nobody({ none, again }: { none: "asking" | "gone" | "failed"; again: () => void }) {
  const { t } = useTranslate();
  const [tries, setTries] = useState(0);
  if (none === "asking") {
    return (
      <div aria-busy aria-label={t("common.loading")} className="pray-face">
        <div className="prayer-stage pray-face-waits">
          <Skeleton rounded="rounded-[14px]" weight="strong" className="h-full w-full" />
        </div>
        <Skeleton rounded="rounded-full" weight="strong" className="mt-6 h-6 w-44" />
        <Skeleton rounded="rounded-full" className="mt-4 h-3.5 w-56" />
      </div>
    );
  }
  return (
    <div data-pray-none={none} className="pray-face pray-face-none">
      <h1 role={none === "failed" ? "alert" : undefined} className="ui-heading">
        {t(none === "gone" ? "prayNew.gone" : "prayNew.failed")}
      </h1>
      {none === "gone" ? (
        <Link href={PRAY_HOME} className="ui-quiet mt-5">
          {t("community.prayTogether")}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => {
            setTries((n) => n + 1);
            again();
          }}
          className="ui-quiet mt-5"
        >
          {t("community.tryAgain")}
        </button>
      )}
      {none === "failed" && typeof navigator !== "undefined" && !navigator.onLine ? <NoSignalLine tries={tries} className="mt-3" /> : null}
    </div>
  );
}

function Opened({ campaign, put, reread }: { campaign: PublicCampaign; put: (next: PublicCampaign) => void; reread: () => void }) {
  const { t, tn, locale } = useTranslate();
  const router = useRouter();
  const [english] = usePrayerEnglish();
  const carried = useCarried();
  const today = todayKey();
  const { entry, offer, undo } = useUndo();
  const say = (label: string) => offer({ label, restore: () => {}, only: true });
  const [sheet, setSheet] = useState<"join" | "menu" | "report" | "end" | "change" | null>(null);
  const [confirm, setConfirm] = useState<"takeDown" | "block" | null>(null);
  const [busy, setBusy] = useState(false);
  // The change sheet heard that a moderator has read it meanwhile: asked for once more as that sheet is put away.
  const late = useRef(false);

  const departed = campaign.for_whom === "departed";
  const letters = usePrayerLetters(departed);
  const name = campaign.subject_name ?? campaign.title;
  const called = calledFor(campaign.subject_name, campaign.title, t);
  const running = isRunning(campaign);
  const held = campaign.status === "held";
  const over = !held && !running;
  const need = { forWhom: campaign.for_whom, kind: campaign.intention, banner: campaign.banner ?? null };
  const icon = needWhole(needIcon(need));
  const prayed = prayedSaid(campaign, tn, t);
  const own = carriedOne(carried, campaign.id, today);
  const pick: CarryPick | null =
    running && isDay(campaign.ends_on)
      ? {
          id: campaign.id,
          name,
          title: campaign.title,
          forWhom: campaign.for_whom,
          kind: campaign.intention,
          prayer: campaign.prayer_rule && campaign.prayer_id ? { rule: campaign.prayer_rule, id: campaign.prayer_id } : null,
          lastDay: campaign.ends_on,
          banner: campaign.banner ?? null,
        }
      : null;

  // The icon and the need, as they stand on this page, reach the name this reader carries.
  const { id, intention, banner = null } = campaign;
  const stale = own !== null && ((own.banner ?? null) !== banner || own.kind !== intention);
  useEffect(() => {
    if (stale) updateCarried((list) => withBanner(list, id, banner, intention));
  }, [stale, id, banner, intention]);

  // The three dots are the bar's, and ask (lib/campaigns/pageMenu.ts).
  useEffect(() => {
    const open = () => setSheet("menu");
    window.addEventListener(CAMPAIGN_MENU_EVENT, open);
    return () => window.removeEventListener(CAMPAIGN_MENU_EVENT, open);
  }, []);

  async function doing<R extends { ok: boolean }>(work: Promise<R>, failed: string): Promise<boolean> {
    setBusy(true);
    const { ok } = await work;
    setBusy(false);
    if (!ok) {
      setSheet(null);
      setConfirm(null);
      say(t(failed));
    }
    return ok;
  }

  const facts = over
    ? [t(standingLabel(campaign.status) ?? "campaigns.ended"), placeText(campaign, locale)]
    : [held ? t("campaigns.waiting") : needSaid(campaign.for_whom, campaign.intention, t), untilSaid(campaign.ends_on, t, locale), placeText(campaign, locale)];

  return (
    <>
      <PrayerFace
        icon={icon}
        carry={campaign.id}
        name={called}
        long={departed}
        under={
          <>
            {campaign.details ? (
              <p dir="auto" className="ui-text">
                {campaign.details}
              </p>
            ) : null}
            <p data-pray-facts="" className="ui-line">
              <Facts of={facts} />
            </p>
            {prayed ? <p className="ui-line">{prayed}</p> : null}
            {campaign.circle ? <p className="ui-line">{setIn(t("campaigns.onlyCircle"), { circle: campaign.circle.name })}</p> : null}
            {held ? <p className="ui-line">{campaign.circle ? setIn(t("campaigns.waitingBodyCircle"), { circle: campaign.circle.name }) : t("campaigns.waitingBody")}</p> : null}
            {over ? <p className="ui-line">{t("prayNew.over")}</p> : null}
          </>
        }
        // Words that may mean somebody is in danger: said to their writer alone, at once (lib/campaigns/safety.ts), and as long
        // as they are here.
        stays={held && campaign.safety ? <SafetyLine first className="mt-5 w-full text-start" /> : null}
        prayer={
          departed ? (
            <>
              <div lang="en" dir="ltr" {...letters}>
                {departedPrayer([name], english).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <p className="ui-caption">
                {t("prayers.reader.sourceLabel")} {departedIn(english).source}
              </p>
            </>
          ) : (
            <div {...letters}>
              <p>{livingLine(t("prayers.commemorate.living"), locale, english)}</p>
              <p dir="auto" className="font-semibold">
                {name}
              </p>
            </div>
          )
        }
        instead={
          over && mayRunAgain(campaign) ? (
            <Link href={`/campaigns/new?from=${encodeURIComponent(campaign.id)}`} data-pray-again="" className="ui-full tap-press pray-face-go">
              {t("prayNew.again")}
            </Link>
          ) : undefined
        }
        quiet={
          <>
            {/* Its link opens for nobody else while it waits, and only for its members when a circle keeps it. */}
            {held || campaign.circle ? null : <SharePrayer icon={icon} line={t("prayNew.shareText")} url={`/campaigns/detail?id=${encodeURIComponent(campaign.id)}`} onSay={say} />}
            {/* On a computer no bar stands over the page to hold the three dots. */}
            <button type="button" aria-haspopup="dialog" aria-label={t("bible.moreActions")} onClick={() => setSheet("menu")} data-pray-menu="" className="prayer-action tap-press pray-face-more">
              <More size={20} />
            </button>
          </>
        }
        after={
          pick ? (
            <button type="button" aria-haspopup="dialog" onClick={() => setSheet("join")} data-pray-add="" className="prayer-action tap-press">
              {own ? <Check size={18} /> : <Plus size={18} />}
              {t(own ? "community.wallInMyPrayers" : "community.wallAdd")}
            </button>
          ) : null
        }
      />

      <PrayerMenu
        open={sheet === "menu"}
        campaign={campaign}
        called={called}
        carried={own !== null}
        busy={busy}
        onClose={() => setSheet(null)}
        onAdd={pick ? () => setSheet("join") : undefined}
        onReport={() => setSheet("report")}
        onBlock={() => {
          setSheet(null);
          setConfirm("block");
        }}
        onChange={() => setSheet("change")}
        onKeep={async (keep) => {
          if (!busy && (await doing(keepCampaign(campaign.id, keep), "profile.followFailed"))) put({ ...campaign, keep_after_end: keep });
        }}
        onEnd={() => setSheet("end")}
        onTakeDown={() => {
          setSheet(null);
          setConfirm("takeDown");
        }}
      />
      <CampaignJoinSheet
        open={sheet === "join"}
        pick={pick}
        onClose={() => setSheet(null)}
        onDone={(said) => {
          setSheet(null);
          say(said);
        }}
      />
      <CampaignReportSheet
        open={sheet === "report"}
        campaignId={campaign.id}
        onClose={() => setSheet(null)}
        onDone={(said) => {
          setSheet(null);
          say(said);
        }}
      />
      {campaign.mine ? (
        <>
          <CampaignChangeSheet
            open={sheet === "change"}
            campaign={campaign}
            onClose={() => {
              setSheet(null);
              if (late.current) reread();
              late.current = false;
            }}
            onDone={(said) => {
              setSheet(null);
              say(said);
              reread();
            }}
            onLate={() => {
              late.current = true;
            }}
          />
          <PrayerEnd
            open={sheet === "end"}
            departed={departed}
            busy={busy}
            onClose={() => setSheet(null)}
            onEnd={async (closing: Closing) => {
              if (busy || !(await doing(closeCampaign(campaign.id, closing), "campaigns.endFailed"))) return;
              setSheet(null);
              put({ ...campaign, status: closing });
              void campaignUpkeep(true);
            }}
          />
        </>
      ) : null}
      <ConfirmDialog
        open={confirm === "takeDown"}
        title={t("prayNew.takeDown")}
        description={t("prayNew.takeDownNote")}
        confirmLabel={t("campaigns.takeDownYes")}
        cancelLabel={t("campaigns.takeDownKeep")}
        destructive
        pending={busy}
        onConfirm={async () => {
          if (busy || !(await doing(takeDownCampaign(campaign.id), "campaigns.takeDownFailed"))) return;
          dropCampaign(campaign.id);
          void campaignUpkeep(true);
          goBack(router, PRAY_HOME);
        }}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === "block"}
        title={setIn(t("community.blockConfirmTitle"), { name: campaign.creator_name ?? "" })}
        description={t("community.blockConfirmBody")}
        confirmLabel={t("community.block")}
        cancelLabel={t("common.cancel")}
        destructive
        pending={busy}
        onConfirm={async () => {
          if (busy || !campaign.creator_handle || !(await doing(blockCommunityAuthor({ profileHandle: campaign.creator_handle }), "community.blockFailed"))) return;
          dropCampaign(campaign.id);
          goBack(router, PRAY_HOME);
        }}
        onCancel={() => setConfirm(null)}
      />
      <UndoBar entry={entry} onUndo={undo} />
    </>
  );
}
