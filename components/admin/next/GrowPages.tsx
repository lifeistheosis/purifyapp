"use client";

import { useState } from "react";

import discover from "./heat-discover.jpg";
import pricing from "./heat-pricing.jpg";
import today from "./heat-today.jpg";
import { Bar, BarList, Bars, Choice, Columns, Figures, Lead, OpenList, PanelHead, Part, PlainList, Quiet, Tray, ink, ink2, ink3 } from "@/components/admin/parts";
import { AreaChart } from "@/components/admin/charts";
import { HeatMap, type LivePoint } from "@/components/admin/map/HeatMap";
import { Head } from "@/components/admin/money/Head";
import { SubTabs, ToolbarButton } from "@/components/admin/primitives";
import type { Place } from "@/lib/admin/map/tally";
import type { KindProgress } from "@/lib/release/updateMinimum";
import { dayWords } from "@/lib/work/board";

/** Traffic, Email and Strategy, redrawn (docs/plans/v2.1/admin-next/README.md). Every figure is made up. */

const none = () => undefined;

// ── Traffic ─────────────────────────────────────────────────────────────

const place = (key: string, name: string, visits: number): Place => ({ key, name, visits, places: [], from: [], on: [] });
const COUNTRIES = [place("US", "United States", 3506), place("GR", "Greece", 642), place("RO", "Romania", 528), place("CA", "Canada", 395), place("GB", "United Kingdom", 301), place("RS", "Serbia", 237), place("AU", "Australia", 183), place("DE", "Germany", 148)];
const LIVE: LivePoint[] = [
  { id: "1", lat: 32.8, lng: -96.8, code: "US", region: "Texas" },
  { id: "2", lat: 41.9, lng: -87.6, code: "US", region: "Illinois" },
  { id: "3", lat: 51.5, lng: -0.1, code: "GB", region: "England" },
  { id: "4", lat: 44.4, lng: 26.1, code: "RO", region: null },
  { id: "5", lat: 38, lng: 23.7, code: "GR", region: "Attica" },
];

export function TrafficView() {
  const [view, setView] = useState<"now" | "from" | "new" | "use">("now");
  return (
    <>
      <div className="mt-5">
        <SubTabs tabs={[["now", "Now"], ["from", "Where from"], ["new", "New readers"], ["use", "In use"]]} active={view} onChange={setView} />
      </div>
      <div key={view} className="adm-panel-enter mt-7">
        {view === "now" ? <Now /> : view === "from" ? <From /> : view === "new" ? <NewReaders /> : <Use />}
      </div>
    </>
  );
}

const SPANS = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All time"]] as const;

function Span() {
  const [span, setSpan] = useState<"7" | "30" | "90" | "all">("30");
  return <Choice label="Over what time" options={SPANS} value={span} onChange={setSpan} />;
}

function Now() {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
      <section>
        <Lead value="7" words="on Purify now" line="214 visitors today. 236 yesterday." />
        <div className="mt-6">
          <HeatMap countries={COUNTRIES} total={5940} live={LIVE} periodWord="in 30 days" zoom={null} onZoom={none} regions={null} zoomTotal={0} chosen={chosen} onChoose={setChosen} />
        </div>
      </section>
      <Part className="lg:!mt-0">
        <Head title="Who is here" desc="And what they have open." />
        <PlainList
          rows={[
            { id: "1", title: "Dallas, Texas", under: "Reads Chants, on the website", value: "Just now" },
            { id: "2", title: "Chicago, Illinois", under: "Prays the morning rule, on Android", value: "3 min" },
            { id: "3", title: "London, England", under: "In Prayers, on Android", value: "5 min" },
            { id: "4", title: "Bucharest", under: "Reads History, on the website", value: "8 min" },
            { id: "5", title: "Athens, Attica", under: "Reads Matthew 5, on iPhone", value: "11 min" },
          ]}
        />
      </Part>
      <Part className="lg:col-span-2">
        <EachDay />
      </Part>
    </div>
  );
}

// A quiet climb with its Sundays, for the drawing.
const DAILY = Array.from({ length: 90 }, (_, i) => Math.round(96 + i * 1.15 + 22 * Math.sin((i * 2 * Math.PI) / 7) + 9 * Math.sin(i * 1.7)));
const MEASURES = { visitors: 1, pages: 3.9, joined: 0.075 };

