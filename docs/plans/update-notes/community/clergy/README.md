# Verified clergy (N43)

January 1, 2027. First step: tried, measured and looked up. Nothing is built, and no page is drawn.

Tried on the app's own export, at his phone's size (434 by 964) and a small Android, and in Ubuntu's WebKit for the iPhone, with the keyboard open. The proofs were looked up on the Churches' own pages.

## In one look

- **What is buggy:** the form hides its own next box. With the keyboard open, Parish is cut on his phone and the proof is out of sight. Enter leads nowhere, and Send stays grey without a word why.
- **What is not objective:** the proof is one box of free words. The team reads it, taps Verify, and nothing is kept of what was checked.
- **What proves it:** two facts, as he decided on December 23. The clergyman is real, and it is really them. For every Church on the app's two lists, a public page names its bishops; for most, a page names its priests and deacons (`directories.md`).
- **The one way:** the form asks one thing at a time, by choosing, as the welcome already does. Beside each request the team has that Church's own page, and one proof that it is them.
- **Needs Ven, one at a time:** his yes on that way, who looks, the SQL, and one line of the privacy page.

![The form today on his phone and on an iPhone, and the welcome's own step](today.webp)

*The app's own screens. The grey part is where the keyboard stands. Left and middle: Jurisdiction is being written today. Right: the same question in the welcome, where nothing is covered.*

## 1. What goes wrong today

The most serious first. The form is `components/community/profile/ClergyRequestCard.tsx`, its route `app/api/profile/clergy/route.ts`.

| | What happens | Why |
|---|---|---|
| 1 | **The next box cannot be seen.** His phone: Parish is cut, "How can we check?" is out of sight. iPhone: both are out of sight. A small phone shows only the box in hand | Title, four ranks and the button keep their places. Of the 407 points left above the keyboard, the ranks take 210 |
| 2 | **The proof cannot be reached by writing on.** Enter does nothing. Its box shows three lines, and a fourth slides away | No next field is set, and the box never grows |
| 3 | **Send is grey and nobody is told why** | It waits for ten letters of proof and does not say so |
| 4 | **What was written is lost.** Closed before sending: all three boxes are empty. Opened again after sending: the proof is gone. A second request writes over the first | Nothing is kept until it is sent, and the proof is never given back |
| 5 | **Priest is chosen before the reader chooses,** so a deacon who types on asks as a priest | The form starts on Priest |
| 6 | **Everything is typed,** though the app has the fourteen jurisdictions and the fifteen Churches by name | Only the welcome uses the lists |
| 7 | **A refusal says the wrong thing.** After five in a day: "Your request could not be sent. Please try again." The server had said that the team will be in touch. A screen reader is told nothing | The form knows three answers of the server and calls the rest a failure |
| 8 | **Two forms that differ.** The welcome asks half of the new readers "a priest, a deacon, or a layman?", without bishop or monastic, and sends "They gave no way to check" | They were made apart |
| 9 | **No way back.** A request cannot be taken back, and a verified clergyman can neither change the parish nor take the seal off | Not built |
| 10 | **It is hard to find:** the last card of the profile's page, almost six screens down | |
| 11 | **The keyboard stutters as it comes,** on Android: two stops of 140 to 200 ms with the processor slowed six times. Opening and closing the sheet are smooth | The long page behind is styled again whole each time the window's height passes one of the stylesheet's own height questions. That is `app/globals.css`, so it is the fixes' chat's, and it touches every page with a box to write in |
| 12 | **The team:** nobody is told that a request came. Verify, and Take it back, are one tap without a question. Only who decided and when is kept | |

With a keyboard attached, the four ranks are four stops and the arrows do nothing. In Arabic the same boxes are cut.

## 2. What proves it

Two facts, always. One without the other is not enough: a name can be copied from any list.

| Rank | They are real | It is really them |
|---|---|---|
| **Bishop** | Their Church's own page of its bishops. There is one for every row of the app's two lists | Word from the chancery, asked through the contact printed on that Church's site. Two people look |
| **Priest** | The Church's list of clergy, or the parish list that names its priest. In the United States 12 of the 14 jurisdictions have one. Abroad it is most often the diocese's own list | A code to their church email. Without one: word from the parish office, through the contact the list prints |
| **Deacon** | The same lists: the same 12 in the United States, and 12 of the 15 Churches somewhere | The same. Where no list names deacons: word from the priest of the parish |
| **Monastic** | The Church's list of monasteries. Monks and nuns themselves stand on almost no list | Word from the abbot or the abbess, through the contact printed there |

- **Never the contact that stands in the request.** Anyone can write a friend's number.
- **A free address (Gmail, Outlook, iCloud) is not a church email.** This is his plan of November 29.
- **A missing name means "ask", never "no".** Most lists have no date. The Antiochian Archdiocese, the Georgian parishes, and the Churches of Georgia and Albania have no list of priests that we could find: there the chancery is asked.
- **No photo of an identity document or an ordination paper,** as he decided.

What was weighed and left out: an ordination certificate (easy to fake, a risk to keep), a video call (somebody's time for each, and it proves a face and not an office), a social media page (anyone can make one), other clergy who vouch (fine as a hint, but they would first have to be proved themselves).

## 3. What is kept, and for how long

As little as can be. A rank also says what a person believes, which the law guards more than other facts.

| | Today | With this |
|---|---|---|
| Rank, Church, parish | As long as the account | The same, and the reader can take the seal off alone |
| The proof in their own words | As long as the account, also after a No | Not asked any more |
| The church email, the code | | Erased at the decision. The code lasts 15 minutes |
| What was checked | Not kept | The kind of proof, the public page's address, the day, who looked |
| A No, with its note | As long as the account | 30 days |
| A request never finished | As long as the account | 30 days, with a word a week before |

Once a year the same public page is opened again. A name that is gone means "ask". The seal comes off when their Church suspends them, and the person is told.

**For a lawyer, not for me:** the European Union's [GDPR](http://publications.europa.eu/resource/celex/32016R0679) asks for no more than is needed and no longer (Article 5), for explicit consent where a belief is told (Article 9), and that taking it back is as easy as giving it (Article 7). The privacy page says nothing of this request today. It needs a line.

## 4. Who looks

**Ven, or one person he names.** In doubt, his priest. For a bishop, two people. Each decision keeps who looked and at which page, so a wrong seal can be traced. When a request comes, that person is told.

## 5. The one way

**For the clergyman: five short steps,** each alone on its screen with its button above the keyboard.

1. **Your rank.** Bishop, priest, deacon, monastic. None is chosen beforehand.
2. **Your Church.** The country, then the app's own list, as in the welcome. "Another jurisdiction" stays, and goes to the team.
3. **Your parish or monastery,** and its town.
4. **How we know it is you.** One choice: a code to my church email, or my parish office can say so. A bishop has the chancery there, a monastic the abbot or the abbess. No box of free words.
5. **With the team.** One line that says so, and "Take it back".

What is chosen is kept on the phone until it is sent. The bell says "Verify your priesthood" to everyone whose request is open, in his words. The welcome and the profile use the same steps, so there is one form and not two.

**For the team: two ticks beside each request.** "The priest is real" opens that Church's page from `directories.md`. "It is really them" shows that the code was typed, or the line of whoever confirmed it. The seal can be given only with both. The new admin already draws this (`components/admin/next/RunPages.tsx`).

**How big, how hard, how risky.** Medium: one migration, two routes, one form, the request's row in the admin, one line in the bell, and one daily job that erases. Not hard: most of it was planned on November 29 (`docs/plans/v2.0/clergy-check.md`). The risk is small. Nothing in it touches money or the library, and the apps in readers' hands go on sending three typed boxes, which the route keeps taking. **The real risk is time:** a seal takes days and not a minute, because a parish has to answer.

## 6. What needs Ven, one at a time

1. **The way:** two facts for each rank, as in part 2. I recommend yes.
2. **Who looks:** he himself for now, and his priest as the second for a bishop. I recommend that.
3. **The SQL:** the columns and the one table planned on November 29, with the erasing. He reads it before it goes anywhere.
4. **One line of the privacy page.** Legal wording: his, with a lawyer.
5. **The drawing,** once the design system has his yes.

Nothing is worth mending in today's form by itself: the new one takes its place in the same version. Only the keyboard's stutter is worth it now, because it is felt on every page.

The walks behind this paper are in `walk/`, with how to run them again. The new form is walked in the same ways.

## 7. Not tried

- A real phone's keyboard. Its height here is an estimate (340 points on his phone, 336 on the iPhone), and a phone's own suggestions and dictation were not there.
- Whether any list is whole or up to date.
- The pages that refuse a program. They are marked in `directories.md`.
- The law. Part 3 says what to ask.
