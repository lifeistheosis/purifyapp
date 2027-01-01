// Today's first screen before the first paint: the right picture, greeting and prayer in the first frame.
//
// The website draws the page without knowing the reader's clock, so the screen used to stand blank, or say the wrong
// thing, until the page woke. Now the page carries a small table (the days it may be opened on: ./firstScreen.ts) and,
// beside the screen's own markup, the script below. It reads the clock and what this device keeps of the reader, and
// fills the marked places. React then writes the same words over them, so nothing is seen to change
// (components/today/FirstScreen.tsx). The apps have no need of it: they draw Today on the device alone, under the
// launch slate (NativeOnly, app/page.tsx).
//
// It reads what the hooks read: useHour, useToday, useCalendarStyleDefault, useCourseOrder, useSpace (the fast), useMyRule,
// the prayers' marks, the patron kept for the day, and the session's own name. lib/today/__tests__/firstPaint.test.ts
// runs it against the screen's own words, for every hour and for days of every kind.

import { CHURCHES } from "@/lib/calendar/churches";
import { churchDayOf } from "@/lib/calendar/churchDay";
import { orthodoxPascha, paschaOf, type PaschaReckoning } from "@/lib/calendar/pascha";
import { CHURCH_KEY } from "@/lib/calendar/churchChoice";
import { CALENDAR_STYLE_KEY } from "@/lib/calendar/styleDefault";
import { hourPrayer } from "@/lib/prayers/hourPrayer";
import { MY_RULE_KEY, type MyRulePart } from "@/lib/prayers/myRule";
import { beginHref } from "@/lib/prayers/screenDoors";
import { EVENING_FROM_HOUR, HOUR_RULES, MIDDAY_FROM_HOUR, MORNING_FROM_HOUR, type HourRuleId } from "@/lib/prayers/ruleForHour";
import { TODAY_PATRON_KEY } from "@/lib/profile/patronEvent";
import { paschaCount } from "@/lib/today/greeting";
import { FIRST_NAME } from "./firstName";
import { FEAST_PICTURES, HOUR_PICTURES, firstFastKey, firstFeast, type FirstPicture, type FirstRows } from "./firstScreen";

export const FIRST_ID = "today-first";
/** The day and the hour the script spoke for, on the screen itself. */
export const FIRST_AT = "data-at";
export const firstAt = (today: Date, hour: number) => `${today.toISOString().slice(0, 10)} ${hour}`;

type Say = (key: string, replacements?: Record<string, string | number>) => string;
type SayMany = (key: string, count: number) => string;

/** The calendars that differ in the fast, the feasts and Pascha: the new, the old, and Finland's (Pascha by the Western count). */
type Reckon = "new" | "old" | "fin";
const RECKONS: readonly { id: Reckon; style: "new" | "old"; order: "slavic" | "finland"; pascha: PaschaReckoning }[] = [
  { id: "new", style: "new", order: "slavic", pascha: "orthodox" },
  { id: "old", style: "old", order: "slavic", pascha: "orthodox" },
  { id: "fin", style: "new", order: "finland", pascha: "western" },
];

export type FirstTable = {
  /** The first day it holds, and the reader's language as the device writes dates in it. */
  s: string;
  l: string;
  /** The greetings: morning, afternoon, evening. */
  g: [string, string, string];
  /** What Begin opens, its name and its minutes; then the two halves of a rule of the reader's own, whose minutes are theirs. */
  b: Record<HourRuleId, [href: string, title: string, minutes: string]>;
  o: Record<MyRulePart, [href: string, title: string]>;
  /** "{n} min". */
  m: string;
  /** Each fast's words, as the calendar says it and as a reader who keeps a lighter one is told; and which each day has. */
  fw: [string, string][];
  f: Record<Reckon, number[]>;
  /** Each great feast there is in these days, and which each day has, or -1. */
  gw: [name: string, href: string, picture: number][];
  gf: Record<Reckon, number[]>;
  /** Each Pascha's place among these days, by the Orthodox and by the Western count, and the count's words by how far off it is. */
  p: [orthodox: number[], western: number[]];
  pw: Record<number, string>;
  /** The pictures: one for each of the three prayers, then the feasts' (./firstScreen.ts). */
  i: [src: string, wide: string, wideRtl: string, focus: string][];
  /** The Churches that read another order than the Slavic. */
  c: Record<string, string>;
  /** The rows the page holds: which saint and which readings each day has. */
  a: Record<string, number[]>;
  r: Record<string, number[]>;
};

const PICTURES: readonly [string, FirstPicture][] = [...HOUR_RULES.map((id): [string, FirstPicture] => [id, HOUR_PICTURES[id]]), ...Object.entries(FEAST_PICTURES)];
const DAY = 86_400_000;

