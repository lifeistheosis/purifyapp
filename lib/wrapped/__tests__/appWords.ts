import en from "@/lib/i18n/messages/en.json";

export const WORDS = en as Record<string, string>;
/** The app's own words. A word that is not there is a mistake, and so is one that is given something it does not say. */
export const t = (key: string, vars: Record<string, string | number> = {}): string => {
  const text = WORDS[key];
  if (text === undefined) throw new Error(`no words for ${key}`);
  return text.replace(/\{(\w+)\}/g, (_, name: string) => {
    if (vars[name] === undefined) throw new Error(`${key} waits for ${name}`);
    return String(vars[name]);
  });
};
export const tn = (key: string, count: number, vars?: Record<string, string | number>): string => t(`${key}.${count === 1 ? "one" : "other"}`, { count, ...vars });
