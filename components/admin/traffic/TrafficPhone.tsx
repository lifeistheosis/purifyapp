"use client";

/**
 * Traffic on a phone (docs/plans/v2.1/traffic-phone/README.md). The rail's seven views are four, each thing stands
 * once, and nothing stands in a box:
 *
 *   Now          who is here, where they are, and each day: Overview's top, Map and Live
 *   Where from   how they found us, their countries, what they read on: Sources, and what stood under Map
 *   New readers  Onboarding, as it is
 *   In use       Screens, Engagement and In use, as they are, one at a time
 *
 * Every figure is read from the routes the computer's pages read. One that could not be read says so, never 0.
 */

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import { parseChartRange, parseChartSeries, SERIES_ORDER, setChartRange, setChartSeries, useChartRange, useChartSeriesKey, type ChartSeries } from "@/lib/admin/chartRangePreference";
import { downloadCsv, toCsv } from "@/lib/admin/csv";
import { adminJson } from "@/lib/admin/fetchJson";
import { larpOn } from "@/lib/admin/larp";
import { useLayout } from "@/lib/admin/layoutPreference";
import { byArrival, pageName, placeNear, stayWords } from "@/lib/admin/liveWords";
import { countsLine, sameRegion, type Place } from "@/lib/admin/map/tally";
import { SENSITIVE } from "@/lib/admin/streamer";
import { byWeek, DAILY_UP_TO, median, trafficAllUrl, trafficUrl } from "@/lib/admin/trafficChart";
import { PERIOD_WORD, PLACE_KIND, share } from "@/lib/admin/trafficFigures";
import { countedFrom, countriesLine, countriesOver, daysOver, namesHeld, namesUnder, usualWords, whoIsHere, type FromSpan } from "@/lib/admin/trafficPhone";
import { useLiveData } from "@/lib/admin/useLiveData";

import { LiveDot, Segmented, TrendLine } from "../daily/parts";
import { HeatMap, PHONE_WORLD, WHOLE_WORLD } from "../map/HeatMap";
import { Head } from "../money/Head";
import { bare, Bars, Choice, Empty, ink, ink2, ink3, line, OpenRow, Part, PlainList, Quiet } from "../parts";
import { LARP_FILE_NOTE } from "../primitives";
import { EngagementTab } from "../tabs/EngagementTab";
import { InUseTab } from "../tabs/InUseTab";
import { ScreensTab } from "../tabs/ScreensTab";
import { Flag, LANG_NAMES, livePoints, notUpdated, ReaderCard, useMapData, useStayClock, type Audience, type Point, type Session, type Sources, type Stats } from "../tabs/TrafficViews";
import { DayByDay } from "./DayByDay";

const n = (v: number) => v.toLocaleString("en-US");
const day = (iso: string | undefined) => (iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) : "");

/** From here the whole world fits at a good size, so the map keeps the Pacific too. */
const WIDE = "(min-width: 640px)";
const onWide = (f: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
const useWide = () => useSyncExternalStore(onWide, () => window.matchMedia(WIDE).matches, () => false);

// ── Now ───────────────────────────────────────────────────────────────────

export function TrafficNow() {
  const stats = useLiveData<Stats>("/api/admin/stats", 20_000);
  const days = useLiveData<{ points?: Point[] }>(trafficUrl(), 300_000);
  const [reader, setReader] = useState<string | null>(null);
  const now = useStayClock();
  const sessions = whoIsHere(stats.data);
  const open = sessions?.find((s) => s.id === reader) ?? null;
  const today = stats.data?.today;
  const yesterday = days.data?.points?.at(-2)?.visitors;
  const late = notUpdated(stats);
  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-6">
        <TopFigure name="On the site now" live value={stats.data?.liveCount} reading={stats.loading} under="in the last 90 seconds" />
        <TopFigure
          name="Visitors today"
          value={today?.visitors}
          reading={stats.loading}
          under={typeof today?.visitorsYesterdayByNow === "number" ? `${n(today.visitorsYesterdayByNow)} yesterday by now` : typeof yesterday === "number" ? `${n(yesterday)} yesterday` : "so far"}
        />
      </dl>
      {late && sessions ? (
        <p role="status" className="mt-3 font-sans text-[12.5px] leading-[17px]" style={ink2}>
          {late}
        </p>
      ) : null}
      <WhereTheyAre sessions={sessions} now={now} onReader={setReader} />
      <Part className="!mt-7">
        <WhoIsHere sessions={sessions} reading={stats.loading} now={now} onOpen={setReader} />
      </Part>
      <Part>
        <EachDay />
      </Part>
      <InAll />
      {open ? <ReaderCard s={open} now={now} onClose={() => setReader(null)} /> : null}
    </div>
  );
}

