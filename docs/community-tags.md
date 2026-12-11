# Community tags

His word, 2026-12-09: "add a button and call it "Tag". this buttons use will be for you to actually read and implement the suggestion. so i tag community posts. and when we work on purify you tell me which ones you worked on".

## How it works

- **Tag** is in a Community post's ··· menu, under Pin, for the owner alone (`app/api/community/tags` answers nobody else). Tapped, the post is tagged, the menu says Untag, and the post's line says "Tagged" to him alone.
- The tags are one list in `public.site_settings` (key `community_tags`, `lib/community/tags.ts`), newest first, up to 500. No migration.
- A chat reads them with `node scripts/community-tags.mjs`: each open tag with the post's words, its author's public handle, its day and its link. The key is the owner digest's, read-only, held by the cloud environment's proxy (`docs/owner-digest.md`).

## The author is told (2.1)

His word, 2026-12-11: "add a notifier that signifies that the users request has been taken into account (send the user a notification after we tag their post) (this post had been taken into account by Purify)". When he tags a post, its author gets one notice from Purify, in the bell under From Purify and as a push: "Purify has taken your post into account" (`lib/community/notify.ts`, notifyOfTag; the words in all 21 languages). Once a post, however often it is tagged again; never for his own posts; untagging sends nothing. It needs `supabase/migrations/20261211015846_community_tagged_notice.sql` (a new kind, 'tagged', his sign-off on the SQL first), and until that runs the tag is kept and no notice is written. The 1.9 and 2.0 apps never see it: only an inbox that asks with `?inbox=3` (2.1 and the website once main has it) is handed one (`app/api/community/notifications`).

## When we work on Purify

1. Run `node scripts/community-tags.mjs` and read every open tag.
2. Act on each by what it asks, under the same rules as any work: content public domain and verbatim (`docs/editorial-standards.md`), doctrine to the clergy, pricing and legal his, a design drawn and justified for his yes, a fault fixed into the release in hand. A tag that asks a question rather than a change is answered to him, not built. One that cannot be done is said so, with why.
3. When one is done, add it to `docs/community-tags.json`: `{ "post": "<id>", "on": "<YYYY-MM-DD>", "what": "<one plain line>", "commit": "<sha>" }`. By id alone: never a reader's words, name or handle.
4. Tell him which tagged posts were worked on, in a line each.
