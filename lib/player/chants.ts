import { isStreamed } from "@/lib/chants/media";
import type { ChantIndexRow, ChantIndexVariant } from "@/lib/chants/types";

/**
 * What can play under a prayer (1.7). The owner, 2026-10-15: "allow you to
 * play it while you're praying ... they can choose which chants, and there's
 * like previews ... it previews the best, most popular section". And on
 * 2026-10-16: "Pray with chant" in the prayer rules opens the same library as
 * Chants.
 *
 * Every chant in the library (build 102 note 6, his word of 2026-12-04: "make
 * sure you show all the prayers, not just the prayer rope anthem"). It was the
 * library narrowed to the recordings marked `underPrayer`, which was one chant
 * shown three times, once for each language it is sung in. Now each chant
 * stands once, with its versions to choose between, and the mark only says
 * which version is offered first where the reader's own language has none.
 */
export type PrayerChoice = { chant: ChantIndexRow; variants: ChantIndexVariant[] };

/**
 * Every chant that may play under a prayer, each once, with its versions. A
 * chant whose recordings ship inside the app comes first, since it plays with
 * no signal; streamed ones follow, in the library's order.
 */
export function prayerChoices(index: ChantIndexRow[]): PrayerChoice[] {
  const choices = index.map((chant) => ({ chant, variants: chant.variants })).filter((c) => c.variants.length > 0);
  const bundled = (c: PrayerChoice) => c.variants.some((v) => !isStreamed(v.audio.src));
  return [...choices.filter(bundled), ...choices.filter((c) => !bundled(c))];
}

/**
 * The version a chant plays in under a prayer: the one the reader picked, else
 * one in their own language, else one marked for prayer, else the first.
 */
export function prayerVersion(choice: PrayerChoice, picked: string | undefined, locale: string): ChantIndexVariant {
  const { variants } = choice;
  const own = variants.find((v) => v.language.split("-")[0] === locale.split("-")[0]);
  return variants.find((v) => v.id === picked) ?? own ?? variants.find((v) => v.underPrayer) ?? variants[0];
}

/** One recording's own name in a picker: "<slug>/<variant id>". */
export function choiceId(chant: Pick<ChantIndexRow, "slug">, variant: Pick<ChantIndexVariant, "id">): string {
  return `${chant.slug}/${variant.id}`;
}

/** Read app/chants-index.json, checked loosely: a list of rows with a slug and versions. */
export function readChantIndex(value: unknown): ChantIndexRow[] | null {
  if (!Array.isArray(value)) return null;
  const ok = value.every(
    (r) => r && typeof r === "object" && typeof (r as ChantIndexRow).slug === "string" && Array.isArray((r as ChantIndexRow).variants),
  );
  return ok ? (value as ChantIndexRow[]) : null;
}

let indexPromise: Promise<ChantIndexRow[] | null> | null = null;

/**
 * The library's index, fetched once per session from the file the export
 * writes (a relative address: inside the apps it is in the bundle and needs
 * no signal). A failure is forgotten so the next open tries again.
 */
export function loadChantIndex(): Promise<ChantIndexRow[] | null> {
  if (!indexPromise) {
    indexPromise = fetch("/chants-index.json")
      .then((r) => (r.ok ? r.json() : null))
      .then(readChantIndex)
      .catch(() => null);
    indexPromise.then((rows) => {
      if (!rows) indexPromise = null;
    });
  }
  return indexPromise;
}
