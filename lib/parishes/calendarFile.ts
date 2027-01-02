// The day and the hour of an invitation for the phone's own calendar (N28). On an Android phone it is a link that opens
// Google's calendar with the day written in, since a file made by a page is lost in many of the browsers a message opens in.
// Everywhere else it is a small file in the form every calendar reads (RFC 5545), made on the phone itself. Its hours have
// no time zone, which both mean as "by the clock where you are": whoever is invited goes to a church near them.

import { addDays } from "@/lib/start/liturgyPlan";

import { placeLine, type Invitation } from "./come";

/** How long the Liturgy is set down for. The guide says about an hour and a half. */
const LASTS = 90;

const escaped = (text: string): string => text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** A line has 75 bytes at the most; what is over goes on in the next, after one space. Never cut inside a letter. */
function folded(line: string): string {
  const size = (text: string) => new TextEncoder().encode(text).length;
  const out: string[] = [];
  let now = "";
  for (const letter of line) {
    if (size(now) + size(letter) > (out.length ? 74 : 75)) {
      out.push(now);
      now = "";
    }
    now += letter;
  }
  return [...out, now].join("\r\n ");
}

const stamp = (day: string, minutes: number): string => {
  const on = addDays(day, Math.floor(minutes / 1440)).replace(/-/g, "");
  const at = minutes % 1440;
  return `${on}T${String(Math.floor(at / 60)).padStart(2, "0")}${String(at % 60).padStart(2, "0")}00`;
};

/** When it begins and ends, as both forms write it. */
function span(i: Invitation): [string, string] {
  const [h, m] = i.hour.split(":").map(Number);
  return [stamp(i.day, h * 60 + m), stamp(i.day, h * 60 + m + LASTS)];
}

/** Google's calendar with the day written in, to be saved there by the one who taps it. */
export function calendarLink(i: Invitation, { title, note }: { title: string; note: string }): string {
  const asked = new URLSearchParams({ action: "TEMPLATE", text: title, dates: span(i).join("/"), location: placeLine(i), details: note });
  return `https://calendar.google.com/calendar/render?${asked}`;
}

/** The file's words. `made` is now, by the clock of the world, as the form asks. */
export function calendarFile(i: Invitation, { title, note, made }: { title: string; note: string; made: Date }): string {
  const [from, to] = span(i);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Purify//Come with me//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${i.day.replace(/-/g, "")}-${i.hour.replace(":", "")}-invitation@purifyapp.net`,
    `DTSTAMP:${made.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "")}`,
    `DTSTART:${from}`,
    `DTEND:${to}`,
    `SUMMARY:${escaped(title)}`,
    `LOCATION:${escaped(placeLine(i))}`,
    `DESCRIPTION:${escaped(note)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(folded)
    .join("\r\n")
    .concat("\r\n");
}
