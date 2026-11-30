# The calendar, clean and self-filling (admin, 2026-11-30)

His words, 2026-11-30: "I also want a calendar, right? A custom calendar for us. And I want the calendar to honestly be like look super clean, super minimalist. And I want it to be organic, live, self-updating calendar. And I want that calendar to send notifications also with, and I also want it to send me notices also on my email." His yes to the plan: "Sure".

Status: **his yes, 2026-11-30** (to the website in that day's silent push). Drawn (pictures in `calendar/`, made from the real component on sample December days: `components/admin/calendar/MonthCalendar.tsx`, `app/admin/calendar-preview`), and **built on the branch at his "start Working on that" (2026-11-30), held from main for his yes on the drawing.**

What is built: the Calendar tab opens on **Month** (`components/admin/calendar/PlanMonth.tsx`), with the week board kept as **Week** and Results as they were. The month reads the planner's own feed (`/api/admin/planner`: nothing new read or stored) every minute while in view, adds the Church's great feasts from the shop's list (`lib/shop/feasts.ts`), opens a thing in the week board's own sheet, and adds one with the + on a day. **Reminders:** the morning brief gains a "Tomorrow" part for tomorrow's release step, box or his own item (`isBigThing`, `lib/admin/planner.ts`), and when the brief goes, his phone gets one line: "Today: ... Tomorrow: ..." (`todayPush`, `lib/admin/briefToday.ts`), and nothing on a day with nothing due. Tests: `lib/admin/__tests__/calendarMonth.test.ts`, `ownerBriefSend.test.ts`.

## What it is, and why each choice

- **One month, phone first.** The month's name, two arrows, the week's letters, the days. A small mark under a day for each thing on it, three at most; a thing done is a ring. Today is held in ink; the chosen day has a fine ring. Tapping a day opens it under the month: its things, each with what kind it is. *Why:* the whole month in one look, with nothing to read until he asks.
- **On a computer** the days name their first two things instead of marking them (each thing once), and the chosen day stands beside the month.
- **No colours of their own.** The admin's own ink, in its dark and light themes; the kind of a thing is a word ("Release", "Money", "Yours"), not a colour to learn. `checkMock` passes on the phone views, the month and a chosen day.
- **The upgrade, not a second calendar.** It takes the place of the Calendar tab's plan view; the measured days stay where they are.

## What fills it (self-updating)

Purify's routine as the planner already makes it and ticks it when the work is done (`lib/admin/planner.ts`, `plannerEvidence.ts`); the release's days; the EIKON Box months (`eikon_drops`); campaigns; money dates (the gift, the goal of 28 February, Supabase's deadline); the Church's feasts from the app's own calendar; and his own items (`admin_tasks`), added with the + on a day. It reads again while open, as the admin's other live pages do.

## Reminders

- **On his phone:** a notification the morning something is due, and the day before a big one (a release step, money, a deadline), through the owner's alerts that already reach his phone (`lib/admin/ownerAlert.ts`).
- **By email:** today's and tomorrow's things in his morning email, so no extra mail.

## Cost

No paid tools and no database change; chat time only.
