# Board review: section by section

Written 2026-09-12 after a full scan and a visual pass over every region of
`tldraw.com/f/CUcOpsum-ddGmxUumFHXm`. Grades are out of 10 and they are
graded against what the section is trying to be, not against each other.

Summary table first, reasoning after.

| # | Section | Grade | One line |
|---|---|---|---|
| 1 | Public Domain gap research | 9 | Original, correct, and legally load-bearing |
| 2 | UI Dissection | 8 | Real method, barely applied |
| 3 | Update Hierarchy | 8 | Clean taxonomy, no priority |
| 4 | Conversion Funnel | 7 | Real strategy, all borrowed numbers |
| 5 | Chant matrix | 6 | Right shape, sloppy build, bleak data |
| 6 | Email Funnel | 4 | A stub with a copy-paste error in it |
| 7 | Release cadence | 3 | Contradicts itself |
| 8 | Strays | n/a | Two orphans |

---

## 1. Public Domain gap research: 9/10

Four prose blocks, far top-left.

**What works.** This is the strongest thinking on the board and it is not
close. Most people asking "why is our corpus thin" answer with "we need more
content". You answered with the actual mechanism: Schaff's 38-volume series is
the engine, it was a Victorian Anglican project, and its editorial choices are
now silently shaping what an Orthodox app in 2026 can show. That is a real
causal chain, and it explains the gaps rather than listing them.

Section 2 is the sharpest. Separating "public domain in Greek" from "public
domain in English" is the distinction that actually governs what you may ship.
Knowing the Philokalia is locked to Faber via the Palmer, Sherrard and Ware
translation, and that the Desert Fathers sayings are behind Benedicta Ward, is
the difference between a content plan and a takedown notice. Section 4's point
about Migne, 382 volumes sitting untranslated, correctly reframes the problem
from "lost" to "never rendered into English".

**What is missing.** It is a diagnosis with no procurement plan attached. For
each gap there is an obvious next question you did not write down: commission a
fresh translation, license the modern one, or find an older public domain
edition. Those are different budgets and different timelines. Right now the
research proves you cannot ship the Philokalia but says nothing about what you
do instead.

**To reach 10.** Add a fourth column to each item: what it would cost to
unblock. Even a rough band. Then it stops being an audit and becomes a
roadmap.

---

## 2. UI Dissection: 8/10

Seventeen screenshots hung on a line tree, center-right.

**What works.** More rigorous than it first looks, and I underrated it in my
first pass. You built an annotation system, not just a screenshot dump: a
Footnotes Color Key defining three finding types, Bug Fixes in red, New
Additions in green, UI Change in blue, and the annotations on the screens
actually use those colors correctly. Red on "the title is spilling code
(Parsing Error)", blue on the two "empty un-optimized space" callouts. A
consistent taxonomy applied consistently is rare on a whiteboard.

The tree structure is also right. Screens hang off a root node by connector
lines with route labels underneath, so it doubles as a sitemap. Finding that
a title renders raw code is a genuine production bug caught by looking rather
than by testing.

**What is broken.** The system is set up and then barely used. Three
annotations across seventeen screenshots. The green category, New Additions,
has zero instances anywhere. You built a scoring rubric and scored three
things.

Second, every sticky note says "Desktop Version", eight of them. Checking the
image dimensions confirms it: the tall screenshots are full-page desktop
scroll captures at 1680 wide, not mobile viewports. So there is no mobile
column at all, on a product whose users are overwhelmingly on phones. The
native app is the main surface and it is unexamined here.

**To reach 10.** Annotate the other fourteen screens, and duplicate the whole
tree for mobile.

---

## 3. Update Hierarchy: 8/10

Six numbered categories, center-left.

**What works.** Genuinely well-formed. Six top-level categories, each with
three sub-items, numbered 1.1 through 6.2. The granularity is correct: fine
enough to classify any real patch note, coarse enough that you will not argue
about which bucket something goes in. Category 1 correctly separates textual
errors from state retention from layout shifts from backend, which are four
different teams' worth of work in a real org and four different fix patterns
in yours.

It is also immediately usable. This could become the category vocabulary in
the patch-notes admin tab today with no further design.

**What is missing.** It classifies but never prioritizes. There is no owner,
no effort estimate, and no ordering. Six categories presented as equals when
they are plainly not: category 1 is maintenance debt, category 5 is the only
one that touches revenue. Nothing on the board says which to do first.

Also worth noting, item 4.2 already names "shipping address verification
flows". That is the same work as the fulfillment plan written today. The board
knew about it before the plan did, which is a point in the board's favour and
a warning about planning the same thing twice.

**To reach 10.** Add a priority column and an owner. Mark which categories
are revenue-bearing.

---

## 4. Conversion Funnel: 7/10

Store listings, shop, funnel graphic and two charts, right side.

**What works.** Better than I credited on first pass, because the text scan
found only five words here and the substance is all in images. It assembles
the real go-to-market picture in one frame: live App Store and Play listings,
a social profile, the actual EIKON shop page with three Ready to Ship
products, Apple and Android as channels, the five-stage funnel, and a green
Plus Activated end state. That is the whole acquisition path in one view,
which is genuinely useful.

The two benchmark charts are the best part. Download to trial at 3 to 5
percent, trial to paid at 35 to 55 percent, install to paid at 1 to 2 percent.
Those bands are correct for the faith and wellness category, and having them
written down means you can tell a bad result from a normal one.