/** The chart keeps its own range (his word, 2026-12-17). */
function EachDay() {
  const [what, setWhat] = useState<keyof typeof MEASURES>("visitors");
  const [span, setSpan] = useState<"7" | "30" | "90">("30");
  const data = [...DAILY.slice(-Number(span), -1), 214].map((n) => Math.round(n * MEASURES[what]));
  const labels = data.map((_, i) => dayWords(new Date(Date.UTC(2026, 11, 23 - (data.length - 1 - i))).toISOString().slice(0, 10)));
  return (
    <>
      <Head title="Each day" desc="Since 4 May: 186,420 visitors, 702,310 pages read, 18,240 accounts." />
      <div className="flex flex-wrap justify-between gap-x-10">
        <Choice label="What is counted" options={[["visitors", "Visitors"], ["pages", "Pages read"], ["joined", "New readers"]]} value={what} onChange={setWhat} />
        <Choice label="How far back" options={[["7", "7 days"], ["30", "30 days"], ["90", "90 days"]]} value={span} onChange={setSpan} />
      </div>
      <div className="mt-3">
        <AreaChart key={`${what}${span}`} series={[{ name: { visitors: "Visitors", pages: "Pages read", joined: "New readers" }[what], color: "var(--adm-accent)", data }]} labels={labels} height={200} />
      </div>
    </>
  );
}

function From() {
  return (
    <>
      <Span />
      <div className="mt-6 lg:grid lg:grid-cols-2 lg:gap-14">
        <section>
          <Head title="How they found us, and who came back" desc="Beside each: how many of them came back a week later." />
          <Bars
            rows={[
              { name: "Google", n: 2760, note: "31% back" },
              { name: "TikTok", n: 1390, note: "12% back" },
              { name: "Straight to us", n: 1226, note: "44% back" },
              { name: "Instagram", n: 424, note: "18% back" },
              { name: "AI assistants", n: 140, note: "38% back" },
            ]}
          />
          <p className="mt-4 text-pretty font-sans text-[13px] leading-[18px]" style={ink3}>
            TikTok brings many, and few stay. Google brings readers who do.
          </p>
        </section>
        <Part className="lg:!mt-0">
          <Head title="By country" desc="The one with the most who come back could go first." />
          <Bars rows={[{ name: "United States", n: 3506, note: "24% back" }, { name: "Greece", n: 642, note: "36% back" }, { name: "Romania", n: 528, note: "41% back" }, { name: "Canada", n: 395, note: "22% back" }, { name: "Serbia", n: 237, note: "33% back" }]} />
        </Part>
        <Part>
          <Head title="What they read on" />
          <Bars rows={[{ name: "The website, on a phone", n: 37 }, { name: "The website, on a computer", n: 28 }, { name: "Android", n: 24 }, { name: "iPhone", n: 10 }, { name: "Windows", n: 1 }]} say={(n) => `${n}%`} />
        </Part>
      </div>
    </>
  );
}

function NewReaders() {
  return (
    <>
      <Span />
      <div className="mt-6 lg:grid lg:grid-cols-2 lg:gap-14">
        <section>
          <Lead value="34%" words="came back after a week" share={34} line="110 of 328 who finished the welcome." />
          <div className="mt-5">
            <Figures rows={[{ name: "Began", value: 452 }, { name: "Finished", value: 328 }, { name: "Back on day 2", value: "47%" }, { name: "Back on day 30", value: "19%" }]} />
          </div>
        </section>
        <Part className="lg:!mt-0">
          <Head title="Who is coming" desc="What they said about themselves." />
          <Bars rows={[{ name: "Orthodox", n: 138 }, { name: "Protestant", n: 103 }, { name: "Catholic", n: 98 }, { name: "Just curious", n: 51 }, { name: "Another faith", n: 15 }]} />
        </Part>
        <Part>
          <Head title="What they look for" />
          <Bars rows={[{ name: "A rule of prayer", n: 136 }, { name: "The saints' lives", n: 112 }, { name: "The Gospels", n: 105 }, { name: "The Church's history", n: 71 }]} />
        </Part>
      </div>
    </>
  );
}

