# December 29: the apps 1.9 and 2.0 against 2.1's website

Read by a checker on 2026-12-26, 04:24 to 05:04 UTC (`date -u`), from the code and by running parts of it. The branch at **`f017fc98f`**, against the two apps in readers' hands: 1.9, cut from `6700c2e6` (Android 101, iOS 39), and 2.0, cut from `39cdaf15` (Android 111, iOS 40).

**Verdict: it can go up. 1.9 and 2.0 keep working on every route they call, and nothing the push adds breaks them; seven small faults stand below, most of them live already.**

Before a file, `19:`, `20:` and `21:` mean the code at `6700c2e6`, `39cdaf15` and `f017fc98f`.

## What the day adds for them

The live website was `c7999b53c` while this was read (it says so on its own page), and the commit read here stands on it. So most of the changed routes are live, and both apps meet them today. New on the day:

- **The shop's four catalogue routes** answer from one file, `21:lib/shop/answers.server.ts:65`. The code was moved, not changed: the same fields, statuses, cache times and CORS.
- **The board message** waits for its own day (`21:lib/packs/server.ts:52`), and the packs say they were made by 2.1, which both apps accept (`19:lib/packs/types.ts:356`, `20:lib/packs/types.ts:356`: only a website older than the app is refused).
- No SQL, nothing changed in the phone notifications, and no file gone from `public/` since 1.9.

A small push of December 26 (`7d9bcae92`, on `main` and building when this was closed) takes one part of it live earlier, in the same code as read here: the Sunday after the Nativity in the calendar (`21:lib/calendar/orthodox.ts:565`). It opens Community's thread on January 10 for the Old Calendar, which only 2.0 is sent. It has no page, and 2.0 then draws no link (`20:components/community/FeastPlate.tsx:48`).

## The reader's routes

Both apps ask every route here. "Since 1.9" means that the route's file is the same since 2.0.

