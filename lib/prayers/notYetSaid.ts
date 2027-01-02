// "These prayers are not in your language yet", over a prayer that is begun from Today or Prayers: said the first time each
// prayer is opened there, in each language, and not again (January 1, 2027). On the prayer's own page it stands under Begin.
//
// On this device, in localStorage. Hook-free, as lib/prayers/english.ts is.

export const NOT_YET_SAID_KEY = "purify:prayers.notYetSaid";

const heard = new Set<() => void>();
/** For a device that keeps nothing: said as long as the page lives. */
const here = new Set<string>();
const name = (locale: string, ruleId: string) => `${locale}/${ruleId}`;

function kept(): string[] {
  try {
    return (window.localStorage.getItem(NOT_YET_SAID_KEY) ?? "").split(" ").filter(Boolean);
  } catch {
    return [];
  }
}

/** Whether a reader in this language has been told it of this prayer. */
export function notYetSaid(locale: string, ruleId: string): boolean {
  const it = name(locale, ruleId);
  return here.has(it) || (typeof window !== "undefined" && kept().includes(it));
}

export function sayNotYet(locale: string, ruleId: string): void {
  if (typeof window === "undefined" || notYetSaid(locale, ruleId)) return;
  const it = name(locale, ruleId);
  here.add(it);
  try {
    window.localStorage.setItem(NOT_YET_SAID_KEY, [...kept(), it].join(" "));
  } catch {
    /* storage refused: it is said as long as the page lives */
  }
  for (const cb of [...heard]) cb();
}

export function onNotYetSaid(cb: () => void): () => void {
  heard.add(cb);
  return () => void heard.delete(cb);
}
