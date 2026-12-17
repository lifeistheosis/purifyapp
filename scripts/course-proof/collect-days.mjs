// Collects a Church's own day-by-day readings from its calendar's pages, for proving Purify's daily course
// (lib/calendar/course.ts) against that Church's order: only each day's reference lines are kept, never the text of
// the readings. One request every few seconds; resumable. Each site's robots.txt was read before its first page
// (docs/plans/jurisdictions.md names what each says).
//   ro: the Romanian Orthodox Church's calendar, doxologia.ro/calendar-ortodox/YYYYMM, a month a page.
//   fi: the Orthodox Church of Finland's, ort.fi/kirkkokalenteri/YYYYMMDD/, a day a page.
//   ee: the Estonian Apostolic Orthodox Church's, www.eoc.ee/kalender/DD_MM_YYYY/, a day a page.
//   bg: the Bulgarian Patriarchate's, bg-patriarshia.bg/calendar/YYYY-MM, a month a page (its Sundays' and feasts'
//       readings only; a weekday names its Typikon page).
//   ge: the Georgian Church's, as orthodoxy.ge publishes it, www.orthodoxy.ge/calendar/YYYY/v2/MM/DDMM.htm, a day a
//       page by its Julian date (2026 only); the dates given here are civil, 13 days later.
//   rs: a Serbian Orthodox publisher's (Mikro knjiga), pravoslavno.rs/index.php?datum=YYYY-MM-DD&q=citanja, a day a
//       page; no official day list of the Serbian Church's is published, so this one is named as a publisher's.
//   mk: the Macedonian Orthodox Church's (Archdiocese of Ohrid), www.mpc.org.mk/Kalendar/mesec.asp?mo=M, a month a page
//       of the current year only (over plain http: the site refuses its https); its Sundays' readings only, printed just
//       before each Sunday's row.
// Usage: node scripts/course-proof/collect-days.mjs <ro|fi|ee|bg|ge|rs|mk> <out.jsonl> <from YYYY-MM-DD> <to YYYY-MM-DD>
import fs from "node:fs";

const [site, out, from, to] = process.argv.slice(2);
const UA = "Mozilla/5.0 (compatible; readings-check)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
const verse = /\d+\s*[:,]\s*\d+/;