// Each screen as the site shows it (photographed 2026-12-23), where its buttons stand on the picture in hundredths,
// and each one's share of the screen's taps.
type Tap = { name: string; x: number; y: number; share: number };
const SCREENS: Record<"discover" | "today" | "pricing", { name: string; picture: unknown; taps: Tap[]; read: string }> = {
  discover: {
    name: "Discover",
    picture: discover,
    taps: [
      { name: "Saints", x: 27, y: 36, share: 31 },
      { name: "Reading", x: 73, y: 36, share: 14 },
      { name: "Orthodox History", x: 27, y: 50, share: 12 },
      { name: "Councils", x: 73, y: 50, share: 4 },
      { name: "Theology", x: 27, y: 64, share: 9 },
      { name: "Chants", x: 73, y: 64, share: 17 },
      { name: "Calendar", x: 27, y: 78, share: 7 },
      { name: "Walkthroughs", x: 73, y: 78, share: 2 },
      { name: "Shop", x: 27, y: 92, share: 3 },
      { name: "Community", x: 73, y: 92, share: 1 },
    ],
    read: "Three get almost nothing: Walkthroughs, Shop and Community. Move them, rename them, or ask why they are there.",
  },
  today: {
    name: "Today",
    picture: today,
    taps: [
      { name: "Begin", x: 50, y: 57, share: 52 },
      { name: "Upon waking", x: 54, y: 90, share: 18 },
      { name: "Strict fast", x: 19, y: 29, share: 9 },
      { name: "The menu", x: 92, y: 3, share: 12 },
      { name: "Search", x: 79, y: 3, share: 5 },
      { name: "Back", x: 8, y: 3, share: 4 },
    ],
    read: "Half of them go straight to prayer. This screen does its work: leave it as it is.",
  },
  pricing: {
    name: "Pricing",
    picture: pricing,
    taps: [
      { name: "Pro", x: 72, y: 66, share: 41 },
      { name: "Plus", x: 28, y: 66, share: 27 },
      { name: "Give a year", x: 50, y: 56, share: 14 },
      { name: "The menu", x: 88, y: 5, share: 18 },
    ],
    read: "More of them look at Pro than give a year. One in five opens the menu, which is the way out.",
  },
};

