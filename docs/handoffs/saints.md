# Hand-over: Saint Additions, 2026-12-27

**The ten saints are whole in all 21 languages, and a fresh checker's last word on them and on the share button is yes, as they stand.** They wait for round 2 of the website and his typed "put it live". One page says it all: `docs/plans/v2.1/desktop/ten-saints/README.md`.

**The heritage list is read again, and its checker's word is yes, as it stands.** It stands last in round 2, beside the ten: `docs/plans/saints/heritage-list/README.md`.

## Done

| What | Where | Commits |
|---|---|---|
| The ten saints' words in the other twenty languages: four translators, then a fresh checker, and every mend read again | `docs/plans/saints/languages/` | 600ceaa9b, 1605d06be, 824709eb4, 7196c1471, da5e1d0e5, a121a065d, 67fba9630 |
| How they sit beside 2.1: on the website and in no app, so nothing marks or counts them as 2.1's | `data/release/ahead.json` in the patch; the page above | in the patch |
| Six small older faults of the saint's page and of the computer's month, mended with their tests | the page above, "Also in the first patch" | in the patch |
| **What the checker asked for:** the three icons of Mount Athos on the heritage list, and out of readers' cards with three older ones; the computer's month whole | the page above, "After the checker's word" | dbd234496 (the patch as it was checked) |
| **A saint's events in our history,** under a heading that is true of every saint, and the two Empresses Theodora parted. On the branch already, for 2.1's final build | `docs/plans/saints/saint-in-history.patch` | 78fd62eb5 |
| **The heritage list, read again:** 27 works more, each at its own page, St. James the Brother of the Lord first. A test now asks every picture's record where the work is, so the next one is not missed | `docs/plans/saints/heritage-list/` | 16438da3b; its check ead80455e |
| The two patches, and the walk that proves them on a built website | `docs/plans/saints/ten-saints.patch`, `share-button/held.patch`, `ten-saints/walk.mjs` | 92b942e7f, bc4ede7bd, dbd234496 |

## Next, in this order

1. **Round 2 goes up** at his typed "put it live" in the Overseer's chat, with the ten, the share button and the heritage list in it. The steps for whoever does it: the page above. After it, tell Edgar the ten are live, each with its link.
2. **The heritage list** (`docs/plans/saints/heritage-list/README.md`) is to be live **before Sunday, January 17, 2027,** or that day's letter shows an icon of St. Anthony from Mount Athos. When its test is open next, teach it the places in Greek and Russian letters too. Until it is live its table names the pictures nobody may use, 2.1's store pictures of December 29 first. The same page, "For others", says what it found for Plus, the first steps, Orthodox History, Posts and the shop.
3. **On the day a store serves 2.1,** one test wants "2.1" changed to "2.2" by hand: `lib/admin/__tests__/nextUpdateRoute.test.ts`. In the next version the ten are found new by themselves.
4. **Icons for saints of Constantinople, already found with clear rights.** The Orthodox History chat has fifteen frescoes of them, photographs of the BLAGO Fund, CC BY 4.0, from Dečani, Gračanica, Staro Nagoričane and Banjane, each with the saint's name painted beside him (`docs/plans/v2.1/suggestions/notes/72-orthodox-history/README.md`, "The frescoes"; `cut-frescoes.py` cuts them). They can serve the saints' own pages too.
   - **Five have no picture in the app today:** Arsacius, Atticus, Maximian, Flavian and Gennadius.
   - **Two have one that serves them badly:** St. Nectarius has a miniature of the whole council of 381, and St. Metrophanes a wall painting of Mount Athos, which may not leave the app. His fresco of Dečani would take him off the heritage list.
   - **Eight would be sharper:** Gregory the Theologian, Tarasius, Germanus, Proclus, Anatolius, Methodius, Nicephorus, and John IV, who shares one page with two others.
   - Each wants a row in `lib/saints/iconRights.ts` and the photographer's credit on the credits page, since CC BY asks for the name. The Overseer's word of December 27: written down for this section's next chat, not begun.
5. **St. Macrina's icon**, and a better photograph of Sts. Joachim and Anna's: `docs/plans/saints/icons/README.md`.
6. **His own list of saints**, when he sends it. The way of working is written: `docs/plans/saints/tools/` for the lives, `languages/README.md` for the languages.
7. **Two whom readers asked for are on no Church's calendar we could find**: the saint of the Community posts `b4a0520e` and `7f4f1372`, and Fr. Seraphim Rose, whose glorification is being prepared. Noted and left, to be looked at again: the plan, first table.
8. **Four homilies of St. John Chrysostom on Matthew have no place of their own** (53, 54, 58 and 79, `data/saints/john-chrysostom/homilies-on-matthew.json`): their words stand inside the homily before. Found by Theology on December 26.

