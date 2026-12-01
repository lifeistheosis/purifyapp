// Whose words the Bible's commentary may show: saints the Eastern Orthodox
// Church venerates. One list, read by every hand that writes the rail
// (scripts/apply-eo-saints-only.mjs, scripts/audit-author-veneration.mjs,
// scripts/ingest-catena-aurea.mjs) and held by
// lib/bible/__tests__/saintsOnlyRail.test.ts, so a new ingest cannot bring
// another voice back.
//
// The rule is from 2026-11-17 (scripts/apply-eo-saints-only.mjs says why).
// Its list lived in that script alone, and the Golden Chain's volumes on Luke
// and John (2.0, 2026-11-30) were ingested without it: 837 notes of Origen,
// Alcuin, Eusebius, the Gloss and others came back into the rail. His word of
// 2026-12-01 restated it: "public domain commentaries in English ... for
// eastern orthodox canonical saints".
//
// Western Fathers from before the schism are kept where the Orthodox calendar
// keeps them. St Isidore of Pelusium, St Epiphanius of Salamis and St
// Dionysius of Alexandria joined on 2026-12-01: saints of the calendar
// (February 4, May 12, October 5) whom the Golden Chain quotes on Luke and
// John, and whom the first list had no reason to name.

/** Venerated as saints in the Eastern Orthodox Church, as the rail names them. */
export const VENERATED: ReadonlySet<string> = new Set([
  "St. John Chrysostom",
  "St. Augustine",
  "St. Augustine of Hippo",
  "St. Jerome",
  "St. Bede",
  "St. Gregory the Great",
  "St. Gregory of Nyssa",
  "St. Gregory the Theologian",
  "St. Basil the Great",
  "St. Cyril of Alexandria",
  "St. Ambrose",
  "St. Hilary of Poitiers",
  "St. Isidore of Seville",
  "St. Cyprian of Carthage",
  "St. Peter Chrysologus",
  "St. John Cassian",
  "St. John of Damascus",
  "St. Maximus the Confessor",
  "St. Athanasius the Great",
  "St. Leo the Great",
  "St. Victorinus of Pettau",
  "Blessed Theophylact",
  "St. Irenaeus of Lyons",
  "St. Ignatius of Antioch",
  "St. Isidore of Pelusium",
  "St. Epiphanius of Salamis",
  "St. Dionysius of Alexandria",
  // 2.0, the Fathers' exegesis from the Ante-Nicene volumes (scripts/lib/fathers-fragments.mjs).
  "St. Hippolytus of Rome",
  "St. Gregory the Wonderworker",
  "St. Justin Martyr",
  "St. Methodius of Olympus",
  "St. Ephrem the Syrian",
]);

/**
 * One deliberate exception (scripts/apply-eo-saints-only.mjs): the Corpus
 * Areopagiticum, pseudonymous and known to be, which St Maximus and St
 * Gregory Palamas quote as authority.
 */
export const KEPT_ANYWAY: ReadonlySet<string> = new Set(["Pseudo-Dionysius the Areopagite"]);

/** Whether a note by `author` may stand in the rail. */
export function inRail(author: string): boolean {
  return VENERATED.has(author) || KEPT_ANYWAY.has(author);
}