**What is broken.** Every number on it is borrowed. There is not one Purify
measurement anywhere in the region. Set against lifetime revenue of $24.98 and
one shop order to date, the funnel is a picture of someone
else's business.

Worse, the last stage is RTNT, retention, paired with a retention decay chart,
and Purify has no retention instrumentation. The diagram specifies a
measurement system that does not exist. That is the single most actionable
gap on the whole board.

**To reach 10.** Put one real number under each stage, even a bad one. A
funnel with honest zeros is more useful than a funnel with industry averages.

---

## 5. Chant matrix: 6/10

Seven chants by eight languages, center.

**What works.** The instinct is exactly right. A chant by language grid is
precisely how you track a translation and import effort, and the legend is
well designed: ready to import, one version included, two versions included,
completed. Four states is the right number.

**What is broken, in three ways.**

First, construction. It was built by copy-pasting columns and never cleaning
up. That left 63 exact duplicate shapes, four stale "Arabic" headers stranded
underneath French, Spanish, Romanian and Serbian, and fourteen cell values
stacked on top of each other. Fixed today, but it means every count in it was
unreliable until now.

Second, alignment. The right three columns sit 12 to 16 units above the left
five on every row, header included. Row counts match one to one, so it is a
block misalignment rather than a missing row, and the fix is a per-row nudge.
Scripted in `docs/tldraw-board-pass2.js`.

Third, and this is not a drawing problem: the data is bleak. Fifty-six cells.
Three checkmarks, all on the Prayer Rope row, in English, Arabic and French.
One chant of seven, in three languages of eight. Your own sticky note says
"More Chants Are Needed" and that badly understates it. Ninety-five percent of
this grid is unstarted.

**To reach 10.** Fix the register, resolve the two contradictory cells, and
then treat the grid as a burndown with a date on it.

---

## 6. Email Funnel: 4/10

Three phases with funnel graphics, bottom right.

**What works.** The three-phase split is a sane skeleton. Shop promotions,
content updates, then per-user transactional mail is a reasonable order of
operations, and Phase 3 correctly identifies that TOS updates and account news
are a different class of message than marketing.

**What is broken.** It is a stub wearing a diagram's clothes.

The funnel graphics are decorative. The same inverted-triangle art is repeated
three times with no stage labels inside any of them. They carry no
information; they are there because a funnel looks like strategy.

Phase 1 contains a copy-paste error that survived to today. Its header says
"Phase 1 | Shop" but its body opens "Content Updates as in:", which is Phase
2's lead-in. The body then correctly lists shop additions and discount drops,
so only the label is wrong, but it means the section was duplicated from
Phase 2 and half-edited.

Phase 1 also literally reads "Need more ideas in this section", which is an
honest note and also an admission that the section is not done.

Nothing here names a cadence, a trigger, a list size, a segment, or an email
service provider. It is three titles and a wish.

**To reach 10.** Pick a provider, define the trigger for each phase, and
write one actual subject line per phase.

---

## 7. Release cadence: 3/10

Two columns, top middle. The weakest section on the board.

**What is broken.** It contradicts itself. The Major Updates column holds v1.4
on 9/18/2026. The Minor Updates column holds v1.5 on 9/25/2026. So the release
labelled minor is a larger version increment than the one labelled major.
Either the column headers are swapped or the version numbers are, and there is
no way to tell from the board which.

The cadences are also stated but not reconciled. Major every two Fridays,
minor every Friday. That schedule implies a major and a minor land on the same
Friday every other week, and nothing says what happens then.

Neither release has a scope attached. Two dates and two version strings, both
now days away, with no list of what ships in either. Visually it is two large
cards with big type, which is presentation, not planning.

**To reach 10.** Fix the label or the numbers, then hang the Update Hierarchy
categories under each date so the releases have contents.

---

## 8. Strays

A "Geolocation Caching?" sticky floating alone at (4343, 2307), and a bookmark
to a YouTube transcript generator. Neither connects to anything. The
geolocation note is probably a real idea that deserves a home in the Update
Hierarchy under 1.4, backend performance.

---

## Three patterns across the whole board

**You diagnose far better than you sequence.** Every strong section on this
board is an analysis. Every weak section is a plan. The corpus research, the
UI dissection and the update hierarchy all name their problem precisely. The
release cadence and the email funnel, which are the two sections whose only
job is to say what happens when, are the two lowest grades. This is a
consistent shape and it is worth knowing about yourself.

**The board contains no Purify numbers.** Industry benchmarks, yes. Counts of
imports, yes. But not one measurement of the actual product: no installs, no
retention, no conversion, no revenue. With lifetime revenue at $24.98, the
distance between what is drawn here and what is measured is the entire
problem. Every strategic section is reasoning about a business that has not
been instrumented.

**Nothing is bound.** All twenty arrows on this canvas are attached to
nothing, and the connector lines are loose too. Move any box and its
relationships stay behind. The board looks like a system and cannot be
rearranged as one. That is a small technical fact and also a fair metaphor for
the board's main weakness: the regions are adjacent rather than connected.

## Overall

**7/10 as a thinking artifact. 4/10 as an executable plan.**

The raw material is unusually good. Two sections, the corpus research and the
update hierarchy, could be lifted into the repo today and would improve it.
What the board lacks is an owner, an order, and a single honest number.
