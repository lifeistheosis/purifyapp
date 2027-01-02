"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NamesYouCarry } from "@/components/prayers/NamesYouCarry";
import { RuleHead } from "@/components/prayers/mine/RuleHead";
import { PrayerDoorLink } from "@/components/prayers/screen/PrayerDoorLink";
import { useKeptToday } from "@/components/today/PrayNowCard";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { UndoBar } from "@/components/ui/UndoBar";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Plus } from "@/components/ui/icons/Plus";
import { NAMES_HREF } from "@/lib/prayers/book";
import { libraryRule, libraryRules } from "@/lib/prayers/library";
import { modernFileFor } from "@/lib/prayers/modern";
import {
  MY_RULE_IDS,
  MY_RULE_PARTS,
  addItem,
  addItems,
  insertAt,
  itemKey,
  moveItem,
  openingPart,
  partMinutes,
  prayerMinutes,
  removeAt,
  withMinutes,
  type MyRule,
  type MyRuleItem,
  type MyRulePart,
} from "@/lib/prayers/myRule";
import { bookPlate } from "@/lib/prayers/plates";
import { ruleIdForHour } from "@/lib/prayers/ruleForHour";
import { prayerCarry } from "@/lib/prayers/serviceArt";
import { sourceOnce } from "@/lib/prayers/sourceOnce";
import { useIntentions } from "@/lib/prayers/storage";
import { useModernOverlays } from "@/lib/prayers/useModernRule";
import { readMyRule, useMyRule, writeMyRule } from "@/lib/prayers/useMyRule";
import { movePage } from "@/lib/ui/inPageMove";
import { useUndo } from "@/lib/ui/useUndo";

import { ItemSheet } from "./ItemSheet";
import { LibrarySheet } from "./LibrarySheet";
import { ReorderList, type ReorderRow } from "./ReorderList";

import "./my-rule.css";

