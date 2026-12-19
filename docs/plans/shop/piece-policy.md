# One paragraph of the shipping policy for each piece (2026-12-19, built for his yes)

His word, relayed by the overseer: "build the one-paragraph policy per piece (with a link to the whole policy) on the
branch, live only at his yes". The overseer had found the tassel prayer rope's page saying "Ready to ship items
normally dispatch within 1-2 business days" beside "Arrives about Dec 31 to Jan 18": the store's shipping policy covers
both kinds of piece, and every page showed it whole.

What it does (`lib/shop/policyFor.ts`, drawn in `components/shop/ProductDetailClient.tsx`):
- **The piece's own paragraph**: a special order shows the policy's **Special order** paragraph, a piece in hand its
  **Ready to ship** one; a paragraph that names neither stays on every piece. His words are chosen, never rewritten.
- **A piece that cannot be ordered now** (coming soon, out of stock) keeps only the paragraphs for all.
- **A policy that names neither kind** (another store's) shows whole, as before.
- **The whole policy one tap away**: "The full shipping and returns policy", to EIKON's Shipping & Returns page
  (`/shop/policies`).

Drawn on the tassel rope's own page at phone width (`piece-policy/mock.mjs`, `img/tassel-rope.jpg`): the special
order's paragraph, no 1-2 business days, the link; checkMock passes every rule. Held by
`lib/shop/__tests__/policyFor.test.ts` (6), read against the store's own policy text.

Live only at his yes, in the day's one push.
