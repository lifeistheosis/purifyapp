# 2.1's release cards

Seven stills for a story (1080 by 1920), one for the release and one for each of its six points; `sheet.jpg` shows them side by side. Made on 2026-12-25, in the look he said yes to on 2026-12-02. **They wait on his yes.** No video is made of them without one.

- **The words** are the drop's own (`docs/plans/v2.1/drop.json`), shortened. They stand in `cards.json`, with each picture and what it shows.
- **The pictures** are the 2.1 app itself, never drawn over (`docs/plans/v2.1/email-pictures/README.md`).
- **The order** is by what stops a thumb: the release, Your Church, the rope, the saints, then the invitation, modern English and the Calendar. A shorter story is the first four.
- **The foot** says purifyapp.net, where every reader has 2.1 on the day. The template's own foot, "Out now on iOS and Android", is true only if both stores serve it: change `foot` in `cards.json` once he has answered which.
- **The invitation's card** carries Sunday, January 3: it goes out by January 2, or is taken again.

To draw them: `node docs/brand/kit/cards/release-set.mjs 2.1 <folder>`. It refuses a card that leaves the safe area, whose words run over, or whose picture is missing.

After the final build, `node scripts/drop.mjs cards <folder>` puts small copies in the admin, under Drop. It writes app code, so not before.