/** The half an address names (#evening), as the page's switch keeps it; null for none. */
function partInAddress(hash: string): MyRulePart | null {
  const name = hash.replace(/^#/, "").trim().toLowerCase();
  return (MY_RULE_PARTS as readonly string[]).includes(name) ? (name as MyRulePart) : null;
}

/** Names in a row, as the reader's language lists them ("Maria, Daniel, Elena"). */
function listed(names: string[], locale: string): string {
  try {
    return new Intl.ListFormat(locale, { style: "short", type: "unit" }).format(names);
  } catch {
    return names.join(", ");
  }
}

/**
 * Your rule (1.7, the owner's note 17): a morning and an evening rule of the reader's own, its prayers chosen from the prayer
 * book, set in their order and prayed as one (/prayers/personal/<half>). Drawn anew for 2.1 (N25; his word for the whole
 * Prayers section: "i want a full redesign"). In order:
 *
 *   the head      Morning or Evening, the half's own icon whole, the page's name, one line, one button (./RuleHead.tsx)
 *   the prayers   one group of rows: each by its number and its name, a handle to move it by, a tap for more
 *                 (./ReorderList.tsx), and Add prayers the last row of it
 *   the names     one row, to the page of those the reader prays for (/prayers/names), which stood under the rule until 2.1
 *
 * An empty half has the same head: its button starts it from the prayer book's own Morning or Evening prayers, and its group
 * holds the one row that adds them one by one.
 *
 * The half shown is the one the address names, else the hour's, else the one that has prayers (lib/prayers/myRule.ts,
 * openingPart). The rule is kept on this device, and the page says so.
 */
export function MyRuleBuilder() {
  const { t, tn, locale } = useTranslate();
  const router = useRouter();
  const rule = useMyRule();
  const keptToday = useKeptToday();
  const living = useIntentions("living");
  const departed = useIntentions("departed");
  const library = useMemo(() => libraryRules(locale), [locale]);
  const lookup = useMemo(() => (id: string) => libraryRule(id, locale), [locale]);
  // The half shown: null until the device has said which. The address, the hour and the rule are all the device's.
  const [part, setPart] = useState<MyRulePart | null>(null);
  /** The reader has turned the switch: from then on a half crosses to the other. The page itself arrives whole. */
  const [turned, setTurned] = useState(false);
  // The sheets stay mounted with the half they were opened for, so each can follow the finger away when it closes.
  const [adding, setAdding] = useState<MyRulePart>("morning");
  const [addOpen, setAddOpen] = useState(false);
  const [opened, setOpened] = useState<{ part: MyRulePart; index: number }>({ part: "morning", index: 0 });
  const [itemOpen, setItemOpen] = useState(false);
  const { entry, offer, undo } = useUndo();

  /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration gate: the address, the clock and the kept rule are
     the device's, and a server render of them bakes the build's into the Android export. A layout effect, so a page reached
     inside the app is first painted on the right half; only a page loaded whole paints before it, with neither half lit. */
  useLayoutEffect(() => {
    // The names had their place on this page until 2.1, and links to it were kept.
    if (window.location.hash === "#names") router.replace(NAMES_HREF);
    setPart(openingPart(readMyRule(), ruleIdForHour(new Date().getHours()), partInAddress(window.location.hash)));
  }, [router]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Each half's length, kept with the rule for Today, which does not carry the prayer book. A rule kept before the count was
  // made seconds first (note 73) said 12 min for the book's 8: it is counted again here, where the words are, and kept only
  // when it changed.
  const minutes = useMemo(
    () => ({ morning: partMinutes(rule.morning, lookup), evening: partMinutes(rule.evening, lookup) }),
    [rule, lookup],
  );
  useEffect(() => {
    if (rule.minutes.morning !== minutes.morning || rule.minutes.evening !== minutes.evening) {
      writeMyRule(withMinutes(rule, minutes));
    }
  }, [rule, minutes]);

  function save(next: MyRule) {
    writeMyRule(
      withMinutes(next, {
        morning: partMinutes(next.morning, lookup),
        evening: partMinutes(next.evening, lookup),
      }),
    );
  }

  /** Show a half; kept in the address, so coming back from praying it opens it again. */
  function select(next: MyRulePart) {
    setTurned(true);
    setPart(next);
    // replaceState, never push: back leaves the page, it does not walk the halves.
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${next}`);
  }

  const titleOf = (item: MyRuleItem): string => {
    if (item.kind === "names") return t("prayers.mine.names");
    return lookup(item.rule)?.prayers.find((p) => p.id === item.prayer)?.title ?? t("prayers.mine.missing");
  };
  const ruleNameOf = (id: string): string => {
    const key = `prayers.rule.${id}.title`;
    const v = t(key);
    return v === key ? (lookup(id)?.title ?? id) : v;
  };
  // The names the step will read: the living, then the reposed.
  const groups = [living, departed].map((list) => list.map((n) => n.name.trim()).filter(Boolean)).filter((g) => g.length > 0);
  const namesLine = groups.length ? groups.map((g) => listed(g, locale)).join(locale === "ar" || locale === "ur" ? "؛ " : "; ") : t("prayers.mine.namesSub");
  const rowsOf = (p: MyRulePart): ReorderRow[] => {
    // Where a prayer comes from, said on the first of its run alone (the fifty, 26).
    const says = sourceOnce(rule[p].map((item) => (item.kind === "prayer" ? item.rule : null)));
    return rule[p].map((item, i) => {
      if (item.kind === "names") return { key: itemKey(item), title: t("prayers.mine.names"), meta: namesLine };
      const from = library.find((r) => r.id === item.rule);
      const prayer = from?.rule.prayers.find((x) => x.id === item.prayer);
      return {
        key: itemKey(item),
        title: prayer?.title ?? t("prayers.mine.missing"),
        meta: [says[i] ? t("prayers.mine.fromRule", { rule: ruleNameOf(item.rule) }) : null, from && prayer ? t("today.minRead", { count: prayerMinutes(prayer, from.rule) }) : null]
          .filter(Boolean)
          .join(" · "),
        lang: from?.lang,
      };
    });
  };

  function remove(p: MyRulePart, index: number) {
    const item = rule[p][index];
    if (!item) return;
    save(removeAt(rule, p, index));
    setItemOpen(false);
    offer({ label: t("saved.removed"), restore: () => save(insertAt(readMyRule(), p, index, item)) });
  }

  function toggle(p: MyRulePart, item: MyRuleItem) {
    const at = rule[p].findIndex((x) => itemKey(x) === itemKey(item));
    save(at >= 0 ? removeAt(rule, p, at) : addItem(rule, p, item));
  }

  /** The prayer book's own Morning or Evening prayers, whole, in their order. */
  const seedOf = (p: MyRulePart): MyRuleItem[] =>
    (lookup(p)?.prayers ?? []).map((x) => ({ kind: "prayer", rule: p, prayer: x.id }) satisfies MyRuleItem);

  function start(p: MyRulePart) {
    // The group is let down to its prayers as a change inside the page (lib/ui/inPageMove.ts), where they came at once.
    movePage(() => save(addItems(rule, p, seedOf(p))), { grows: [document.getElementById(`mine-panel-${p}`)] });
  }

  function openAdd(p: MyRulePart) {
    setAdding(p);
    setAddOpen(true);
  }

  /** A half's one line and its one button. */
  const says = (p: MyRulePart) => {
    const has = rule[p].length > 0;
    // The day's marks are the device's too: none before the device has said which half it is.
    const kept = has && part !== null && keptToday(MY_RULE_IDS[p]);
    return (
      <>
        <p data-rule-line="" className="prayer-line">
          {has ? `${t("today.minRead", { count: minutes[p] })} · ${tn("prayers.reader.prayerCount", rule[p].length)}` : t("prayersNew.ruleLine")}
          {kept ? (
            <>
              {" · "}
              <span data-rule-kept="" className="prayer-kept">
                <Check size={15} />
                {t("shop.prayedToday")}
              </span>
            </>
          ) : null}
        </p>
        {has ? (
          <PrayerDoorLink href={`/prayers/personal/${p}`} data-mine-pray="" data-kept={kept || undefined} className="ui-full tap-press prayer-begin">
            {t(kept ? "prayers.prayAgain" : "prayers.mine.pray")}
          </PrayerDoorLink>
        ) : (
          <button type="button" data-mine-start="" onClick={() => start(p)} className="ui-full tap-press prayer-begin">
            {t(p === "morning" ? "prayers.mine.startFromMorning" : "prayers.mine.startFromEvening")}
          </button>
        )}
      </>
    );
  };

  const panel = (p: MyRulePart) => {
    const has = rule[p].length > 0;
    return (
      <>
        <div className="ui-group">
          {has ? (
            <ReorderList
              rows={rowsOf(p)}
              onMove={(from, to) => save(moveItem(rule, p, from, to))}
              onOpen={(index) => {
                setOpened({ part: p, index });
                setItemOpen(true);
              }}
            />
          ) : null}
          <button type="button" data-mine-add="" onClick={() => openAdd(p)} aria-haspopup="dialog" className="ui-row">
            <span aria-hidden className="rule-number">
              <Plus size={18} />
            </span>
            <span className="ui-words">
              {t(has ? "prayers.mine.add" : "prayers.mine.addOneByOne")}
              {has ? null : <small>{t("prayers.mine.addOneByOneWhat")}</small>}
            </span>
          </button>
        </div>
        {has ? <p className="ui-caption rule-hint">{t("prayers.mine.reorderHint")}</p> : null}
      </>
    );
  };

  const openedItem = rule[opened.part][opened.index];
  const openedRule = openedItem && openedItem.kind === "prayer" ? library.find((r) => r.id === openedItem.rule) : undefined;
  // Its words in the English the reader picked in Settings, Prayers, as the rule is prayed (2.1, MyRuleReader.tsx).
  const openedFile = openedRule?.lang === "en" ? modernFileFor(openedRule.id) : undefined;
  const overlays = useModernOverlays([openedFile]);
  const openedModern = openedFile && openedItem?.kind === "prayer" ? overlays[openedFile]?.prayers[openedItem.prayer] : undefined;
  const openedBook = openedItem?.kind === "prayer" ? openedRule?.rule.prayers.find((p) => p.id === openedItem.prayer) : undefined;
  const openedPrayer = openedBook && { ...openedBook, ...openedModern };

  return (
    <section className="prayer-page prayer-page-long rule-page bg-page" aria-labelledby="mine-title">
      <div className="prayer-two" data-turned={turned ? "" : undefined}>
        <RuleHead part={part} onTurn={select} says={says} />

        <div className="prayer-two-rest">
          <div>
            {MY_RULE_PARTS.map((p) => {
              // Until the device has said which half, neither list is seen: the morning's holds its room, so nothing moves
              // when the right one is known.
              const holding = part === null;
              return (
                <div
                  key={p}
                  id={`mine-panel-${p}`}
                  role="tabpanel"
                  aria-labelledby={`mine-tab-${p}`}
                  aria-hidden={holding || undefined}
                  hidden={holding ? p !== "morning" : p !== part}
                  className={holding ? "invisible" : "rule-panel"}
                >
                  {panel(p)}
                </div>
              );
            })}
          </div>

          <Link href={NAMES_HREF} data-rule-names="" className="ui-card ui-row press-card">
            <ArrivingImage src={bookPlate("names")} loading="lazy" decoding="async" width={144} height={144} data-carry={prayerCarry("names")} className="ui-plate" />
            <span className="ui-words">
              {t("prayers.mine.namesHeading")}
              <small>
                <NamesYouCarry none={t("prayers.mine.namesSub")} />
              </small>
            </span>
            <ChevronRight size={16} className="rtl:-scale-x-100" />
          </Link>
          <p className="ui-caption px-4">{t("prayers.mine.deviceNote")}</p>
        </div>
      </div>

      <UndoBar entry={entry} onUndo={undo} />

      <LibrarySheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        library={library}
        chosen={new Set(rule[adding].map(itemKey))}
        onToggle={(item) => toggle(adding, item)}
        onAddAll={(items) => save(addItems(rule, adding, items))}
      />

      {openedItem ? (
        <ItemSheet
          open={itemOpen}
          onClose={() => setItemOpen(false)}
          title={openedModern?.title ?? titleOf(openedItem)}
          from={openedItem.kind === "prayer" ? t("prayers.mine.fromRule", { rule: ruleNameOf(openedItem.rule) }) : t("prayers.mine.namesSub")}
          words={openedPrayer ? (openedPrayer.text ?? openedPrayer.variants?.[0]?.text ?? openedPrayer.instruction) : undefined}
          lang={openedRule?.lang}
          canUp={opened.index > 0}
          canDown={opened.index < rule[opened.part].length - 1}
          onUp={() => {
            save(moveItem(rule, opened.part, opened.index, opened.index - 1));
            setOpened({ ...opened, index: opened.index - 1 });
          }}
          onDown={() => {
            save(moveItem(rule, opened.part, opened.index, opened.index + 1));
            setOpened({ ...opened, index: opened.index + 1 });
          }}
          onRemove={() => remove(opened.part, opened.index)}
        />
      ) : null}
    </section>
  );
}
