# tldraw board scan: Purify planning canvas

Scanned 2026-09-12 from `tldraw.com/f/CUcOpsum-ddGmxUumFHXm`, read live off the
page's `window.editor`. One page, 518 shapes, 37 assets, 50 images.
Canvas extent roughly 40,900 x 26,300 units.

Shape mix: 150 text, 142 geo, 73 line, 69 draw, 50 image, 20 arrow, 13 note,
1 bookmark.

---

## The eight regions

Coordinates are page space, given so you can jump to them.

### 1. Public Domain Missing Content: far top-left, around (-17400, -16300)

The densest research on the board. Four long prose blocks, each a numbered
section, laying out why Purify's corpus has the holes it has.

1. **Chronological and cultural cutoffs.** Schaff's 38-volume ANF/NPNF is the
   engine, and it is a Victorian Anglican/Protestant project that stops long
   before the fall of Byzantium. Missing: Gregory Palamas, Symeon the New
   Theologian, Theodore the Studite, most of John of Damascus on icons,
   Maximos the Confessor, Seraphim of Sarov, Nektarios of Aegina, Paisios of
   Mount Athos, John of Kronstadt.
2. **The modern copyright trap.** Ancient in Greek, protected in English. The
   Philokalia is locked to Faber and Faber via the Palmer/Sherrard/Ware
   translation. The Desert Fathers sayings are locked behind Benedicta Ward.
   The whole liturgical corpus, Octoechos, Triodion, Pentecostarion, and the
   12-volume Menaion, exists in English only in mid-to-late 20th century
   translations. The Simonos Petra Synaxarion likewise.
3. **Editorial filtering inside what Schaff did translate.** Basil's social
   homilies, letters, and Asketikon absent. Gregory of Nyssa's Life of Moses
   and Song of Songs commentary absent. Ephrem and Isaac the Syrian barely
   represented.
4. **Geographic and linguistic disparity.** Pre-Schism Western saints, Benedict,
   Patrick, Gregory the Great, Columba, structurally deferred. And Migne's
   Patrologia Graeca (161 vols) and Latina (221 vols) sit untranslated.

This region is the single most reusable thing on the board. It is effectively
a corpus-gap audit and it belongs in `docs/` as prose, not only as canvas text.

### 2. Release cadence: top middle, around (2100 to 13000, -13300)

Two columns.

| | cadence | date | version |
|---|---|---|---|
| Major Updates | every 2 Fridays | 9/18/2026 | v1.4 |
| Minor Updates | every Friday | 9/25/2026 | v1.5 |

### 3. Purify's Update Hierarchy: center-left, around (-3900, -2800)

A six-category taxonomy with sub-numbering, clearly meant to classify every
patch note.

1. Bugs and maintenance: textual errors, state retention, layout shifts,
   backend performance.
2. New saint additions: biographical profiles, hymnography sync, iconography.
3. Library experience: ambient reading modes, parallel view controls, focus
   typography.
4. Shop additions: catalog drops, checkout UX, storefront UI. Note 4.2 names
   "shipping address verification flows" explicitly.
5. Subscription perks: subscriber content, premium skins, entitlement
   verification.
6. Stats updates: traction milestones, database metric increases.

### 4. Chant and translation matrix: center, around (340 to 3100, -2500 to -1500)

A grid. Rows are chants, columns are languages, cells are import counts.

Rows seen: Psalms 135, Paschal Canon, Gladsome Light, The Trisagion, Agni
Parthene, Cherubic Hymn, Prayer Rope.

Columns seen: Chant (label), English, Greek, Russian, Arabic, French,
Romanian, Serbian, Spanish.

Legend, from the four key boxes at y -1052:
- Section/Column ready to import
- 1 Import/Version Included
- 2 Version/Imports Included
- Import Completed

Read again after de-duplication, the grid is 7 chants by 8 languages, 56
cells. Only the Prayer Rope row carries ✔ marks, three of them, under English,
Arabic and French. Every other cell is a 1 or a 2, meaning queued rather than
done. So one chant of seven is imported, in three languages of eight. A sticky
note at (3387, -1660) says "More Chants Are Needed", which understates it.

