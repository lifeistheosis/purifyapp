# Before the LLC: what went to Purify from his own Cash App (admin, 2026-11-30)

His words, 2026-11-30: "is there a way to setup a cashapp API key?", then "no I meant track it in the admin panel (for me personally)", then "yes of course on its own (the point here is to track what from my personal account went to purify before we had the LLC setup".

Status: on the main web. The change of 2026-12-03 (below, "After the LLC too") is on the branch, for his yes on its pictures, then the main web (the admin is website only).

## Why a file, not a key

Cash App gives no API for a personal account: its keys are for payment companies in its partner program. A bank-link service (Plaid) might reach Cash App, but its support for Cash App transactions could not be confirmed, it costs monthly, and it would hold a key to his personal money. So he exports his activity from Cash App as a CSV file and chooses it on the page.

## What it is, and why each choice

- **A page of its own in Money, "Before the LLC"** (`components/admin/tabs/BeforeLlcTab.tsx`). Never one of Overview's lines, and nothing in it is added to Money, Costs, Goals or the owner report: his own payments, not Purify's books (his "on its own").
- **Read in his browser, kept on his device.** The file never reaches Purify's servers or database (`lib/admin/cashAppCsv.ts`). Only what the record needs is kept: money that went out, completed, before the day Purify's own bank took over (until 2026-12-03, before the day the LLC was formed; below). Money received, failed payments and everything from that day on are dropped as the file is read.
- **The day first.** Nothing can be chosen until the day the LLC was formed is set. From 2026-12-03 that day says which payments came before the LLC and which after, and drops nothing; the day Purify's own bank took over is what ends the record.
- **Each payment: For Purify or Not Purify**, and for Purify, what it was for (hosting and services, software and tools, design and content, equipment, legal and filing, marketing, other), from the phone's own picker. "The other 2 to RENDER.COM too" marks the rest to the same name in one tap.
- **Two figures**: what was paid for Purify, and how many are still to look at. The day is said once, in its field.
- **Download for my CPA**: a spreadsheet of every payment marked For Purify, oldest first, with what it was for, Cash App's note and transaction ID, and the total. This is a list to hand over, not the books: the records are Cash App's statements and the receipts, read by a CPA (as `docs/owner-digest.md` says of the bank).
- **A backup**, since a browser can lose what it keeps: download it, bring it back, or forget everything on this device.
- **Streamer mode** masks every name and amount (the admin's `Sensitive`).
- **Phone first.** Every control is a finger's height on a phone (the toolbar button's new `touch` size, 44px; 34 from the small breakpoint up, as the admin's others are). `checkMock` passes on the page and on its For Purify view at 390.

Pictures (made-up payments, `app/admin/before-llc-preview`): `before-llc/1-phone.jpg`, `2-phone-for-purify.jpg`, `3-computer.jpg`.

## Risks, named

- A Cash App export that names its columns differently: the page refuses it and shows only the header row, so the fix needs no one's money.
- Browser storage cleared: the backup brings it back.
- Tax treatment of costs paid before the LLC (as start-up costs, as his contribution, or repaid to him) is his CPA's call; the page only gathers the list.

## After the LLC too (his word, 2026-12-03: "yes for all")

He sent his eleven Cash App statements (January to November 2026, as PDFs) for the chat to mark. They showed the LLC formed on 22 October (Florida's filing fee, paid that day) and Purify's bills still paid from his own card for a month after it, until the company's bank was open. The page kept only what came before the day it was formed, so those had no place on it. Asked whether the page should hold them too, he said "yes for all".

- **Two days.** The day the LLC was formed now only says which payments came before it and which after; nothing is dropped by it. A second day, the day Purify's own bank took over, ends the record: payments from it on are dropped as a file is read, and when the day is set. It stays empty while Purify's bills still come from his card, and then nothing is dropped by date.
- **The day it was formed counts with before** (`afterTheLlc` in `lib/admin/cashAppCsv.ts`): the filing fee that forms it is paid that day.
- **Each payment after the LLC says so** in its line ("after the LLC"); the figure Paid for Purify says what came before and what after; the CPA's list has a When column ("Before the LLC", "After the LLC, paid personally") and a total for each part.
- **Bring back a backup stands in the first card.** It stood under the list alone, so a page with nothing on it (a new device, a cleared browser) had no way to bring one back: his first backup could not have been opened.
- **His statements were read in the session's scratchpad and nothing of his money is in the repo.** The CPA's list and a backup for this page went to him as files. A statement has no Cash App transaction IDs, so the backup's payments carry their own (`pdf|<day>|<cents>|<name>|<n>`), and a Cash App CSV of the same months brought in on top of it would show them twice.

- **Goods to sell (inventory)** joins what a payment was for (his word the same day: Temu is "where I actually source the items" for the shop). Stock is counted against what it sells for, not as a bill, so the CPA sees it on its own line.

Pictures (made-up payments): `before-llc/4-phone-after-llc.jpg`, `5-phone-for-purify-after-llc.jpg`.

## Temu receipts: paused until Temu's refunds land (his word, 2026-12-03)

From 2026-12-04 the LLC chat (session_01VuYTwcEEnLNpdfaaGUpN5p) holds this, with the order list and the figures, outside the repo. A change to this page's code comes to the Purify chat through him.

He sent two of his Temu orders as share links, then: "just pause on temu for now we will match them with the receipts AFTER we receive all the refunds from temu". Nothing of his orders is in the repo; this is how to pick it up.

- **A share link is not a receipt.** Temu's "share your order" page gives the items, the order's total and the courier, but no date, order number, payment or quantities, and its prices are the store's prices on the day it is opened. What is needed is each order's details page in the Temu app (Your orders, then the order) and, for a refunded order, its refund details (amount, date, where the money went).
- **Match each order to its payment.** His Cash App statements for the period show one Temu payment, so one checkout can hold several orders; an order paid any other way needs that statement too. The order's date puts it before or after the LLC, as on the page (`afterTheLlc`).
- **Refunds.** A refunded order costs nothing and stays in the packet, marked refunded; a part refund lowers the cost; a refund to Temu credit is a refund, and the order that spends the credit is noted; an item refunded and kept costs nothing, though it can still be sold; a refund that lands in 2027 is his CPA's. Refunds that land in December are on his December statement (out in January).
- **The packet.** Each original kept as sent; a copy cropped to the receipt with nothing on it edited; a SHA-256 of each original; an index page (time, order number, Temu account, total, card, the matching statement line, the items, shop or personal). Equipment (a label printer for shipping) stands apart from goods to sell. It goes to him as files, never into the repo, and the CPA's list and the page's backup take the real shop share.
- **From Mercury on**, receipts attach to Mercury's own lines through Mercury's receipt matching (a mail rule that forwards Temu's emails), with no key that can write: the chats' Mercury key reads only, and Mercury takes a key that writes only from addresses listed in advance.
