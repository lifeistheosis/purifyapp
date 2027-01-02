"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SearchField } from "@/components/search/SearchField";
import { Sheet } from "@/components/ui/Sheet";
import { Check } from "@/components/ui/icons/Check";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Plus } from "@/components/ui/icons/Plus";
import { cn } from "@/lib/cn";
import { savedPrayers } from "@/lib/prayers/bookmarks";
import type { LibraryGroup, LibraryRule } from "@/lib/prayers/library";
import { itemKey, prayerMinutes, type MyRuleItem } from "@/lib/prayers/myRule";
import { textDir } from "@/lib/i18n/textDir";
import { plain, standsIn } from "@/lib/search/words";

/** The prayer book's groups, by the names the prayer book itself uses. */
const GROUP_KEY: Record<LibraryGroup, string> = {
  daily: "prayers.category.daily",
  "daily-life": "prayers.category.dailyLife",
  "church-year": "saints.theChurchYear",
  devotional: "prayers.category.devotional",
  hours: "ui.theHours",
};

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
}

function subscribeSaved(cb: () => void): () => void {
  window.addEventListener("purify:bookmark", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("purify:bookmark", cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * The prayer book, to choose from (1.7, Your rule): the prayers the reader
 * has saved first, then those they pray for, then every rule of the prayer
 * book in its own order and the Hours, each opening to its prayers. A
 * prayer already in the rule wears a check; a tap on it takes it out again.
 * A search finds a prayer by its name or its rule's.
 */
export function LibrarySheet({
  open,
  onClose,
  library,
  chosen,
  onToggle,
  onAddAll,
}: {
  open: boolean;
  onClose: () => void;
  library: LibraryRule[];
  /** The part's items, by itemKey. */
  chosen: ReadonlySet<string>;
  onToggle: (item: MyRuleItem) => void;
  onAddAll: (items: MyRuleItem[]) => void;
}) {
  const { t, tn } = useTranslate();
  const [query, setQuery] = useState("");
  const [openRule, setOpenRule] = useState<string | null>(null);
  const savedRaw = useSyncExternalStore(
    subscribeSaved,
    () => JSON.stringify(savedPrayers()),
    () => "[]",
  );

  const ruleName = (r: LibraryRule) => {
    const key = `prayers.rule.${r.id}.title`;
    const v = t(key);
    return v === key ? r.rule.title : v;
  };

  const saved = useMemo(() => {
    const list = JSON.parse(savedRaw) as { ruleId: string; prayerId: string }[];
    return list.flatMap(({ ruleId, prayerId }) => {
      const r = library.find((x) => x.id === ruleId);
      const p = r?.rule.prayers.find((x) => x.id === prayerId);
      return r && p ? [{ r, p }] : [];
    });
  }, [savedRaw, library]);

  const q = normalize(query.trim());
  const found = q
    ? library.flatMap((r) =>
        // By its letters, or by its words: "st basil" finds "Prayer of St. Basil the Great".
        r.rule.prayers
          .filter((p) => [p.title, ruleName(r)].some((name) => normalize(name).includes(q) || standsIn(plain(query), plain(name))))
          .map((p) => ({ r, p })),
      )
    : [];

  const row = (r: LibraryRule, prayerId: string, title: string, minutes: number, withRule: boolean) => {
    const item: MyRuleItem = { kind: "prayer", rule: r.id, prayer: prayerId };
    const on = chosen.has(itemKey(item));
    return (
      <Choice
        key={`${r.id}/${prayerId}`}
        title={title}
        lang={r.lang}
        line={[withRule ? ruleName(r) : null, t("today.minRead", { count: minutes })].filter(Boolean).join(" · ")}
        on={on}
        onToggle={() => onToggle(item)}
      />
    );
  };

  const groups = (["daily", "daily-life", "church-year", "devotional", "hours"] as LibraryGroup[])
    .map((g) => ({ g, rules: library.filter((r) => r.group === g) }))
    .filter(({ rules }) => rules.length > 0);

  return (
    <Sheet open={open} onClose={onClose} title={t("prayers.mine.add")} desktop>
      {/* The prayer book to choose from filters itself in place, in the app's
          one field (1.8, r3-12). */}
      <SearchField value={query} onChange={setQuery} placeholder={t("prayers.searchPlaceholder")} className="mb-3" />

      {q ? (
        found.length ? (
          <ul className="ui-group">{found.map(({ r, p }) => row(r, p.id, p.title, prayerMinutes(p, r.rule), true))}</ul>
        ) : (
          <p className="ui-line py-6">{t("bible.noMatches")}</p>
        )
      ) : (
        <div className="grid gap-6">
          {saved.length ? (
            <section aria-labelledby="mine-lib-saved">
              <h3 id="mine-lib-saved" className="ui-caption">
                {t("prayers.mine.saved")}
              </h3>
              <ul className="ui-group">{saved.map(({ r, p }) => row(r, p.id, p.title, prayerMinutes(p, r.rule), true))}</ul>
            </section>
          ) : null}

          <ul className="ui-group">
            <Choice title={t("prayers.mine.names")} line={t("prayers.mine.namesSub")} on={chosen.has("names")} onToggle={() => onToggle({ kind: "names" })} />
          </ul>

          {groups.map(({ g, rules }) => (
            <section key={g} aria-labelledby={`mine-lib-${g}`}>
              <h3 id={`mine-lib-${g}`} className="ui-caption">
                {t(GROUP_KEY[g])}
              </h3>
              <ul className="ui-group">
                {rules.map((r) => {
                  const expanded = openRule === r.id;
                  const items: MyRuleItem[] = r.rule.prayers.map((p) => ({ kind: "prayer", rule: r.id, prayer: p.id }));
                  const all = items.every((i) => chosen.has(itemKey(i)));
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={`library-rule-${r.id}`}
                        onClick={() => setOpenRule(expanded ? null : r.id)}
                        className="ui-row"
                      >
                        <span className="ui-words">
                          {ruleName(r)}
                          <small>{[tn("prayers.reader.prayerCount", r.rule.prayers.length), t("today.minRead", { count: r.rule.estimatedMinutes })].join(" · ")}</small>
                        </span>
                        <ChevronDown size={16} className={cn("motion-safe:transition-transform", expanded && "rotate-180")} />
                      </button>
                      {expanded ? (
                        <div id={`library-rule-${r.id}`} className="px-5 pb-4">
                          <button type="button" disabled={all} onClick={() => onAddAll(items)} className="ui-quiet mb-2">
                            {all ? <Check size={15} /> : <Plus size={15} />}
                            {all ? t("prayers.mine.allAdded") : t("prayers.mine.addAll")}
                          </button>
                          <ul className="ui-group">{r.rule.prayers.map((p) => row(r, p.id, p.title, prayerMinutes(p, r.rule), false))}</ul>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Sheet>
  );
}

/** One prayer to take into the rule, or out of it: its name, its line, and a plus that turns to a check. */
function Choice({ title, line, lang, on, onToggle }: { title: string; line: string; lang?: string; on: boolean; onToggle: () => void }) {
  const { t } = useTranslate();
  return (
    <li>
      <button type="button" aria-pressed={on} aria-label={t(on ? "prayers.mine.takeOut" : "prayers.mine.addPrayer", { title })} onClick={onToggle} className="ui-row">
        <span className="ui-words">
          <span>
            <bdi lang={lang} dir={textDir(lang)}>
              {title}
            </bdi>
          </span>
          <small>{line}</small>
        </span>
        <span aria-hidden className="rule-choice" data-on={on ? "" : undefined}>
          {on ? <Check size={16} /> : <Plus size={18} />}
        </span>
      </button>
    </li>
  );
}