One structural defect: the right-hand three columns, Spanish, Romanian and
Serbian, sit 12 to 16 units above the left five on every row, header included.
Row counts match one to one, so nothing is missing, it is a uniform block
misalignment. The fix is a per-row nudge down, and it is scripted in
`docs/tldraw-board-pass2.js`.

An earlier version of this paragraph said the offset was 60 units and that the
Prayer Rope row had no cells in those three columns. Both were wrong. They
came from bucketing rows at 55 units during the scan, which split one row into
two and invented a missing one. Measured directly against each shape's page
bounds, the offset is about 13 and every row has its cells.

### 5. UI Dissection: center-right, around (1450 to 8100, -1500 to -200)

Nine "Desktop Version" sticky notes pinned to screenshots, plus a Footnotes
Color Key at (4370, -555) with three categories: Bug Fixes, New Additions
(Content), UI Change (Visual).

Flagged defects found in the annotations:
- "empty un-optimized space in the UI" at (2819, -648)
- "empty un-optimized space in the UI" at (3319, -221)
- "the title is spilling code (Parsing Error)" at (3366, -341)

That last one is a real rendering bug, not a design note. Worth reproducing.

### 6. Purify's Conversion Funnel: right, around (11800, -2600)

Five stages stacked at x about 16000:
PROMOTION, TRACTION, SHOPS/PREMIUM, CONVERSION, RTNT (retention).
Text extraction finds only these five words here, which is misleading. The
region is mostly images and carries real benchmark numbers. See the study
section at the end of this file.

### 7. Purify's Email Funnel List: bottom right, around (12600, 2800)

Three phases.

- **Phase 1, Shop.** Shop additions (new items), discount drops. Carries its
  own note: "Need more ideas in this section".
- **Phase 2, Content Updates.** Content additions and patch note releases, new
  saints added monthly, monthly email list, weekly email list.
- **Phase 3, Unique Emails Per User.** TOS updates, account news, personalized
  user updates.

### 8. Strays

- Sticky note "Geolocation Caching?" floating alone at (4343, 2307).
- One bookmark shape: `notegpt.io/youtube-transcript-generator`.

---

## Findings

**F1. The chant matrix is duplicated on top of itself.** Dozens of cells
render twice at byte-identical coordinates. Examples: two "1" shapes both at
(2434, -2363), two at (2738, -2363), two at (3043, -2363), and the pattern
repeats down every row from y -2363 to y -1552. "Arabic" appears five times,
twice at (1770, -2487) and twice more at (2074 and 2682, -2500). "Phase 1 |
Shop" exists twice at (11115, 4215). A copy-paste landed a second layer
exactly on the first. It looks fine on screen and it means every count in the
right-hand block of that grid is ambiguous. Fix before trusting the matrix:
select all in that region, then check the shape count against the visible
cell count.

**F2. Major and minor look swapped.** The Major column holds v1.4 on 9/18 and
the Minor column holds v1.5 on 9/25. A minor release that moves 1.4 to 1.5 is
a larger version jump than the major one above it. Either the labels are
reversed or the version numbers are.

**F3. Both dates are in the future, and close.** Today is 9/12/2026. v1.4 is
six days out, v1.5 is thirteen. The fulfillment QA plan written today targets
v1.5, which lines up, but the shop work in Update Hierarchy 4.2, "shipping
address verification flows", is the same work. Do not plan it twice.

**F4. Typos on the canvas.** "majo" at (3765, -12065), likely an abandoned
"major". "sdd" at (7936, 4306). "Emaill" at (11935, 4745). "Phase 3 |  Unique
Emails Per User" has a double space.

**F5. Two prose blocks contain a stray backslash where text appears cut.**
In section 2, "the ultimate \ G.E.H. Palmer", and in section 3, "chose only a
few \". Both read as if a quoted phrase was lost. This may be an artifact of
how the text was extracted rather than damage to the board, so check those two
sentences on the canvas directly before editing.

**F6. WITHDRAWN.** An earlier version of this file said the conversion funnel
was labels with no numbers. That was wrong, and it was wrong because the scan
had only read text shapes. The funnel carries two benchmark charts as images.
See the study below.

