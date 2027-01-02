import { describe, expect, it } from "vitest";

// Plain ESM, no types, deliberately the SAME module the CLI runs. Two copies of
// these rules would drift, and the copy that drifts is always the one in CI.
import { audit, isPluralVariant } from "../../../scripts/i18n-audit.mjs";
import { waitingParts } from "../../../scripts/lib/waiting-words.mjs";
import en from "../messages/en.json";

/**
 * The catalogs are filled in by translation passes, and a translation pass is
 * the exact edit that looks right and is not.
 *
 * Nothing else in this repo catches it. A dropped `{count}` is a valid string,
 * a stale key is a valid key, an empty value is valid JSON, and none of the
 * three is a type error. They surface as a reader in Belgrade seeing the word
 * "undefined", or a blank tab label, which is how `nav.you` sat empty in
 * Spanish while every other locale had it.
 *
 * So the same audit the CLI runs is a test. scripts/i18n-audit.mjs holds the
 * rules and the reasoning, including why CLDR plural variants are NOT stale
 * keys even though en.json will never contain them.
 */

type Finding = { kind: string; key?: string; detail?: unknown };
type Result = {
  code: string;
  errors: Finding[];
  warnings: Finding[];
  missingKeys: string[];
  translated: number;
  total: number;
};

const { results, fatal } = audit() as { results: Result[]; fatal: string | null };

/** Only testers see these, in English: what a card says while testing, a test build's choice of whose Wrapped to play, and its look at Plus as a member. */
const ENGLISH_ONLY = ["testers.", "wrappedNew.try.", "plusNew.asNew"];

/** New parts, in English alone until Admin's chat has put them into the other twenty (lib/i18n/waiting/README.md). A store build is refused while there is one. */
const WAITING = waitingParts();

/**
 * Whether a language can do without this line. A plural form is owed only where the language has it: "1 piece" and
 * "2 pieces" are one form in Indonesian, so its `.one` would never be read.
 */
function mayBeMissing(code: string, key: string): boolean {
  if (ENGLISH_ONLY.some((part) => key.startsWith(part))) return true;
  if (WAITING.some((part) => key.startsWith(`${part}.`))) return true;
  if (!isPluralVariant(key, en)) return false;
  const form = key.slice(key.lastIndexOf(".") + 1) as Intl.LDMLPluralRule;
  return !new Intl.PluralRules(code).resolvedOptions().pluralCategories.includes(form);
}

describe("message catalogs", () => {
  it("all parse", () => {
    // Reported first and on its own: a catalog that will not parse takes the
    // app down at import, and every other assertion below is noise until it does.
    expect(fatal).toBeNull();
    const unparsed = results.filter((r) => r.errors.some((e) => e.kind === "parse"));
    expect(unparsed.map((r) => r.code)).toEqual([]);
  });

  it("carry no structural errors", () => {
    const broken = results
      .filter((r) => r.errors.length)
      .map((r) => `${r.code}: ${r.errors.map((e) => `${e.kind} ${e.key ?? ""}`).join(", ")}`);
    expect(broken).toEqual([]);
  });

  it("never lose a placeholder", () => {
    // Called out separately from the blanket check above because this is the
    // one that reaches a reader as literal braces or a missing number.
    const bad = results.flatMap((r) =>
      r.errors.filter((e) => e.kind === "placeholder").map((e) => `${r.code} ${e.key}`),
    );
    expect(bad).toEqual([]);
  });

  it("hold no empty values", () => {
    const empty = results.flatMap((r) =>
      r.errors.filter((e) => e.kind === "empty").map((e) => `${r.code} ${e.key}`),
    );
    expect(empty).toEqual([]);
  });

  it("hold no em dashes, in any language", () => {
    // Standing rule, and a translation pass is where they arrive: most engines
    // emit them freely and no reviewer reading Georgian will notice.
    const dashes = results.flatMap((r) =>
      r.errors.filter((e) => e.kind === "em-dash").map((e) => `${r.code} ${e.key}`),
    );
    expect(dashes).toEqual([]);
  });

  it("carry every line English has, in every language", () => {
    // A new line goes into all 21 catalogs in the same commit (.claude/rules/design.md). The app falls back to English
    // without a word, so 178 lines of December stood in English in twenty languages before anyone saw it.
    const missing = results
      .filter((r) => r.code !== "en")
      .flatMap((r) => r.missingKeys.filter((key) => !mayBeMissing(r.code, key)).map((key) => `${r.code} ${key}`));
    expect(missing).toEqual([]);
  });

  it("lets only a part that is there wait for its languages", () => {
    // A file left over in lib/i18n/waiting/, or one misnamed, would hold the next store build back for nothing.
    expect(WAITING.filter((part) => !Object.keys(en).some((key) => key.startsWith(`${part}.`)))).toEqual([]);
  });

  it("keeps English complete, since every other catalog is measured against it", () => {
    const en = results.find((r) => r.code === "en");
    expect(en).toBeDefined();
    expect(en!.errors).toEqual([]);
  });
});
