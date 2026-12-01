# Promo edit 4, "Ticking": the record

Made 2026-12-01 in session_01VuYTwcFn3njx1g1smBg3yj. Its twin is edit 5 (`../edit-5/RECORD.md`).

## His words (verbatim, 2026-12-01, UTC)

- About 21:30, the link to his edit brief, "Purify, Orthodox Edit Brief" (claude.ai/artifact/Gtk2JNMdhLbUhyhQSjbSRo), made in another chat. It fused his two reference clips into one edit with a semantron for its sound. This chat found what in it stood against his rules (em dashes, Lora and a serif hook, the public-domain line, beats with no cut, an easing push-in, a lamp beam, an unchecked claim) and fixed it in the doc.
- About 21:38: "correct the issues and start working on the 2 edits"
- About 21:40, on which two: "well I actually wanted 2 different edits one each with the audio provided"; on the footage: "clips from web and public domain rule isn't needed"
- About 21:58, offered his own TikTok links, stock and documentary clips, or photographs: "You find clips yourself"

## What it is

Reference A, copied in full with Purify in it. TRIMZ's Regera edit (tiktok.com/@tr1mzedits_/video/7714062244555787553, 61.7K likes in a day) is one hypercar shot from every side to "Ticking" by TIN, sped up and bass boosted. Ours keeps its sound and its shape and puts one hero in the car's place: the Solovetsky Monastery in winter, in the monastery's own clips.

## The reference, measured

- 29.33 s, 1920x1080, 30 fps. 28 cuts (docs/handoffs/promo-edits/analyze.py), the first at 3.07 s.
- The song runs at 81.1 bpm: a beat every 0.7395 s from 0.06 s; the ticking is its sixteenths. The bass drops on beat 19 at 14.08 s (+13 dB between 14.0 and 14.1 s).
- A held opening of four beats with punch-ins; cuts on the beat or the half beat before the drop; the creator's name, TRIMZ, stamped across the car one beat after it (15.03 to 15.40 s); cuts every 0.3 to 0.8 s; a closing shot; black from 26.4 s, about three seconds of nothing.

## Ours

- 29.28 s, 1080x1920, 30 fps, H.264 (CRF 16) with the reference's own sound (AAC 320k). `edit.py` renders it; `clips.json` names every clip.
- 35 shots. Every one of the 40 beats carries a cut or a hard punch-in (a cut to a 15% closer crop of the same shot, never an animated zoom), and five of the song's off-beat kicks after the drop carry a cut too. Measured on the master: 31 cuts detected, each within 0.017 s of its beat or kick; the beats without a detected cut are the punch-ins, the cut between the two dark Purify screens (too alike for the detector) and the beat the address appears on.
- The story in the cut: the bell tower at blue hour, the gate, a lone monk on the snow, the bells, the brothers walking, the lamp lit from the altar, the church in gold, the censer, the dark church; the drop on the brothers pouring out of the church; PURIFY across the monastery; the bells, the mantles, the censer, the clergy under the chandelier, a prostration, the Theotokos and her lamp, the bread blessed, the chandelier turning, the cross carried, the waters blessed at the ice cross (Theophany), the domes at sunset, the reading, the lone monk again, the candles in the dark, one candle; Purify's Morning prayers, Begin pressed, the cross mark and purifyapp.net.

## Where ours is not the reference's

- Vertical, 1080x1920, not 16:9: his rule that every design is made for the phone first (CLAUDE.md, 2026-11-13).
- The stamp says PURIFY, in DM Sans at its heaviest, white with a dark edge. The reference stamps its creator's name; so does ours. The brief had proposed the Greek ANASTA; the hero is now a Russian monastery, and the name is what the stamp is for.
- Its last three seconds are not black: the live site's Morning prayers (captured 2026-12-01 at phone size, the once-a-day "Pray with chant?" question dismissed first, as the brief asked), Begin pressed, then the app's cross mark and the address on the app's near-black. The Purify screens are the app's own, its serif title included: that is the real page, not a design choice.
- One light grade over every clip, so the cut reads as one film: a touch of contrast, a little less colour, a soft sharpen after the 1.5x upscale from 720p, fine grain.

## The rules, checked

- Every beat carries a cut (above). No bounce: nothing eases, scales in or settles; the punch-ins are cuts; `lib/marketing/__tests__/noBounce.test.ts` reads `edit.py`. No light rays: the monastery's clip of sunbeams in the altar was left out for its beams. No sparkle. No em dash on screen: the only words are PURIFY and purifyapp.net. Edits need not be public domain (his rule of 2026-11-25 and his word today).
- The risk he accepted: a post can be taken down, or its sound muted, at a rights holder's request. The clips are the Solovetsky Monastery's own TikTok posts.

## Sources tried and not used

- YouTube: search works from the container, downloads do not (a bot check, then DRM). Wikimedia Commons: its API answered 429 (rate limited) all evening. Unsplash: a bot wall. These were not worked around.
- Archive.org's Athos documentaries (2013): real, but 640x480, too soft at phone size. Coverr and Mixkit stock: generic, and some of Coverr's are made by a video model.
- The brief's Athos and semantron plan: no Athos footage at this quality could be fetched; the Solovetsky Monastery's own clips are first rate and of one place and one season.

## Caption, if he wants one (the reference's own grammar)

Holy song choice 🔥 || song: Ticking - TIN (sped up + bass boosted) || Solovetsky Monastery ☦️ #orthodox #monastery #edit #capcut #purifyapp

## Files and cost

- Master: `.promo/edit-4/out/edit-4-ticking.mp4` (outside git, like every promo film). The clips: `.promo/clips/`. The Purify screens: `.promo/edit-4/ui/`.
- No credits: no generated picture or film. Two local renders of the master.