export function firstTable({ days, locale, t, tn, rows }: { days: readonly string[]; locale: string; t: Say; tn: SayMany; rows: FirstRows }): FirstTable {
  const table: FirstTable = {
    s: days[0],
    l: locale,
    g: [t("today.greetingMorning"), t("today.greetingAfternoon"), t("today.greetingEvening")],
    b: { morning: standard("morning"), midday: standard("midday"), evening: standard("evening") },
    o: { morning: own("morning"), evening: own("evening") },
    m: t("today.minRead", { count: "{n}" }),
    fw: [],
    f: { new: [], old: [], fin: [] },
    gw: [],
    gf: { new: [], old: [], fin: [] },
    p: [placeOf(orthodoxPascha), placeOf((y) => paschaOf(y, "western"))],
    pw: {},
    i: PICTURES.map(([, p]) => [p.src, p.wide ?? "", p.wideRtl ?? p.wide ?? "", p.focus ?? ""]),
    c: Object.fromEntries(CHURCHES.filter((c) => c.order !== "slavic").map((c) => [c.id, c.order])),
    a: rows.saintAt,
    r: rows.readingsAt,
  };
  for (const { id, style, order, pascha } of RECKONS) {
    for (const ymd of days) {
      const day = churchDayOf(new Date(`${ymd}T12:00:00Z`), style, order);
      const words: [string, string] = [t(firstFastKey(day, "strict") ?? ""), t(firstFastKey(day, "modified") ?? "")];
      table.f[id].push(at(table.fw, words));
      const feast = firstFeast(day, style, pascha);
      table.gf[id].push(feast ? at(table.gw, [feast.name, feast.href, feast.picture ? PICTURES.findIndex(([k]) => k === feast.key) : -1]) : -1);
      const count = paschaCount(day.pascha.daysAway);
      if (count) table.pw[day.pascha.daysAway] = "count" in count ? tn(count.key, count.count) : t(count.key);
    }
  }
  return table;

  function standard(part: HourRuleId): [string, string, string] {
    const p = hourPrayer(part, null);
    return [beginHref(p.href), t(p.titleKey), p.minutes ? t("today.minRead", { count: p.minutes }) : ""];
  }
  function own(part: MyRulePart): [string, string] {
    const p = hourPrayer(part, { part, href: `/prayers/personal/${part}`, minutes: 0 });
    return [beginHref(p.href), t(p.titleKey)];
  }
  /** The Paschas of these days and the first after them, as days from the first one. */
  function placeOf(pascha: (year: number) => Date): number[] {
    const first = Date.parse(`${days[0]}T12:00:00Z`);
    const year = new Date(first).getUTCFullYear();
    const all = [year, year + 1, year + 2].map((y) => Math.round((pascha(y).getTime() - first) / DAY)).filter((n) => n >= 0);
    return all.slice(0, all.findIndex((n) => n >= days.length - 1) + 1);
  }
}

/** Where these words stand in the list, added when they are new. */
function at<T>(list: T[], words: T): number {
  const key = JSON.stringify(words);
  const was = list.findIndex((w) => JSON.stringify(w) === key);
  return was >= 0 ? was : list.push(words) - 1;
}

/**
 * The script. No imports at run time and nothing the oldest phone lacks; everything it is told is in the table, written
 * as JSON with "<" escaped. A place it cannot fill it leaves as it was, held at its height, for the page to fill.
 */
export function firstPaint(table: FirstTable): string {
  return SCRIPT.replace("__T__", () => JSON.stringify(table).replace(/</g, "\\u003c"));
}