| Route | Asked by | What changed | Still works | It rests on |
|---|---|---|---|---|
| `/api/app/release` | both | Names each store's own version, never the website's 2.1 | yes, with fault 3 on January 1 | `19:lib/appUpdate/check.ts:60`, `20:lib/appUpdate/check.ts:65`; `21:lib/appUpdate/release.ts:135`, `:162`, `:175`. The branch's own answer was run: 2.0 stays quiet, 1.9 is asked to update to 2.0 |
| `/api/campaigns/[id]/words` | both | Since 1.9. Title and name are optional, and one that was changed is refused (409) | yes: closed to all but testers in both | `19:lib/campaigns/client.ts:250`, `19:components/campaigns/CampaignChangeSheet.tsx:71`, `20:lib/campaigns/client.ts:256`; `21:lib/security/schemas.ts:502`, `21:lib/campaigns/server.ts:722`, `21:lib/campaigns/flags.ts:109`. A tester on 1.9 who changes the title reads the general "failed" line |
| `/api/community/mine` | both | `owner` and `tagged`, for the owner alone | yes | `19:lib/community/client.ts:200`, `20:lib/community/client.ts:209`; `21:app/api/community/mine/route.ts:150` |
| `/api/community/notifications` | both | Likes, shares and tagged notices exist, and are kept from an app that asks `inbox=2` | yes, with fault 2 | `19:lib/community/inbox.ts:98`, `20:lib/community/inbox.ts:125`; `21:app/api/community/notifications/route.ts:136`, `:150`, `:167` |
| `/api/community/posts` | both | New fields beside the old; the feed is held 45 seconds, so a count can lag by a minute, as on the website | yes, with fault 6 | `19:lib/community/client.ts:108`, `:257`, `20:lib/community/client.ts:115`, `:266`; `21:app/api/community/posts/route.ts:106`, `:426`, `21:lib/community/feedMemo.ts:30`. 1.9 is never sent the Old Calendar's thread (`21:app/api/community/posts/route.ts:410`) |
| `/api/community/posts/[id]/replies` | both | `author_staff`; a reply keeps its lines | yes | `19:lib/community/client.ts:355`, `:370`, `20:lib/community/client.ts:364`, `:379`; `21:app/api/community/posts/[id]/replies/route.ts:87`, `:297`. Both draw the lines: `19:components/community/CommunityClient.tsx:2405`, `20:components/community/CommunityClient.tsx:2490` |
| `/api/community/reactions` | both | A like also writes a notice, never a phone notification | yes | `19:components/community/ReactionButtons.tsx:157`, `20:components/community/ReactionButtons.tsx:157`; `21:app/api/community/reactions/route.ts:205`, `:220`, `21:lib/community/notify.ts:177` |
| `/api/eikon-box/current` | both | Since 1.9. `box` and `waiting` added. A box that waits for an address is shown to 1.9 as none, so its form is there | yes | `19:components/eikonBox/EikonBoxClient.tsx:73`, `19:components/eikonBox/EikonBoxBridge.tsx:48`, `20:components/eikonBox/EikonBoxClient.tsx:65`; `21:app/api/eikon-box/current/route.ts:136` |
| `/api/eikon-box/claim` | both | Since 1.9. The same body and answer; older boxes that waited take the address too | yes | `19:components/eikonBox/EikonBoxClient.tsx:114`, `20:components/eikonBox/EikonBoxClient.tsx:116`; `21:app/api/eikon-box/claim/route.ts:137` |
| `/api/eikon-box/mine` | both | Since 1.9. Leaves out a box that waits | yes | `19:components/eikonBox/EikonBoxClient.tsx:97`, `20:components/eikonBox/EikonBoxClient.tsx:89`; `21:app/api/eikon-box/mine/route.ts:45` |
| `/api/profile/me` | both | Two switches added, both optional in what is sent | yes | `19:lib/profile/client.ts:49`, `:88`, `20:lib/profile/client.ts:49`, `:88`; `21:app/api/profile/me/route.ts:90`, `21:lib/profile/server.ts:177` |
| `/api/shop/cart/insights` | both | `demand` is always empty | yes: the line "in other carts" is not drawn | `19:lib/shop/useCartInsights.ts:42`, `20:lib/shop/useCartInsights.ts:42`, `19:components/shop/ProductDetailClient.tsx:219`, `20:components/shop/ProductDetailClient.tsx:219`; `21:app/api/shop/cart/insights/route.ts:52` |
| `/api/shop/catalog/config` | both | Moved, not changed | yes | `19:lib/shop/catalogClient.ts:188`, `20:lib/shop/catalogClient.ts:188`; `21:lib/shop/answers.server.ts:101` |
| `/api/shop/catalog/home` | both | Moved. Products carry `options`, `variants`, `kind`, `video_url`, which both ignore | yes | `19:lib/shop/catalogClient.ts:88`, `20:lib/shop/catalogClient.ts:88`; `21:lib/shop/answers.server.ts:65`, `21:lib/shop/catalog.ts:307` |
| `/api/shop/catalog/product/[slug]` | both | The same | yes, with faults 1 and 4 | `19:lib/shop/catalogClient.ts:158`, `20:lib/shop/catalogClient.ts:158`; `21:lib/shop/answers.server.ts:77` |
| `/api/shop/catalog/store/[slug]` | both | The same | yes | `19:lib/shop/catalogClient.ts:174`, `20:lib/shop/catalogClient.ts:174`; `21:lib/shop/answers.server.ts:95` |
| `/api/shop/checkout` | both | `variantId` may be sent. Without it the main kind is sold, at the product's price | yes, with faults 1 and 4 | `19:components/shop/BuyBar.tsx:113`, `20:components/shop/BuyBar.tsx:113`, `19:components/shop/CartClient.tsx:165`, `20:components/shop/CartClient.tsx:165`; `21:lib/security/schemas.ts:193`, `21:lib/shop/checkout.ts:156` |
| `/api/track` | both | Since 1.9. A repeated beat is answered early | yes: the apps never read the answer | `19:components/analytics/AnalyticsTracker.tsx:149`, `:214`, `20:components/analytics/AnalyticsTracker.tsx:149`, `:214`; `21:app/api/track/route.ts:101` |
| `/api/packs` (the check does not list it, see the end) | both | The board message's date | yes | `19:lib/packs/sync.ts:60`, `20:lib/packs/sync.ts:60`; `21:lib/packs/server.ts:52`. The branch's own answer was read whole by both apps' own code |

