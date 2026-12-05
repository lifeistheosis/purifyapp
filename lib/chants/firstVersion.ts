import type { ChantIndexVariant } from "@/lib/chants/types";

/** The version a reader is offered first: one in their own language, else the first. */
export function firstVersion<V extends Pick<ChantIndexVariant, "language">>(variants: V[], locale: string): V {
  return variants.find((v) => v.language.split("-")[0] === locale.split("-")[0]) ?? variants[0];
}