const SITES = {
  ro: {
    // A month a page: each day opens with its number and the weekday's letter; its readings are the "Ap." and "Ev."
    // lines (and the Old Testament lessons' "Par.").
    pages: (a, b) => {
      const list = [];
      for (let d = new Date(`${a.slice(0, 7)}-01T12:00:00Z`); d <= new Date(`${b}T12:00:00Z`); d.setUTCMonth(d.getUTCMonth() + 1))
        list.push(d.toISOString().slice(0, 7));
      return list;
    },
    url: (month) => `https://doxologia.ro/calendar-ortodox/${month.replace("-", "")}`,
    days(month, lines) {
      const days = [];
      let day = null;
      const start = lines.findIndex((l) => l === "Luna următoare");
      for (const line of lines.slice(start + 1)) {
        const head = /^(\d{1,2}) [LMJVSD]$/.exec(line);
        if (head) {
          day = { date: `${month}-${head[1].padStart(2, "0")}`, refs: [] };
          days.push(day);
        } else if (day && /^(Ap|Ev|Par)\.\s/.test(line) && verse.test(line)) day.refs.push(line);
      }
      return days;
    },
  },
  bg: {
    pages: (a, b) => SITES.ro.pages(a, b),
    url: (month) => `https://bg-patriarshia.bg/calendar/${month}`,
    days(month, lines) {
      // A day opens with its two-figure number and the weekday's letter; its readings follow "ап." and "ев.".
      const days = [];
      let day = null;
      const start = lines.findIndex((l) => /^[А-Яа-я]+ - \d{4} година$/.test(l));
      for (let i = Math.max(0, start); i < lines.length; i++) {
        if (/^\d{2}$/.test(lines[i]) && /^[пвсчн]$/.test(lines[i + 1] ?? "")) {
          day = { date: `${month}-${lines[i]}`, refs: [] };
          days.push(day);
          i++;
        } else if (day && /(ап|ев)\.\s/.test(lines[i]) && verse.test(lines[i])) day.refs.push(lines[i]);
      }
      return days;
    },
  },
  ge: {
    pages: daily,
    url: (date) => {
      const julian = new Date(new Date(`${date}T12:00:00Z`).getTime() - 13 * 864e5);
      const [y, m, d] = julian.toISOString().slice(0, 10).split("-");
      return `https://www.orthodoxy.ge/calendar/${y}/v2/${m}/${d}${m}.htm`;
    },
    days(date, lines) {
      return [{ date, refs: lines.filter((l) => /\d+\s*:\s*\d/.test(l)) }];
    },
  },
  mk: {
    pages: (a, b) => SITES.ro.pages(a, b),
    url: (month) => `http://www.mpc.org.mk/Kalendar/mesec.asp?mo=${Number(month.slice(5, 7))}`,
    days(month, lines) {
      const days = [];
      let pending = [];
      for (let i = 0; i < lines.length; i++) {
        // A day's row: its weekday's letter, its civil day, its Julian day.
        if (/^[ПВСЧН]$/.test(lines[i]) && /^\d{1,2}$/.test(lines[i + 1] ?? "") && /^\d{1,2}$/.test(lines[i + 2] ?? "")) {
          if (lines[i] === "Н" && pending.length) days.push({ date: `${month}-${lines[i + 1].padStart(2, "0")}`, refs: pending });
          pending = [];
          i += 2;
        } else if (/^(Евангелие|Апостол):/.test(lines[i]) || /седмица по Педесетница/.test(lines[i])) pending.push(lines[i]);
      }
      return days;
    },
  },
  rs: {
    pages: daily,
    url: (date) => `https://pravoslavno.rs/index.php?datum=${date}&q=citanja`,
    days(date, lines) {
      // Each reading's head names its book, its section and its verses: "..., зачало 299 (4,9-22)"; the week's name
      // ("Седмица 28. по Духовима") is kept with them.
      return [{ date, refs: lines.filter((l) => /зачало\s*\d+/.test(l) || /^(Седмица|Недеља)\s/.test(l)) }];
    },
  },
  fi: {
    pages: daily,
    url: (date) => `https://ort.fi/kirkkokalenteri/${date.replaceAll("-", "")}/`,
    days(date, lines) {
      // The day's commemorations and readings stand between the week's strip and the name day (or the crumbs).
      const a = lines.indexOf("Seuraava viikko");
      const b = lines.findIndex((l, i) => i > a && (l.startsWith("Nimipäivä") || l === "Etusivu"));
      return [{ date, refs: lines.slice(a + 1, b < 0 ? a + 40 : b).filter((l) => verse.test(l) && /^[0-9]?\.?\s?[A-ZÄÖ]/.test(l)) }];
    },
  },
  ee: {
    pages: daily,
    url: (date) => {
      const [y, m, d] = date.split("-");
      return `https://www.eoc.ee/kalender/${d}_${m}_${y}/`;
    },
    days(date, lines) {
      const [y, m, d] = date.split("-");
      const a = lines.indexOf(`${d}.${m}.${y}`);
      const b = lines.findIndex((l, i) => i > a && l === "Külgpaan");
      return [{ date, refs: a < 0 ? [] : lines.slice(a + 1, b < 0 ? a + 20 : b).filter((l) => verse.test(l)) }];
    },
  },
};

function daily(a, b) {
  const list = [];
  for (let d = new Date(`${a}T12:00:00Z`); d <= new Date(`${b}T12:00:00Z`); d = new Date(d.getTime() + 864e5)) list.push(d.toISOString().slice(0, 10));
  return list;
}

const s = SITES[site];
if (!s) throw new Error(`site: ro, fi or ee, not ${site}`);
const done = new Set(fs.existsSync(out) ? fs.readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).page) : []);
for (const page of s.pages(from, to)) {
  if (done.has(page)) continue;
  let status = 0;
  let days = [];
  for (let attempt = 0; attempt < 3 && status !== 200; attempt++) {
    try {
      const res = await fetch(s.url(page), { headers: { "User-Agent": UA }, redirect: "follow" });
      status = res.status;
      if (res.ok) days = s.days(page, text(await res.text()));
    } catch {
      status = -1;
    }
    if (status !== 200) await sleep(8000);
  }
  fs.appendFileSync(out, JSON.stringify({ page, status, days }) + "\n");
  await sleep(4000);
}
console.log("collected", out);