**Signed out, an error, an empty list.** Each caller falls back to empty or to its own "try again" line: `19:lib/community/client.ts:201`, `20:lib/community/client.ts:210`, `19:lib/community/inbox.ts:99`, `20:lib/community/inbox.ts:126`, `19:components/eikonBox/EikonBoxClient.tsx:74`, `20:components/eikonBox/EikonBoxClient.tsx:66`, `19:lib/shop/catalogClient.ts:63`, `20:lib/shop/catalogClient.ts:63`, `19:components/shop/BuyBar.tsx:131`, `20:components/shop/BuyBar.tsx:131`. An empty list is still a list.

**Every route a page of theirs can reach, changed or not** (107 for 1.9, 115 for 2.0): none lost a method or its OPTIONS, and none has a tighter limit. The CORS list, the client that asks and the limiter are the same files in all three (`lib/api/cors.ts`, `lib/api/client.ts`, `lib/security/ratelimit.ts`). Where only something behind a route changed, it is an addition, an email's words, or a list that grew. The shared checks on what an app sends differ in three places since 1.9, all looser (`21:lib/security/schemas.ts:193`, `:502`, `:674`).

**New words in old fields, looked for one by one.** The bell's new notices and the box's "owed" are kept from an app that does not know them (above). The frames, name colours, badges, reactions and marks, and the shop's sections, stock words and order words, are the same files in all three (`lib/profile/cosmetics.ts`, `lib/profile/badges.ts`, `lib/community/reactions.ts`, `lib/community/authorMark.ts`, `lib/shop/format.ts`, `lib/shop/orders.ts`). The free week of Plus is written as "comp", which both name (`19:components/premium/PlanScreen.tsx:229`, `20:components/premium/PlanScreen.tsx:233`).

**A link to a page an app does not carry** opens Today, once, with no crash and no loop (`19:components/native/NativeBridge.tsx:102`, `20:components/native/NativeBridge.tsx:102`). Every page they had still stands on the website, so a link shared from them still opens.

## What the website sends them unasked

- **"2.1 is here"** is held by its date, `21:data/changelog/board.json:4`, read in New York's day (`21:lib/whatsNew/board.ts:45`, `21:lib/whatsNew/boardLive.ts:58`, `21:lib/whatsNew/opens.ts:23`). Run: one minute before midnight there the answer still says "1.9 is here", and at midnight on January 1 it says "2.1 is here". Only 1.9 draws it, on What's New (`19:app/(app)/whats-new/page.tsx:149`); 2.0 draws no such message.
  - It waits for a day, not for the stores. If they open later than January 1, the date is moved by a website push first.
  - The website that is live today has no such hold. Until December 29, nobody publishes the 2.1 message in Admin: 1.9 would show it at once.
- **The update pop-up** opens when the two numbers on the website's host rise above an app's own. Nothing but the rule holds them (`21:.claude/rules/release.md:36`, `21:docs/RELEASE.md:322`): they stay at 111 and 40 until a store serves 2.1. Then fault 3.
- **Phone notifications:** nothing scheduled speaks of 2.1. Every link one can carry leads to a page both apps have, and the code that opens it is the same file in all three (`lib/push/open.ts`). One written by hand in Admin goes to "all", "plus", "pro", "web", "native", "shop" or "updates" (`21:lib/push/audience.ts:29`), and none of those leaves out 1.9 and 2.0. So a notification that says "2.1 is here", or a post in Community, waits for January 1 by hand.

## Faults

1, 2, 4 and 6 are live today. 3 and 7 show on January 1. 5 comes with the day's last step.

