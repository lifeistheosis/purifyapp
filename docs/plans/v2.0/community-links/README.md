# Community: links in staff's words, and Pin for moderators (2026-12-08)

His words, 2026-12-08: "add a pin button for me (ensure only moderators and owners can have this)", and then "allow links from moderators and owner to be clickable in the messages".

## Pin (built, on the branch)

- Pin and Unpin in a post's ⋯ menu, shown to staff alone (the team and Moderator badges, and admin accounts: the same people who moderate), never on the day's feast thread.
- The server is the door: they are moderation actions (`pin_post`, `unpin_post` in `lib/community/moderation.ts`), and the moderation route refuses anyone who is not a moderator before any action runs.
- The rules live once, in `lib/community/pinning.server.ts`, for the admin panel and the menu alike: at most three pinned, a visible post only, the feast thread not counted. Every pin lands in the moderation log with who did it.
- The words in all 21 languages. Tests: `lib/community/__tests__/pinServer.test.ts`.

## Links in staff's words (built, on the branch)

- A web address (http or https only) in a post or reply written by staff is drawn as a link, underlined. An address on purifyapp.net opens inside Purify by its path; any other opens outside it. A reader's words stay plain text, as before.
- Who counts as staff is the server's word, never the text's: the feed may not know who wrote a post (it never reads user_id), so the answer is a boolean kept on the row by trigger, `author_staff`, as `author_verified` is for the verified tick.
- Today, with no database change: the owner's posts carry working links, by `author_verified` (his account is verified).
- With the database change: moderators' and the team's posts, and every staff reply, too. The feed and the replies route already read `author_staff` and fall back without it.
- Tests: `lib/community/__tests__/links.test.ts`.

## Live

On the website since main `d6dc81a66` (2026-12-08, 20:34 UTC), at his word ("make it live"): Pin in a post's menu for moderators and the owner, and the owner's links. Checked on the live site by the trailer chat the same minute: the feed answers 200, its three posts with a web address are the verified owner's, and each is drawn as an underlined link that opens /whats-new inside Purify in a phone-sized browser, with no page error. The 2.0 apps draw a post's words with MentionText alone and take no code from the website, so links cannot be tapped there before a new build; a reader can hold a post and Copy. Moderators' links wait for the database change below.

## The database change (waits for his yes)

`community_author_staff.sql` here. It adds one boolean, `author_staff`, to `community_posts` and `community_post_replies`; stamps it on every new post and reply; restamps a person's words when a badge is given or taken or a verification decided, so a moderator who steps down stops carrying links at once; and fills in what is already written. It never exposes who wrote what, and it is safe to run twice.

It is kept out of `supabase/migrations/` on purpose: anything in that folder runs on the live database when the branch reaches main (AGENTS.md), and this needs his yes on the SQL first. At his yes:

1. Copy it to `supabase/migrations/<fresh 14-digit UTC time>_community_author_staff.sql` (`date -u +%Y%m%d%H%M%S`), so it sorts after every file there.
2. Typecheck, the unit suite (`lib/supabase/__tests__/migrationVersions.test.ts` checks the name).
3. The website at his word; the push runs it. Then probe, as the file's header says.

## Pictures (sample posts on the real Community page)

In the session: the ⋯ menu as a moderator sees it, with Pin; a post just pinned, with its Announcement label; the owner's post with its link underlined beside a reader's plain one.