function TopFigure({ name, value, reading, under, live = false }: { name: string; value: number | null | undefined; reading: boolean; under: string; live?: boolean }) {
  const known = typeof value === "number";
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-2.5 font-sans text-[13px] leading-[18px]" style={ink3}>
        {name}
        {live && known ? <LiveDot /> : null}
      </dt>
      <dd className="mt-0.5 flex h-10 items-center font-sans tabular-nums" style={known ? ink : ink2}>
        <span className={known ? "text-[31px] font-[650] tracking-[-0.025em]" : "text-[15px]"}>{known ? n(value) : reading ? "Reading" : "Not read"}</span>
      </dd>
      <dd className="font-sans text-[12.5px] leading-[17px]" style={ink3}>
        {known ? under : reading ? "one moment" : "trying again"}
      </dd>
    </div>
  );
}

type Over = "1d" | "7d" | "30d";
const OVER = [["1d", "Today"], ["7d", "7 days"], ["30d", "30 days"]] as const;

/**
 * The map from one side of the screen to the other, and under it the days it is shaded by. The green point beside the
 * figure above is the key to the green points; the five shades are the key to the rest. A finger opens a country, on
 * its land or on a point in it, and the country's sheet names who is there now: on a phone the points of one country
 * stand closer than a finger, so a point could not be told from its neighbour.
 */