**Mended on the branch on December 26, for the website of December 29:** 2 (the list and the count ask the database one question, `onlyDrawn` in the route), 3 (`aheadOfRecord` in `lib/appUpdate/release.ts`), and the check's blind spot named at the end of this page. 7's shorter words wait for his yes in `december-29.md`, step 4.

**1. A bracelet opens on the wrong picture (medium; sure, read from the live shop).** Who: a reader on 1.9 or 2.0 who opens the ICXC Nika Bracelet. They see a Black one in the first three pictures, no choice of kind and no words, and they are sold the Silver. Only Stripe's page says "Silver". In the same way the "Hodegetria & Pantocrator Icon" names two icons and sells one, "Pantocrator (Christ)". Why: these apps draw the product's main picture (`19:components/shop/ProductDetailClient.tsx:207`, `20:components/shop/ProductDetailClient.tsx:207`) and send no kind, and checkout takes the main kind (`21:lib/shop/checkout.ts:156`). `docs/plans/v2.1/shop-variants.md:83` counts on "its main type's picture", which holds only when the two agree. Smallest mend, no code: in Admin, make a Silver picture the main one, or Black the main kind, and write in both listings which one is sent. **Seen by the Overseer on the live website, 05:12 UTC:** there too the page opens on the Black one, and the three close pictures under it are Black, while Silver is the kind chosen (a small word by the price says so). Making Black the main kind mends the website and both apps at once, and leaves his photos in the order he gave them: the Black card, "Main type", "Save product". It is his by hand, on his page since 05:13 UTC. Of the shop's products with kinds, only this one has a cover that shows another kind.

