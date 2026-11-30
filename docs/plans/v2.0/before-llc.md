# Before the LLC: what went to Purify from his own Cash App (admin, 2026-11-30)

His words, 2026-11-30: "is there a way to setup a cashapp API key?", then "no I meant track it in the admin panel (for me personally)", then "yes of course on its own (the point here is to track what from my personal account went to purify before we had the LLC setup".

Status: built on the branch, for his yes on the pictures. Then the main web (the admin is website only).

## Why a file, not a key

Cash App gives no API for a personal account: its keys are for payment companies in its partner program. A bank-link service (Plaid) might reach Cash App, but its support for Cash App transactions could not be confirmed, it costs monthly, and it would hold a key to his personal money. So he exports his activity from Cash App as a CSV file and chooses it on the page.

## What it is, and why each choice

- **A page of its own in Money, "Before the LLC"** (`components/admin/tabs/BeforeLlcTab.tsx`). Never one of Overview's lines, and nothing in it is added to Money, Costs, Goals or the owner report: his own payments, not Purify's books (his "on its own").
- **Read in his browser, kept on his device.** The file never reaches Purify's servers or database (`lib/admin/cashAppCsv.ts`). Only what the record needs is kept: money that went out, completed, before the day the LLC was formed. Money received, failed payments and everything from that day on are dropped as the file is read.
- **The day first.** Nothing can be chosen until the day the LLC was formed is set, so nothing after it is ever kept. Changing the day later drops what is no longer before it.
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