function Use() {
  const [screen, setScreen] = useState<keyof typeof SCREENS>("discover");
  const here = SCREENS[screen];
  const src = typeof here.picture === "string" ? here.picture : (here.picture as { src: string }).src;
  return (
    <>
      <div className="lg:grid lg:grid-cols-2 lg:gap-14">
        <section>
          <Head title="Praying readers" desc="They prayed on 3 or more days this week." />
          <Lead value="212" line="18 more than last week. A total, never who." />
          <div className="mt-5">
            <Columns label="Each week" values={[151, 160, 158, 172, 181, 194, 212]} labels={["9 Nov", "16", "23", "30", "7 Dec", "14", "21"]} />
          </div>
        </section>
        <Part className="lg:!mt-0">
          <Head title="New in 2.0" desc="Who tried each thing, and who used it again." />
          <Bars rows={[{ name: "The first weeks", n: 640, note: "58% again" }, { name: "The prayer rope", n: 410, note: "46% again" }, { name: "The saint web", n: 220, note: "19% again" }, { name: "The day's quote", n: 90, note: "7% again" }]} />
          <div className="mt-6">
            <PlainList rows={[{ id: "l", title: "First Liturgies", under: "Tapped “I went” this month", value: "9" }]} />
          </div>
        </Part>
      </div>
      <Part>
        <Head title="Where they tap" desc="Buttons are counted, never who tapped them." />
        <Choice label="Which screen" options={(Object.keys(SCREENS) as (keyof typeof SCREENS)[]).map((k) => [k, SCREENS[k].name] as const)} value={screen} onChange={setScreen} />
        <div key={screen} className="adm-panel-enter mt-4 grid gap-8 sm:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
          <div className="relative overflow-hidden rounded-[18px]" style={{ boxShadow: "inset 0 0 0 1px var(--adm-line-strong)" }}>
            {/* A picture of the site's own page, under what is counted on it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="block w-full opacity-45 grayscale" />
            {here.taps.map((t) => (
              <span key={t.name} aria-hidden className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rtl:translate-x-1/2" style={{ insetInlineStart: `${t.x}%`, top: `${t.y}%`, width: 64 + t.share * 2.6, height: 64 + t.share * 2.6, background: `radial-gradient(circle, color-mix(in srgb, var(--adm-accent) ${Math.round(Math.min(72, 10 + t.share * 2.4))}%, transparent) 0%, transparent 68%)` }}>
                <span className="rounded-full px-2 py-0.5 font-sans text-[12px] font-semibold tabular-nums" style={{ background: "color-mix(in srgb, var(--adm-bg) 84%, transparent)", ...ink }}>
                  {t.share}%
                </span>
              </span>
            ))}
          </div>
          <div>
            <Bars rows={[...here.taps].sort((a, b) => b.share - a.share).slice(0, 6).map((t) => ({ name: t.name, n: t.share }))} say={(n) => `${n}%`} />
            <p className="mt-5 max-w-[44ch] text-pretty font-sans text-[13px] leading-[18px]" style={ink3}>
              {here.read}
            </p>
          </div>
        </div>
      </Part>
    </>
  );
}

// ── Email ───────────────────────────────────────────────────────────────

export function EmailView() {
  const [going, setGoing] = useState(true);
  return (
    <div className="mt-7">
      <Head title={going ? "Going out now" : "Paused"} desc="Purify 2.0: your first weeks, kept day by day." />
      <Lead value="1,940" words="have it" share={92} line="2,100 are on the list today. A share goes each day, so inboxes trust us." />
      <div className="mt-4 flex flex-wrap gap-2">
        <ToolbarButton touch variant="primary" onClick={none}>
          Send the next share
        </ToolbarButton>
        <ToolbarButton touch onClick={() => setGoing((v) => !v)}>
          {going ? "Pause" : "Go on"}
        </ToolbarButton>
      </div>
      <Part>
        <OpenList
          items={[
            { id: "rel", name: "A new version", when: "When you say", to: "2,100", subject: "Purify 2.1: more saints, chants and prayers" },
            { id: "sun", name: "The Sunday calendar", when: "Every Saturday evening", to: "1,310", subject: "Your week with the Church" },
            { id: "month", name: "The monthly note", when: "The 1st of each month", to: "1,640", subject: "Added to Purify in December" },
            { id: "shop", name: "New in the shop", when: "When you say", to: "420", subject: "Three new icons" },
          ]}
          keyOf={(e) => e.id}
          head={<Head title="Emails you send" desc="Each goes to those who want it." />}
          row={(e) => ({ title: e.name, under: e.when, value: e.to, note: "readers" })}
          panel={(e, full) => (
            <>
              {full ? <PanelHead title={e.name} under={e.when} /> : null}
              <Tray>
                <p className="font-sans text-[12.5px]" style={ink3}>
                  What they see first
                </p>
                <p className="text-balance font-sans text-[16px] font-[650] leading-[22px]" style={ink}>
                  {e.subject}
                </p>
                <Quiet onClick={none}>See the whole email</Quiet>
              </Tray>
              <div className="mt-5 flex flex-wrap gap-2">
                <ToolbarButton touch onClick={none}>
                  Send to me first
                </ToolbarButton>
                <ToolbarButton touch variant="primary" onClick={none}>
                  Send to {e.to}
                </ToolbarButton>
              </div>
            </>
          )}
        />
      </Part>
      <Part>
        <Head title="Emails that send themselves" desc="Opened, in the last 30 days." />
        <PlainList
          rows={[
            { id: "w", title: "Welcome", under: "When someone joins", value: "61%" },
            { id: "t", title: "Your trial ends soon", under: "Three days before", value: "72%" },
            { id: "y", title: "Would you tell us why?", under: "When someone turns Plus off", value: "54%", note: "9 answered" },
            { id: "g", title: "Purify gave you Plus", under: "When you give it. New", value: "0%" },
            { id: "c", title: "You left something in your cart", under: "A day later", value: "38%" },
          ].map((x) => ({ ...x, onOpen: none }))}
        />
      </Part>
    </div>
  );
}

// ── Strategy ────────────────────────────────────────────────────────────

const WEEKS = ["2 Nov", "9", "16", "23", "30", "7 Dec", "14", "21"];
const ERAS = [
  ["The Beta", "May to Aug"],
  ["1.0 to 1.9", "Aug to Dec"],
  ["2.0", "Now"],
  ["Era 4", "Ahead"],
  ["Era 5", "Ahead"],
] as const;

/** The next update, counted from what is really in Purify (lib/release/updateMinimum.ts). */
export type NextUp = { version: string; progress: KindProgress[] };

export function StrategyView({ next }: { next: NextUp }) {
  const short = next.progress.filter((p) => !p.met).length;
  return (
    <div className="mt-7">
      <Head title="Where Purify is" />
      <ol className="grid grid-cols-5 gap-1.5" aria-label="The eras">
        {ERAS.map(([name, when], i) => (
          <li key={name} aria-current={i === 2 ? "step" : undefined}>
            <Bar share={i <= 2 ? 100 : 0} />
            <span className="mt-2 block font-sans text-[12.5px] leading-4" style={i === 2 ? { ...ink, fontWeight: 600 } : ink2}>
              {name}
            </span>
            <span className="block font-sans text-[12px] leading-4" style={ink3}>
              {when}
            </span>
          </li>
        ))}
      </ol>
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-14">
        <Part>
          <Head title="Goals" desc="$46 a week now, after the stores' share." />
          <BarList
            rows={[
              { name: "Pays its own bills", under: "18 more members, by 3 February at this pace. Opens Era 4", value: "$67", share: 69 },
              { name: "A tenth of the way", under: "90 more members, by July at this pace", value: "$150", share: 31 },
              { name: "Halfway", under: "610 more members. Too far at this pace", value: "$750", share: 6 },
            ]}
          />
          <div className="mt-7">
            <Head title="With a day" action={<Quiet onClick={none}>Add one</Quiet>} />
            <BarList rows={[{ name: "A new desk", under: "By 30 April, 128 days left", value: "$1,500", share: 24 }]} />
          </div>
        </Part>
        <Part>
          <Head title={`What ${next.version} needs`} desc={short ? `${short} to go. It waits until each is met.` : "Every one is met."} />
          <BarList rows={next.progress.map((p) => ({ name: p.label, under: p.met ? `Met. ${p.min} is the least` : `${p.min - p.added} more`, value: p.met ? p.added : `${p.added} of ${p.min}`, share: (p.added / p.min) * 100 }))} />
        </Part>
        <Part>
          <Head title="Income a week" desc="Plus, after the stores' share." />
          <Columns label="Income a week" values={[22, 25, 28, 31, 36, 39, 43, 46]} labels={WEEKS} say={(n) => `$${n}`} />
        </Part>
        <Part>
          <Head title="Paying members" desc="At the end of each week." />
          <Columns label="Paying members" values={[19, 22, 24, 27, 31, 34, 37, 40]} labels={WEEKS} />
        </Part>
        <Part>
          <Head title="By 31 March" desc="98 days left." />
          <BarList
            rows={[
              { name: "Paying members", value: "40 of 70", share: 57 },
              { name: "New readers in 30 days", value: "452 of 600", share: 75 },
              { name: "Leaving", under: "Met. 10% or fewer is the aim", value: "5%", share: 100 },
            ]}
          />
        </Part>
        <Part>
          <Head title="Badges" desc="2 of 9 earned." />
          <PlainList
            rows={[
              { id: "b", title: "Record week", under: "Your best week so far", value: "21 Dec" },
              { id: "a", title: "Hot streak", under: "Four weeks of growth in a row", value: "8 Dec" },
              { id: "c", title: "A hundred orders", under: "26 so far", value: "Ahead" },
            ]}
          />
        </Part>
      </div>
      <Part>
        <PlainList rows={[{ id: "inv", title: "For investors", under: "The plan, the model and the markets, on one page", onOpen: none }]} />
      </Part>
    </div>
  );
}