const SCRIPT = [
  "(function(T){try{",
  `var R=document.getElementById(${JSON.stringify(FIRST_ID)});if(!R)return;`,
  "var q=function(k){return R.querySelector('[data-f=\"'+k+'\"]')},",
  "put=function(k,w){var e=q(k);if(e&&w){e.textContent=w;e.hidden=false}return e},",
  "get=function(k){try{return localStorage.getItem(k)}catch(e){return null}},",
  "json=function(k){try{return JSON.parse(get(k)||'null')}catch(e){return null}},",
  "z=function(x){return(x<10?'0':'')+x},n=new Date(),h=n.getHours(),",
  "noon=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate(),12),",
  "ymd=n.getFullYear()+'-'+z(n.getMonth()+1)+'-'+z(n.getDate()),",
  "x=Math.round((noon-Date.parse(T.s+'T12:00:00Z'))/864e5),",
  // Which of the three it is, and the half of a reader's own rule that stands before it (lib/prayers/ruleForHour.ts).
  `night=h>=${EVENING_FROM_HOUR}||h<${MORNING_FROM_HOUR},half=night?'evening':'morning',key=night||h<${MIDDAY_FROM_HOUR}?half:'midday',part=key,`,
  `style=get(${JSON.stringify(CALENDAR_STYLE_KEY)})==='old'?'old':'new',order=T.c[get(${JSON.stringify(CHURCH_KEY)})]||'slavic',`,
  "K=order==='finland'&&style==='new'?'fin':style,",
  "says=function(d){return new Intl.DateTimeFormat(Intl.DateTimeFormat.supportedLocalesOf([T.l]).length?T.l:'en',d)};",
  // The moment it is all said for: the page looks at it when it wakes. A page kept for a reader without a signal may be
  // opened on a day the table does not hold: then it speaks for no day, and the page says it all itself.
  `R.setAttribute(${JSON.stringify(FIRST_AT)},T.f[K][x]===undefined?'none':ymd+' '+h);`,
  "var me={};try{me=who()}catch(e){}",
  // The day, and for a reader on the Old Calendar its own date.
  "put('date',says({weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}).format(noon));",
  "if(style==='old'){put('old',says({month:'long',day:'numeric',timeZone:'UTC'}).format(noon-1123200000));q('julian').hidden=false}",
  // The fast, by the rule the reader keeps; none on the roads it is not set on (lib/onboarding/road.ts).
  "var F=T.fw[T.f[K][x]],rule=get('purify:fasting-rule'),lv=get('purify:level'),bg=get('purify:background'),",
  "none=rule==='hidden'||(lv!=='practicing'&&lv!=='learning'&&(bg==='catholic'||bg==='protestant'));",
  "if(F&&!none){put('fast',F[rule==='modified'?1:0]);q('fast-is').hidden=false}",
  "var away=T.p[K==='fin'?1:0].filter(function(d){return d>=x})[0]-x;if(T.pw[away]){put('pascha',T.pw[away]);q('pascha-is').hidden=false}",
  `var pat=json(${JSON.stringify(TODAY_PATRON_KEY)});if(pat&&pat.day===ymd&&pat.on===true&&me.id&&pat.who===me.id)q('nameday').hidden=false;`,
  // The title: a great feast's name, or the greeting.
  `var G=T.gw[T.gf[K][x]],P=T.i[${JSON.stringify(HOUR_RULES)}.indexOf(key)];`,
  "if(G){put('feast',G[0]);var a=q('feast-door');a.setAttribute('href',G[1]);a.hidden=false;q('title').setAttribute('data-long','');if(G[2]>=0){P=T.i[G[2]];part='feast'}}",
  `else{var w=me.user_metadata&&me.user_metadata.display_name;w=typeof w==='string'?(${FIRST_NAME}.exec(w.trim())||[''])[0]:'';`,
  "put('greet',T.g[night?2:h<12?0:1]+(w?', ':'.'));if(w)put('who',w+'.')}",
  // Begin: the day's prayer, or the reader's own rule where it has this part.
  "var M=json(",
  JSON.stringify(MY_RULE_KEY),
  "),B=T.b[key],id=key;",
  "if(M&&M[half]&&M[half].length){var c=M.minutes&&Math.round(M.minutes[half]);B=T.o[half].concat(c>0?T.m.replace('{n}',c):'');id='mine-'+half}",
  "q('begin').setAttribute('href',B[0]);put('prayer',B[1]);put('minutes',B[2]);",
  "var D=json('purify.prayers.'+id+'.dates');if(D&&D.indexOf&&D.indexOf(ymd)>=0)q('prayed').hidden=false;",
  // The one picture, asked for here and nowhere else.
  "var rtl=document.documentElement.dir==='rtl',img=q('picture'),come=function(){img.removeAttribute('data-coming')};",
  "if(P[1])q('wide').setAttribute('srcset',P[rtl?2:1]);if(P[3])img.style.objectPosition=P[3];img.setAttribute('src',P[0]);",
  // Its print in a colored look: the same file under the look's two inks (components/ui/Print.tsx).
  "var S=q('print'),at=') '+(P[3]||'50% 30%')+' / cover no-repeat';if(S)S.setAttribute('style','--sheet:url('+P[0]+at+';--sheet-wide:url('+(P[rtl?2:1]||P[0])+at);",
  "if(!img.complete){img.setAttribute('data-coming','');img.onload=come}",
  "R.setAttribute('data-part',part);",
  // The saint and the readings: the rows are in the page, unseen, and the day's own are shown.
  "var s=T.a[K][x],l=(T.r[style+'/'+order]||[])[x],row=q('day');",
  "if(l>=0){if(s>=0&&!G)row.querySelector('[data-saint=\"'+s+'\"]').hidden=false;row.querySelector('[data-readings=\"'+l+'\"]').hidden=false;row.removeAttribute('data-held')}",
  "}catch(e){}",
  // The session's own reader, as lib/supabase/localSession.ts reads it.
  "function who(){var b={},m,k;document.cookie.split('; ').forEach(function(c){var e=c.indexOf('=');m=/^(sb-.+-auth-token)(?:\\.(\\d+))?$/.exec(c.slice(0,e));if(m)(b[m[1]]=b[m[1]]||[])[m[2]||0]=decodeURIComponent(c.slice(e+1))});",
  "for(k in b){var v=b[k].join('');if(v.indexOf('base64-')===0)v=new TextDecoder().decode(Uint8Array.from(atob(v.slice(7).replace(/-/g,'+').replace(/_/g,'/')),function(c){return c.charCodeAt(0)}));",
  "m=JSON.parse(v).user;if(m&&typeof m.id==='string')return m}return {}}",
  "})(__T__);",
].join("");
