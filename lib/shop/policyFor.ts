import type { ShopInventoryStatus } from "./types";

/**
 * The store's shipping policy, as much of it as one piece needs (his yes, 2026-12-19, relayed by the overseer: "build
 * the one-paragraph policy per piece, with a link to the whole policy"). The overseer found the tassel prayer rope's
 * page saying "Ready to ship items normally dispatch within 1-2 business days" beside "Arrives about Dec 31 to Jan 18":
 * the policy covers both kinds of piece, and every page showed it whole, so a special order also read the promise made
 * for a piece in hand.
 *
 * The policy is the store's own words and stays them: its paragraphs are only chosen, never rewritten. A paragraph that
 * opens with **Ready to ship** is for a piece in hand, one that opens with **Special order** for a piece ordered from
 * the supplier, and every other paragraph is for all. A piece keeps the paragraphs of its own kind and those for all; a
 * piece that cannot be ordered now (coming soon, out of stock) keeps those for all. A policy with neither kind named is
 * shown whole. The whole policy is one tap away (/shop/policies). Pure.
 */

type Kind = "ready" | "special" | "all";

const KIND_OF = (paragraph: string): Kind =>
  /^\s*\*\*\s*ready to ship\s*\*\*/i.test(paragraph) ? "ready" : /^\s*\*\*\s*special[ -]order\s*\*\*/i.test(paragraph) ? "special" : "all";

export function policyForPiece(md: string, status: ShopInventoryStatus): { text: string; trimmed: boolean } {
  const paragraphs = md
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const kinds = paragraphs.map(KIND_OF);
  if (!kinds.some((k) => k !== "all")) return { text: md.trim(), trimmed: false };
  const own: Kind | null = status === "ready_to_ship" ? "ready" : status === "special_order" ? "special" : null;
  const kept = paragraphs.filter((_, i) => kinds[i] === "all" || kinds[i] === own);
  return { text: kept.join("\n\n"), trimmed: kept.length < paragraphs.length };
}

/** Where the whole policy is: EIKON's Shipping & Returns page. */
export const WHOLE_POLICY_HREF = "/shop/policies";