**2. Many likes hide the other notices (low to medium; sure, run behind both apps' own code).** Who: a reader on 1.9 or 2.0 whose posts gather many likes. The route reads the newest 50 notices and only then takes out the likes those apps cannot draw (`21:app/api/community/notifications/route.ts:136`, `:150`), while the count leaves them out of the whole table (`:167`). With 60 likes on top, the bell says 3 and opens empty, and opening it marks all three read. With 48, one of three is missing. Smallest mend: put the count's two conditions into the list as well, before its limit of 50. Run on the same rows, that gives all three back.

**3. The update pop-up names the old version (low to medium; sure, run).** Who: every reader of 2.0 it reaches on January 1, from the moment the numbers on the host are raised until a website push writes 2.1 into the record. It says "You have 2.0. The current version is 2.0." Its button still leads to the store. Why: the number comes from the host, but the name comes from `data/release/live-apps.json` in the repository (`21:lib/appUpdate/release.ts:135`, `:175`; `20:lib/appUpdate/check.ts:87`, `20:components/update/UpdateBridge.tsx:77`), and `docs/plans/v2.1/december-29.md` names neither step. (2.1's checklist, `docs/plans/v2.1/RELEASE.md:135`, raises the number in the file instead, which does nothing while the host holds one: `21:lib/appUpdate/release.ts:146`.) Smallest mend, a few lines in `21:lib/appUpdate/release.ts:135` that can go up on the 29th: when a store's number is above the newest build on the record, the name is this release's own. Tried apart, it says 2.0 until then and 2.1 after, each store by itself. Without code: the record is pushed first, then the number is raised.

**4. Buy is offered and then refused (low; sure from the code, not the case today).** Who: a reader on 1.9 or 2.0, on a product of several kinds whose main kind is sold out while another is not. The product's own stock word is the best of its kinds (`21:lib/shop/typeEditor.ts:92`), so the button stands, and checkout answers that the main kind "can't be purchased yet" (`21:lib/shop/checkout.ts:171`), which the app shows under the button. Nothing is charged. Smallest mend, no code: when a main kind sells out, make another the main one.

**5. Two links die when the repository goes private (low; sure; named for 2.0 in `docs/plans/his-notes.md`, 45).** That is step 7 of the day, not the website. Who: a reader of the Portuguese Bible in 1.9 or 2.0, on the page of its licence. Its two links to our copy point at GitHub (`19:lib/credits/gpl.ts:23`, `20:lib/credits/gpl.ts:23`) and will find nothing. The licence itself is in the app, whole. The website cannot mend an address of GitHub's: only a small public repository at that same address, with those two folders alone, would keep them alive, and the private one would then need another name. The new addresses (`21:lib/credits/gpl.ts:28`) answer 404 on the live website today, so the repository goes private only after they answer.

**6. "Read their life" lands on Today (low; sure).** Who: a reader who taps it under the saint of the day in Community, on a day whose saint came after the app was built: for 1.9, February 15 and March 26, 2027; for 2.0, March 26, and April 8 on the Old Calendar (`19:components/community/CommunityClient.tsx:2223`, `20:components/community/FeastPlate.tsx:50`). The same for a newer saint on a profile or a quote. No product in the shop has such a link today. No mend is needed.

**7. A line that will not be true in 1.9 (low; sure).** On January 1 its What's New will say "The full note is below" (`21:data/changelog/board.json:11`), over 1.9's own note, since the app carries only what it was built with. Smallest mend: end the message before that sentence. Only 1.9 still draws it.

## The admin's routes

| Route | In an old app | Breaks it |
|---|---|---|
| The 26 changed for 1.9 and the 18 for 2.0 that the check lists under `/api/admin/` | Never asked. Neither app carries an admin screen: `app/admin` and `app/owner` are set aside from both (`19:scripts/native-build.mjs:105`, `:116`, `20:scripts/native-build.mjs:105`, `:116`), and no page they do carry reaches one of these routes by any import | no |
| `/api/admin/whoami` | Asked by both (`19:lib/admin/useIsAdmin.ts:19`, `20:lib/admin/useIsAdmin.ts:19`) | no: unchanged |
| `/api/admin/whats-new`, `/api/admin/whats-new/picture`, `/api/admin/patch-notes/actions` | 2.0 holds the pencil on What's New (`20:components/whats-new/OwnerEdit.tsx:46`, `:161`, `:285`), which asks by an address without the website's name, so inside the app it never leaves the phone and draws nothing | no: the same before and after |

## Not checked

- No phone: the 1.9 and 2.0 builds themselves were not opened. The code they were cut from was read, and parts of it were run.
- The recordings on `audio.purifyapp.net`, which are not in the repository. Two were asked, and both answered.
- Campaigns beyond the one route above, since they are closed to readers.
- The look and the words of the emails. Their links open in the phone's browser: only `/gift` opens in the Android apps.
- The database itself, beyond what the live answers show. The SQL since 1.9 takes away no table, column or right that these apps read straight from it.

## To read again on December 29

Only what changed after the commit read here, tests left out:

```
git fetch origin ccr-07896cf2-bo0afd
git diff --stat f017fc98f..origin/ccr-07896cf2-bo0afd -- app/api app/bible-data app/saints-data lib data public proxy.ts instrumentation.ts next.config.ts supabase/migrations scripts/apps-compat.mjs ':!*__tests__*'
```

At `df7f84fb5` (04:59 UTC, December 26) it lists seven files that run in the browser (`lib/errors`, `lib/nav/going.ts`, `lib/ui/useUndo.ts`, `lib/whatsNew/tourStore.ts`), and no route the apps call passes through any of them.

Then `node scripts/apps-compat.mjs`, which passes at both commits. It had one blind spot, mended on December 26: it looked for a quote right before `/api/`, and both apps write `${site}/api/packs` and `${origin}/api/auth/callback`, so those were in neither of its lists. Both answer as before. What stands behind the packs is still worth a look by hand:

```
git diff f017fc98f..origin/ccr-07896cf2-bo0afd -- app/api/packs lib/packs lib/whatsNew lib/today lib/reading lib/calendar data/changelog data/library data/reading data/today
```

After the push, `https://purifyapp.net/api/app/release` still answers 111, 40 and "2.0", and the message in `https://purifyapp.net/api/packs` still says "1.9 is here".