## Waits on him

His "put it live" for round 2, in the Overseer's chat. **Butler's words for St. John of the Ladder** stay out: he was "unsure" (2026-12-26), and they go in only on his word. **St. George's icon** (`saint-george.jpg`, his own, used with his word of August 12) has no painter, no date and no home in its record, and only he can say where it came from. **On December 27, 14:05 UTC, he said yes to the icon of 1497** that is already the saint's cover (`covers/saints/saint-george.v1.jpg`, public domain) for whatever a reader sends out and for the Sunday letter; his own stays on the saint's page. Built as one small patch of Theology and Job's round (`docs/plans/v2.1/desktop/theology-job/README.md`): the Sunday letter shows it. No reader can make a card with him yet, since the app has no words of his; a test speaks up on the day it has some.

## Seen, and not mended

- **History:** ten saints whom its stories name have a page, and no link to it, in twelve places of `data/history/*.json` (`people`): Theodore the Studite (two stories), Germanus (two), Nicephorus, Methodius and Ignatius of Constantinople, Flavian, Stephen the New ("the Younger"), Peter of Alexandria, Clement of Rome and the Apostle Timothy. A small door each.
- **Every woman's page says "born" and "reposed" as of a man** in Russian, Ukrainian, Bulgarian, Serbian, Arabic, French, Spanish and Italian (`saints.born`, `saints.reposed`). Greek and Polish use a noun, "birth" and "falling asleep", which fits everyone: the simple way out.
- **Updates:** `components/nav/MobileTopBar.tsx`, lines 202 and 217, reads the first of a batch of the browser's notes where the last is the true one, so the bar over a picture can stay until the next scroll. The same was mended in `SaintDoors.tsx` with the ten.
- **The computer's month:** a shorter name where the whole has no room ("Andrew of Crete", "Indiction") would make 13 more names whole at 1024 wide and six at 1440. "Equal-to-the-Apostles" and "Protomartyr" stand there as part of a name.
- **Updates:** on the calendar in Georgian and Nepali, Chrome turns the month and the days into English as the page opens, since it has no words for them; in Russian, Ukrainian and Bulgarian one unseen space differs. On the live website today. Told to the Overseer on December 27.
- **Theology:** on the Sundays of Great Lent the calendar's day names none of the saints kept that Sunday; only the season's label does (`lib/calendar/orthodox.ts`, `SUNDAYS_OF_LENT`).
- **Theology:** in `data/saints/john-of-damascus/exact-exposition-of-the-orthodox-faith.json`, line 1005, the English of 1899 says that Joachim was born "in the house of the Probatica". The Greek says it of his daughter. The words are the translator's, so they stand; a note under them is a priest's question.
- **A saint's facts and sources stay English in every language,** on every saint's page. In Arabic and Urdu they now stand on the page's side.
- About sixty English sentences stand in the code itself, where no catalog and no test reaches them: `docs/plans/v2.1/words/README.md`, "Seen on the way".

## A risk to know

Two translators died in 1968: of St. Macrina's Life, and of one of St. Andrew's hymns. Their English is free in the United States, and may be protected in Britain and the European Union until the end of 2038 (the plan, "Rights to know").

## What misleads

- **A right word can say the wrong thing where it stands.** Only a fresh reader finds it, and every language needs one (`languages/README.md`).
- **"No Orthodox page in Turkish" was not so:** `ortodokslartoplulugu.com` has a life for almost every day. Look twice before writing a church word of our own.
- **"Free" on Commons is not proof.** Open the page, and read the name on the icon. A collection's own site beats Commons.
- **A compiler named in a table is not yet a source,** and whoever is named in a letter may be a namesake (`docs/plans/saints/kept/`).
- **A local build gives the address of the test host** in Share and in each page's own link, unless `NEXT_PUBLIC_SITE_URL=https://purifyapp.net` stands before it. The live website has it.
- **The project's Playwright does not find this machine's browser:** `executablePath: "/opt/pw-browsers/chromium"`.
- **Build a trial in a `git worktree`**: the repository stays clean, and the push guard never sees unfinished files.

## Not checked

The list for the ten: the page above, "Not checked". First in it: no native Orthodox reader has read any of the twenty languages, and no priest has read the ten (`docs/plans/saints/clergy-item.md`, twelve questions).
