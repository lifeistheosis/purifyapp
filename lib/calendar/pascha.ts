import type { CourseOrder, CourseStyle } from "./course";

/**
 * Pascha, in both reckonings, with no runtime imports, so a client page that only needs Pascha (the shop's feast banner,
 * lib/shop/feasts.ts) does not pull the whole year's commemorations and readings into its bundle the way importing
 * lib/calendar/orthodox.ts would. orthodox.ts re-exports orthodoxPascha unchanged.
 */

/**
 * Which Pascha a reader keeps: the Orthodox, as every Church but one, or the Western, as the Orthodox Church of Finland
 * does with the New calendar (lib/calendar/course.ts, paschaReckoningFor). Every date counted from Pascha (the Triodion
 * and the Pentecostarion, Lent, Holy Week, the Apostles' fast, the tone of the week) moves with it.
 */
export type PaschaReckoning = "orthodox" | "western";

/**
 * The Pascha a reader keeps, from their Church's order of the course and their calendar: the Western for the Orthodox
 * Church of Finland's order on the New calendar, as that Church keeps it; the Orthodox for every other order, and for
 * any reader on the Old calendar, which reckons Pascha by the Julian Paschalion.
 */
export function paschaReckoningFor(order: CourseOrder, style: CourseStyle): PaschaReckoning {
 return order === "finland" && style === "new" ? "western" : "orthodox";
}

/** Pascha for the given year in a reckoning, at noon UTC. */
export function paschaOf(year: number, reckoning: PaschaReckoning = "orthodox"): Date {
 return reckoning === "western" ? westernPascha(year) : orthodoxPascha(year);
}

/**
 * Western (Gregorian) Pascha for the given year, at noon UTC: the date the Orthodox Church of Finland keeps (its own
 * site: "Suomen ortodoksinen kirkko käyttää niin sanottua uutta, eli gregoriaanista kalenteria, joka ajoittaa
 * pääsiäisen useimmiten eri kohtaan"; ort.fi's 2026-04-05, Pascha). The anonymous Gregorian computus.
 */
export function westernPascha(year: number): Date {
 const a = year % 19;
 const b = Math.floor(year / 100);
 const c = year % 100;
 const d = Math.floor(b / 4);
 const e = b % 4;
 const f = Math.floor((b + 8) / 25);
 const g = Math.floor((b - f + 1) / 3);
 const h = (19 * a + b - d - g + 15) % 30;
 const i = Math.floor(c / 4);
 const k = c % 4;
 const l = (32 + 2 * e + 2 * i - h - k) % 7;
 const m = Math.floor((a + 11 * h + 22 * l) / 451);
 const month = Math.floor((h + l - 7 * m + 114) / 31);
 const day = ((h + l - 7 * m + 114) % 31) + 1;
 return new Date(Date.UTC(year, month - 1, day, 12));
}

/**
 * Orthodox Pascha for the given year, as a Date at noon UTC (avoid TZ
 * boundary surprises). Verified against published values for 2020-2030.
 */
export function orthodoxPascha(year: number): Date {
 const a = year % 4;
 const b = year % 7;
 const c = year % 19;
 const d = (19 * c + 15) % 30;
 const e = (2 * a + 4 * b - d + 34) % 7;
 const julianMonth = Math.floor((d + e + 114) / 31); // 3=March, 4=April
 const julianDay = ((d + e + 114) % 31) + 1;
 // Julian-to-Gregorian offset: +13 days for years 1900-2099, +14 from
 // 2100-02-28, +15 from 2200-02-28, etc. Hard-coded for the current
 // window since we only need to be right for "now" + a couple years.
 const julianOffset = year < 2100 ? 13 : year < 2200 ? 14 : 15;
 const julianDate = new Date(Date.UTC(year, julianMonth - 1, julianDay, 12));
 julianDate.setUTCDate(julianDate.getUTCDate() + julianOffset);
 return julianDate;
}
