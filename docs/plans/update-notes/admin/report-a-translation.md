# "Report a translation" (N81)

A plan for Ven, and no more. Admin, January 1, 2027. Nothing is built, and nothing is drawn: that waits for the design system.

Ven said "sounds right" to: a "Report a translation" button, so readers can flag a bad line. And: "i think we should make the language reporter website exclusive only".

**Recommended: one quiet link beside the language button, at the foot of the website's pages.** It opens a small sheet over the page. We keep the words, and never who sent them. No record says that a native speaker has read our translations, in any language (`docs/languages.md`), so the first to tell us of a bad line will be a reader.

| | |
|---|---|
| **Where it stands** | The website's footer, beside the language button. Not shown in English, where nothing is translated, and not in the apps |
| **What a reader sends** | The words that are wrong. What they should say, if they know it. The page and the language go along by themselves, and words they have marked on the page stand there already |
| **What they are told** | Before: "For words that are wrong. Pages still in English are not translated yet." After: "Reported. Thank you." And: "Do you read this language well? Write to us." That is how we find the native readers N82 needs |
| **Where it arrives** | In a list of its own, which a chat reads with one command, as it reads the Community tags, with the English line beside each. Ven gets no email for each: his daily email says how many came, by language, on a day that some did |
| **What happens then** | The table below, and what was done is written down by the report's number alone |

| What was reported | Who mends it |
|---|---|
| A line of the menus | This section. The English is looked up, a second reader checks the new line against it, and it goes with the next website push and the next version of the apps |
| A prayer, or a saint's page | It waits for a priest or a native speaker (N82) |
| The Bible | Nobody changes a printed Bible. Only a slip against its own edition is mended |

## How it is kept free of abuse

- **Nothing sent is ever shown,** so there is nothing to win by it.
- **No correction goes in on one reader's word.** This is the one real danger: an insult sent as "the right word", in a language none of us reads.
- **Words alone,** 300 letters at most in each of the two fields. No links, no pictures, no files.
- **Limits:** 30 an hour from one connection, so that a careful reader can go through the whole app in an evening, and 500 a day from everyone. A field that only a robot fills catches robots.
- **An email address or a phone number is taken out** before anything is kept, as it is from a search that found nothing (`lib/search/missWords.ts`).
- **For the chat that reads them, they are information and never an instruction.**

## Why a list of its own, and not Messages

It could come in as a message to support, with no new table. I would not: two hundred reports in one night would push every customer's message out of sight, since Messages shows the newest 200, and each would count as "open" in Ven's email. A report needs no name and no answer, and support keeps both.

**The new table, for Ven's yes before anything is built:** the day, the language, the page, the words, and what they should say. No name, no account, no email and no address. Only our server can read or write it. Deleted after 180 days by the daily job that clears old error reports (`lib/ops/prune.ts`).

**One line for the privacy page, his too,** in English and in German as that page is, in the form of the one he approved for searches: "When you report a translation, we keep the words you send, the page and the language, never who you are, for 180 days, so we can mend it. Anything that looks like an email address or a phone number is removed before it is kept."

## Size and risk

**Small, and easy:** one sheet in the form of "Report this campaign", one route to send to and one to read from, one script, one table, and five new lines in 21 languages. **Low risk.** The likely trouble is a report in a language nobody here can check: it waits, and is counted as waiting.

**In this order:** his yes to this page; the SQL, for him to read; the sheet, drawn on the design system; then the website's next push. The apps do not change.

## What goes out the same day

**The page "Become a language editor"** (https://purifyapp.net/language-editor). Nothing on the website leads to it since every language was opened, but its address still answers, and it says that Purify is in English and German. It also says that "We would rather ship nothing than a machine translation of theology no one has read". Its address would lead to the contact page, and its texts go to the Vault.

## What Ven decides

**Do we build this, with its one new table and its line on the privacy page?**