**F7. Every arrow on the board is unbound.** All 19 arrow shapes return zero
bindings, meaning none is attached to the shape it points at. (There were 20;
one was an exact duplicate, removed in pass 1.) They are loose strokes that
happen to land near things. Move any box in the funnel or the email diagram
and the arrows stay behind. This is why the board looks like a system but
cannot be rearranged like one.

**Do not script the fix.** Checked directly: every one of the 38 endpoints
falls inside two or more overlapping shapes, so picking a target by proximity
is a coin flip. Binding also re-routes an arrow to its target's edge, so a
wrong guess does not fail quietly, it visibly rearranges the funnel. This one
has to be done by hand, dragging each arrow from shape edge to shape edge.

**F8. The chant matrix has a second, offset layer, not just exact dupes.**
Separate from F1. Four "Arabic" column headers sit stranded underneath
French, Spanish, Romanian and Serbian, left over from a copy-paste that made
the new columns. Fourteen more cell values are stacked a few pixels apart.
These do not match on coordinates, so an exact-duplicate sweep misses them.

**F9. Two chant cells hold contradictory values.** Paschal Canon in English
holds both a 1 and a 2. Psalms 135 in Greek holds both a 1 and a 2. Under the
legend those mean "1 import included" and "2 versions included", which cannot
both be true of one cell. Not auto-fixable, and left alone.

---

## Study: what the funnel region actually contains

Read at 21% zoom over the region x 12800 to 20200, y -900 to 1500. Text
extraction had found only five words here, so this needed eyes.

It is a complete go-to-market diagram, and it is the most finished thing on
the board.

**Traffic sources across the top.** Screenshots of the live App Store listing
and the Google Play listing for Purify Orthodox Hub, plus a social profile
card showing the account, the member count, and purifyapp.net with Theology,
Orthodoxy and Catholicism tags.

**The store rail on the left.** A full screenshot of the EIKON shop page,
dark theme, with a "Ready to Ship" row of three products: a Three-Bar
Orthodox Symmetric Neck Cross, a Prayer Rope with Cross, and a 33-Knot
Orthodox Prayer Rope. Apple and Android logos sit beside it, feeding a box
labelled Shop.

**The funnel itself**, drawn as a grey inverted triangle, five bands top to
bottom: PROMOTION, TRACTION, SHOPS/PREMIUM, CONVERSION, RTNT. Its output on
the right is a green "Plus Activated" state.

**Two benchmark charts underneath**, and these are the numbers.

*Freemium Conversion Benchmarks for Faith and Wellness Apps*, a bar chart with
error bars:

| stage | benchmark band |
|---|---|
| Download to Trial | 3 to 5 percent |
| Trial to Paid | 35 to 55 percent |
| Overall Install to Paid | 1 to 2 percent |

*User Retention Decay Curves*, a two-series line chart over Day 1, Day 7 and
Day 30, retention on the y axis topping out near 35 percent at Day 1 and
decaying toward the floor by Day 30. Two series, one tracking a typical app
and one a high performer.

These are industry benchmarks, not Purify's own measurements. The board does
not carry a single actual Purify number anywhere. Set against what is known,
lifetime revenue of $24.98 and one shop order to date, the
useful reading is that the 1 to 2 percent install-to-paid band is the target
to instrument toward, and nothing on the board yet measures against it.

**The gap this exposes.** The funnel names RTNT, retention, as its final
stage and pairs it with a retention decay chart, but Purify has no retention
instrumentation described anywhere in the repo. The diagram is a plan for a
measurement system that does not exist.

---

## What is worth lifting off the canvas

In priority order.

1. Region 1, the corpus gap audit, into `docs/editorial-*` as prose. It is
   research that exists nowhere in the repo and it directly governs what may
   be shipped under the verbatim public-domain rule.
2. Region 3, the update hierarchy, into the patch-notes tooling as the
   category vocabulary. It is already a clean taxonomy.
3. Region 4, the chant matrix, into a tracked table, after F1 is resolved.
4. Region 5's "title is spilling code (Parsing Error)" into the bug list.