function WhereTheyAre({ sessions, now, onReader }: { sessions: Session[] | null; now: number; onReader: (id: string) => void }) {
  const [over, setOver] = useState<Over>("1d");
  const [zoom, setZoom] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const wide = useWide();
  const data = useMapData(over, zoom, sessions);
  const code = (s: Session) => (s.countryCode ?? "").toUpperCase();
  const pressed = (id: string) => {
    const s = sessions?.find((x) => x.id === id);
    const at = s && (zoom ? data.regions?.find((r) => sameRegion(r.key, s.region ?? ""))?.key : code(s));
    if (at) setChosen(at);
    else onReader(id);
  };
  const hereIn = (key: string) => {
    const list = byArrival(sessions ?? []).filter((s) => (zoom ? code(s) === zoom && sameRegion(key, s.region ?? "") : code(s) === key));
    return list.length ? (
      <div className="mt-3">
        <p className="mb-1 font-sans text-[11px]" style={ink3}>
          Here now
        </p>
        <ul>
          {list.slice(0, HERE).map((s) => (
            <li key={s.id} style={{ borderTop: line }}>
              <button
                type="button"
                onClick={() => {
                  setChosen(null);
                  onReader(s.id);
                }}
                className="adm-control flex min-h-11 w-full items-center justify-between gap-3 py-2 text-start font-sans"
                style={bare}
              >
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-medium leading-[18px]" style={ink}>
                    {s.city ?? placeNear(s)}
                  </span>
                  <span className="block text-[12px] leading-4" style={ink3}>
                    {pageName(s.path, s.title)}
                  </span>
                </span>
                <span className="shrink-0 text-[12.5px] tabular-nums" style={ink2}>
                  {stayWords(s.firstSeen, now)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {list.length > HERE ? (
          <p className="pt-2 font-sans text-[12px]" style={{ ...ink3, borderTop: line }}>
            and {n(list.length - HERE)} more under Who is here
          </p>
        ) : null}
      </div>
    ) : null;
  };
  return (
    <section aria-label="Where they are" className="mt-4">
      {/* A point's finger area may stand past the screen's edge: it is cut there, so the page never slides sideways. */}
      <div className={`-mx-4 overflow-x-clip md:-mx-7 ${zoom ? "px-4 md:px-7" : ""}`}>
        <HeatMap
          countries={data.countries}
          total={data.total}
          live={livePoints(sessions)}
          periodWord={PERIOD_WORD[over]}
          zoom={zoom}
          onZoom={(z) => {
            setChosen(null);
            setZoom(z);
          }}
          regions={data.regions}
          zoomTotal={data.zoomTotal}
          chosen={chosen}
          onChoose={setChosen}
          onLive={pressed}
          hereIn={hereIn}
          open={wide ? WHOLE_WORLD : PHONE_WORLD}
          legend={false}
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-x-3">
        <Segmented label="Shade the map by" options={OVER} value={over} onChange={setOver} tall />
        <p className="flex items-center gap-2 font-sans text-[12.5px]" style={ink3}>
          <span role="img" aria-label="The stronger its shade, the more visits a country has:" className="flex gap-[2px]">
            {[1, 2, 3, 4, 5].map((step) => (
              <i key={step} className="adm-map-swatch block h-[9px] w-[11px] rounded-[2px] !shadow-none" data-step={step} />
            ))}
          </span>
          more
        </p>
      </div>
      {data.failed || data.partial ? (
        <p role="status" className="mt-2.5 font-sans text-[12.5px] leading-[17px]" style={ink2}>
          {data.failed ? "The visits could not be read just now, so no country is shaded." : `Shaded by the first ${n(data.partial?.rows ?? 0)} visits only.`}
        </p>
      ) : null}
      {zoom && data.regions?.length ? <Regions key={zoom} places={data.regions} whole={data.zoomTotal} onChoose={setChosen} /> : null}
    </section>
  );
}

/** How many of a country's readers its sheet names. */
const HERE = 3;
const FIRST_PLACES = 6;

/** A country's regions under its map: a row opens the region's card. */
function Regions({ places, whole, onChoose }: { places: readonly Place[]; whole: number; onChoose: (key: string) => void }) {
  const [all, setAll] = useState(false);
  return (
    <div className="mt-3">
      <PlainList
        rows={(all ? places : places.slice(0, FIRST_PLACES)).map((p) => ({
          id: p.key,
          title: p.name,
          under: p.places.map((x) => x.name).join(" · ") || undefined,
          value: n(p.visits),
          note: share(p.visits, whole),
          onOpen: () => onChoose(p.key),
        }))}
      />
      <More all={all} count={places.length} first={FIRST_PLACES} noun="regions" onToggle={() => setAll((v) => !v)} />
    </div>
  );
}

/** "All 15 countries": the count is a figure, so the eye hides it though it stands in a button. */
const AllOf = ({ count, noun }: { count: number; noun?: string }) => (
  <>
    All <span className={SENSITIVE}>{n(count)}</span>
    {noun ? ` ${noun}` : ""}
  </>
);

/** The foot of a list that shows its first few: the rest is one tap away. */
function More({ all, count, first, noun, onToggle, children }: { all: boolean; count: number; first: number; noun?: string; onToggle: () => void; children?: ReactNode }) {
  if (count <= first && !children) return null;
  return (
    <div className="flex flex-wrap gap-x-6 pt-1.5" style={{ borderTop: line }}>
      {count > first ? <Quiet onClick={onToggle}>{all ? `The first ${first}` : <AllOf count={count} noun={noun} />}</Quiet> : null}
      {children}
    </div>
  );
}

const DEVICE: Record<string, string> = { "android-app": "on Android", "ios-app": "on iPhone", "desktop-app": "on Windows" };
const FIRST = 5;

/** Who is on the site now: the place, the page and how long. A row opens the reader's card. */
function WhoIsHere({ sessions, reading, now, onOpen }: { sessions: Session[] | null; reading: boolean; now: number; onOpen: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const list = byArrival(sessions ?? []);
  return (
    <>
      <Head title="Who is here" desc="The newest first, and what they have open." />
      {!sessions ? (
        <Empty>{reading ? "Reading who is here." : "Who is here could not be read just now."}</Empty>
      ) : list.length === 0 ? (
        <Empty>No one is on the site right now.</Empty>
      ) : (
        <ul data-live-readers>
          {(all ? list : list.slice(0, FIRST)).map((s) => (
            <li key={s.id} style={{ borderTop: line }}>
              <button type="button" onClick={() => onOpen(s.id)} className="adm-control flex min-h-[60px] w-full items-center gap-3.5 py-2.5 text-start" style={bare}>
                <Flag code={s.countryCode} country={s.country} size={19} className="-me-1 !text-start" />
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-[14.5px] font-medium leading-5" style={ink}>
                    {placeNear(s)}
                  </span>
                  <span className="mt-0.5 block font-sans text-[12.5px] leading-[17px]" style={ink3}>
                    {pageName(s.path, s.title)}, {DEVICE[s.onKind ?? ""] ?? "on the website"}
                  </span>
                </span>
                <span className="shrink-0 font-sans text-[13px] tabular-nums" style={ink2}>
                  {stayWords(s.firstSeen, now)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <More all={all} count={list.length} first={FIRST} onToggle={() => setAll((v) => !v)} />
    </>
  );
}

// ── Each day ──────────────────────────────────────────────────────────────

const LINES: Record<ChartSeries, { name: string; one: string; many: string; dash: string }> = {
  visitors: { name: "Visitors", one: "visitor", many: "visitors", dash: "" },
  views: { name: "Page views", one: "page view", many: "page views", dash: "5 4" },
  signups: { name: "Sign-ups", one: "sign-up", many: "sign-ups", dash: "1.5 3.5" },
};
const said = (k: ChartSeries) => (v: number) => `${n(v)} ${v === 1 ? LINES[k].one : LINES[k].many}`;
const SPANS = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All time"]] as const;

const CHART_H = 160;

/** The chart keeps a range of its own (his word, 2026-12-17), under it as the map's stands under the map. */
export function EachDay() {
  const [open, setOpen] = useState(false);
  const choice = useChartRange();
  const all = choice === "all";
  const range = String(choice);
  const on = parseChartSeries(useChartSeriesKey());
  const toggle = (k: ChartSeries) => setChartSeries(on.includes(k) ? (on.length > 1 ? on.filter((x) => x !== k) : on) : [...on, k]);
  const latest = useLayout("today") === "a" ? "now" : "complete";
  const read = useLiveData<{ points?: Point[] }>(all ? trafficAllUrl(latest) : trafficUrl(latest), 300_000);
  const daily = daysOver(read.data?.points ?? [], choice);
  const weekly = daily.length > DAILY_UP_TO;
  const shown: Point[] = weekly ? byWeek(daily) : daily;
  const [lead, ...rest] = on;
  const values = shown.map((p) => p[lead]);
  const mid = median(values);
  const usual = usualWords(mid);
  const whole = daily.reduce((s, p) => s + p[lead], 0);
  // A length he picked on the computer that these four leave out stands beside them while it is the one drawn.
  const spans: readonly (readonly [string, string])[] = SPANS.some(([k]) => k === range) ? SPANS : [[range, `${range} days`], ...SPANS];
  const known = shown.length >= 2;
  const unread = "The days could not be read just now.";
  // What chooses the days stands whatever the days say: a length of time that is slow, or cannot be read, must leave
  // the way to another, and the page may not grow shorter under his finger while he waits.
  return (
    <>
      <Head title="Each day" desc={known ? `${n(whole)} ${LINES[lead].many} in ${n(daily.length)} days · a usual ${weekly ? "week is" : "day is"} ${usual}${weekly ? " a day" : ""}` : read.loading ? "Reading the days." : unread} />
      <div className="-mx-2 flex flex-wrap" role="group" aria-label="Lines on the chart">
        {SERIES_ORDER.map((k) => (
          <button
            key={k}
            type="button"
            role="checkbox"
            aria-checked={on.includes(k)}
            onClick={() => toggle(k)}
            className="adm-control inline-flex min-h-11 items-center gap-2 px-2 font-sans text-[13.5px]"
            style={{ ...bare, ...(on.includes(k) ? { ...ink, fontWeight: 600 } : ink3) }}
          >
            <svg aria-hidden width="18" height="4" viewBox="0 0 18 4">
              <path d="M0 2H18" stroke="currentColor" strokeWidth="2" strokeDasharray={LINES[k].dash || undefined} />
            </svg>
            {LINES[k].name}
          </button>
        ))}
      </div>
      <div dir="ltr" className="mt-2 min-h-[182px]" data-mock-allow="mirror" data-mock-why="a chart: its days run from left to right in every language">
        {known ? (
          <TrendLine
            drawKey={`${range}:${latest}:${on.join()}`}
            label={`${LINES[lead].name} each day, a usual one ${usual}: ${shown.map((p) => `${p.date} ${p[lead]}`).join(", ")}`}
            values={values}
            height={CHART_H}
            soFar={latest === "now"}
            overlays={rest.map((k) => ({ values: shown.map((p) => p[k]), valueText: said(k), dash: LINES[k].dash }))}
            median={mid === null ? null : { value: mid, text: "a usual day" }}
            days={shown.map((p, i) => `${weekly ? "week of " : ""}${day(p.date)}${latest === "now" && i === shown.length - 1 ? ", so far" : ""}`)}
            valueText={said(lead)}
            marks={[day(shown[0]?.date), day(shown[Math.floor(shown.length / 2)]?.date), latest === "now" ? "today" : day(shown.at(-1)?.date)]}
          />
        ) : read.loading ? (
          <div aria-hidden className="adm-skeleton rounded-[6px]" style={{ height: CHART_H }} />
        ) : null}
      </div>
      <div className="mt-4">
        <Segmented label="How far back" options={spans} value={range} onChange={(v) => setChartRange(parseChartRange(v))} tall />
      </div>
      <ul className="mt-3">
        <OpenRow words={{ title: "Day by day", under: open ? undefined : "Each day's three counts, to keep or to share" }} open={open} shown={false} always onToggle={() => setOpen((v) => !v)}>
          {known ? (
            <div className="-mx-3 md:-mx-4">
              <DayByDay rows={daily} today={new Date().toISOString().slice(0, 10)} csvFilename={`traffic-${all ? "all" : `${range}d`}.csv`} />
            </div>
          ) : (
            <p className="font-sans text-[13.5px]" style={ink3}>
              {read.loading ? "Reading the days." : unread}
            </p>
          )}
        </OpenRow>
      </ul>
    </>
  );
}

/** The counts that only grow, and what a count is. */
function InAll() {
  const totals = useLiveData<{ lifetimeVisitors: number | null; lifetimePageviews: number | null; lifetimeSignups: number | null; oldestSessionAt: string | null }>("/api/admin/totals", 300_000);
  const t = totals.data;
  const counts = t
    ? [t.lifetimeVisitors === null ? null : `${n(t.lifetimeVisitors)} visitors`, t.lifetimePageviews === null ? null : `${n(t.lifetimePageviews)} page views`, t.lifetimeSignups === null ? null : `${n(t.lifetimeSignups)} accounts`].filter(Boolean)
    : [];
  return (
    <div className="pt-4 font-sans text-[12.5px] leading-[18px]" style={{ ...ink3, borderTop: line }}>
      {counts.length ? (
        <p>
          Since {t?.oldestSessionAt ? day(t.oldestSessionAt.slice(0, 10)) : "the start"}: {counts.join(", ")}.
        </p>
      ) : null}
      <p>Purify&rsquo;s own count, by visit: someone who comes twice is counted twice.</p>
    </div>
  );
}

// ── Where from ────────────────────────────────────────────────────────────

type Span = FromSpan;
const FROM = [["1d", "Today"], ["7d", "7 days"], ["30d", "30 days"], ["all", "All time"]] as const;

function useSourcesOver(span: Span) {
  const [got, setGot] = useState<{ span: Span; data: Sources | null } | null>(null);
  useEffect(() => {
    let alive = true;
    void adminJson<Sources>(`/api/admin/sources?range=${span}`).then((data) => {
      if (alive) setGot({ span, data });
    });
    return () => {
      alive = false;
    };
  }, [span]);
  const mine = got?.span === span ? got : null;
  return { data: mine?.data && !mine.data.unavailable ? mine.data : null, reading: !mine };
}

export function TrafficFrom() {
  const [span, setSpan] = useState<Span>("7d");
  const { data, reading } = useSourcesOver(span);
  const [every, setEvery] = useState(false);
  const map = useMapData(countriesOver(span), null, null);
  const kinds = (data?.websiteSources ?? data?.sources ?? []).filter((s) => s.count > 0).sort((a, b) => b.count - a.count);
  const held = data ? namesHeld(kinds.map((k) => k.key), data.places) : null;
  const waiting = reading ? "Reading." : "The visits could not be read just now.";
  return (
    <div>
      <Segmented label="Over what time" options={FROM} value={span} onChange={setSpan} tall />
      {data?.partial ? (
        <p role="status" className="mt-2.5 font-sans text-[12.5px] leading-[17px]" style={ink2}>
          Only the first {n(data.partial.rows)} visits are counted. A shorter time counts them all.
        </p>
      ) : null}
      <section className="mt-7">
        <Head title="How they found us" desc={data ? `${n(data.websiteSessions)} website visits. The apps are opened, not found.` : undefined} />
        {!data ? (
          <Empty>{waiting}</Empty>
        ) : !kinds.length ? (
          <Empty>No visits in this time.</Empty>
        ) : (
          <Bars rows={kinds.map((k) => ({ name: k.label, n: k.count, note: share(k.count, data.websiteSessions), under: namesUnder(k.key, data.places, k.count, every) }))} />
        )}
        {data ? (
          <div className="mt-4">
            <p className="font-sans text-[12.5px] leading-[18px]" style={ink3}>
              To name a link of yours, end it with <span style={ink2}>?via=tiktok-bio</span>: the first word is the place.
            </p>
            <div className="flex flex-wrap gap-x-6">
              {held ? <Quiet onClick={() => setEvery((v) => !v)}>{every ? "The first names only" : <AllOf count={held} noun="names" />}</Quiet> : null}
              {data.places.length ? <Quiet onClick={() => savePlaces(data, span)}>Download CSV</Quiet> : null}
            </div>
          </div>
        ) : null}
      </section>
      <Part>
        <Head title="Countries" desc={countriesLine(span, map.partial)} />
        {map.countries ? <Countries places={map.countries} whole={map.total} span={countriesOver(span)} /> : <Empty>{map.failed ? "The visits could not be read just now." : "Reading."}</Empty>}
      </Part>
      <Part>
        <Head title="What they read on" desc={data ? `${n(data.total)} visits · in the apps ${share(data.appSessions, data.total)} · on the website ${share(data.websiteSessions, data.total)}` : undefined} />
        {data ? <Bars rows={data.platforms.filter((p) => p.count > 0).sort((a, b) => b.count - a.count).map((p) => ({ name: p.label, n: p.count, note: share(p.count, data.total) }))} /> : <Empty>{waiting}</Empty>}
      </Part>
      <Part>
        <AboutThem />
      </Part>
    </div>
  );
}

/** A file of what is on the screen; an invented one says so in its name and its first line. */
function save(name: string, head: string[], rows: (string | number)[][]) {
  if (larpOn()) rows.unshift([LARP_FILE_NOTE, ...head.slice(1).map(() => "")]);
  downloadCsv(`${larpOn() ? "larp-invented-" : ""}${name}`, toCsv(head, rows));
}
const savePlaces = (data: Sources, span: Span) =>
  save(
    `sources-${span}.csv`,
    ["Place", "Kind", "Visits", "Of website visits"],
    data.places.map((p) => [p.label, PLACE_KIND[p.kind] ?? p.kind, p.count, share(p.website.count, data.websiteSessions)]),
  );

function Countries({ places, whole, span }: { places: readonly Place[]; whole: number; span: Over }) {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  if (!places.length) return <Empty>No visits in this time.</Empty>;
  const csv = () =>
    save(
      `countries-${span}.csv`,
      ["Country", "Visits", "Share", "Top region", "Arrived from, most", "Read on, most"],
      places.map((p) => [p.name, p.visits, share(p.visits, whole), p.places[0]?.name ?? "", p.from[0]?.name ?? "", p.on[0]?.name ?? ""]),
    );
  return (
    <>
      <ul>
        {(all ? places : places.slice(0, FIRST_PLACES)).map((p) => (
          <OpenRow
            key={p.key}
            words={{
              lead: <Flag code={p.key} country={p.name} size={19} className="-me-1 !text-start" />,
              title: p.name,
              under: open === p.key ? undefined : p.places.map((x) => x.name).join(" · ") || undefined,
              value: n(p.visits),
              note: share(p.visits, whole),
            }}
            open={open === p.key}
            shown={false}
            always
            onToggle={() => setOpen(open === p.key ? null : p.key)}
          >
            <About place={p} />
          </OpenRow>
        ))}
      </ul>
      <More all={all} count={places.length} first={FIRST_PLACES} noun="countries" onToggle={() => setAll((v) => !v)}>
        <Quiet onClick={csv}>Download CSV</Quiet>
      </More>
    </>
  );
}

function About({ place }: { place: Place }) {
  const facts = [["Top regions", place.places], ["Arrived from", place.from], ["Read on", place.on]] as const;
  return (
    <dl className="grid gap-2.5 ps-[35px] font-sans">
      {facts.map(([name, counts]) =>
        counts.length ? (
          <div key={name}>
            <dt className="text-[12px] leading-4" style={ink3}>
              {name}
            </dt>
            <dd className="mt-0.5 text-[13.5px] leading-[18px]" style={ink2}>
              {countsLine(counts)}
            </dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

const FIRST_REGIONS = 12;

/** Every region of every country, the first twelve and then the rest, and their file: as on a computer. */
function AnyRegions({ regions }: { regions: Audience["regions"] }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <Bars rows={(all ? regions : regions.slice(0, FIRST_REGIONS)).map((r) => ({ name: `${r.region}, ${r.country}`, n: r.count }))} />
      <div className="mt-4">
        <More all={all} count={regions.length} first={FIRST_REGIONS} noun="regions" onToggle={() => setAll((v) => !v)}>
          <Quiet onClick={() => save("regions-30d.csv", ["Region", "Country", "Sessions"], regions.map((r) => [r.region, r.country, r.count]))}>Download CSV</Quiet>
        </More>
      </div>
    </>
  );
}

/** Their languages, devices, browsers and regions over 30 days, each a row that opens. */
function AboutThem() {
  const [open, setOpen] = useState<string | null>(null);
  const [data, setData] = useState<Audience | null>(null);
  const [read, setRead] = useState(false);
  useEffect(() => {
    let alive = true;
    void adminJson<Audience>("/api/admin/audience").then((d) => {
      if (!alive) return;
      setData(d && !d.unavailable ? d : null);
      setRead(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  const lists = data
    ? [
        { id: "languages", title: "Languages", rows: data.languages.slice(0, 8).map((l) => ({ name: LANG_NAMES[l.code] ?? l.code, n: l.count, note: share(l.count, data.total) })) },
        {
          id: "devices",
          title: "Phone or computer",
          rows: [
            { name: "Phone or tablet", n: data.devices.mobile },
            { name: "Computer", n: data.devices.desktop },
          ]
            .filter((d) => d.n > 0)
            .map((d) => ({ ...d, note: share(d.n, data.devices.mobile + data.devices.desktop) })),
        },
        { id: "browsers", title: "Browsers", rows: data.browsers.map((b) => ({ name: b.name, n: b.count })) },
        { id: "regions", title: "Regions, anywhere", rows: data.regions.map((r) => ({ name: `${r.region}, ${r.country}`, n: r.count })) },
      ].filter((l) => l.rows.length)
    : [];
  return (
    <>
      <Head title="More about them" desc={data ? countedFrom(data.total, data.partial) : "The last 30 days."} />
      {lists.length ? (
        <ul>
          {lists.map((l) => (
            <OpenRow key={l.id} words={{ title: l.title, under: open === l.id ? undefined : l.rows.slice(0, 3).map((r) => r.name).join(" · ") }} open={open === l.id} shown={false} always onToggle={() => setOpen(open === l.id ? null : l.id)}>
              {l.id === "regions" && data ? <AnyRegions regions={data.regions} /> : <Bars rows={l.rows} />}
            </OpenRow>
          ))}
        </ul>
      ) : (
        <Empty>{read ? "It could not be read just now." : "Reading."}</Empty>
      )}
    </>
  );
}

// ── In use ────────────────────────────────────────────────────────────────

type Use = "screens" | "pages" | "features";
const USES = [["screens", "Screens"], ["pages", "Pages"], ["features", "Features"]] as const;

/** Three counts, as they are on a computer, one at a time: where they stop, what they come back to, what they use. */
export function TrafficUse({ first = "screens" }: { first?: Use }) {
  const [use, setUse] = useState<Use>(first);
  return (
    <div>
      <Choice label="What is in use" options={USES} value={use} onChange={setUse} />
      <div key={use} className="adm-panel-enter mt-3">
        {use === "screens" ? <ScreensTab /> : use === "pages" ? <EngagementTab /> : <InUseTab />}
      </div>
    </div>
  );
}
/** A link to In use itself opens its own word. */
export const TrafficFeatures = () => <TrafficUse first="features" />;
