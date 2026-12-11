# Voices in 2.1: everything pre-recorded, and more voices

His word, 2026-12-11: "let's choose two more voices, right? A guy and a girl, and obviously make them downloadable ... Maybe even 3 voices we could choose. I like the voice that we use for the Bible reader, but I want everything pre-recorded now. In English, of course. Yes, I want all of the books, right? I want all of the history. I want all of the sections to be readable ... For history, ensure that it's readable. So I want you to start recording, start implementing, start optimizing".

This turns back his word of 2026-11-16 ("only leave one the standard prerecorded voices"), which dropped Emma, Michael and Fenrir and left Heart alone (`docs/handoffs/voices-recorder.md`).

## Where it stands

- **Heart** (Kokoro's `af_heart`, the Bible reader's voice) has the New Testament alone: 260 chapters, 16.3 hours, at audio.purifyapp.net/read/.
- **The recorder** (`scripts/voices/record.py`, `.github/workflows/voices-record.yml`) records on GitHub's free runners from the repository alone. Heart for everything else but the Fathers' works, planned 2026-12-11 against today's texts: the Old Testament, the lives, the councils, theology, history and the Lives in their witnesses' words, **2,467 recordings, 114.6 hours of sound, 12 shards, about 2.9 hours end to end**.
- **Started at his word, and stopped by four missing secrets.** Run 2 (`a9072bb9`): the plan passed and all twelve recorders stopped in about a minute. The plan job had not checked the bucket's secrets since the probe went on 2026-11-16, so it proved nothing; it now does (names only) and says what is missing where the commit's check runs carry it. Run 3 (`0c1e3122`): `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` are not set. They are his steps V11 and V12 (`docs/1.9-build/OWNER-STEPS.md`, "Voices on GitHub's runners"), about ten minutes. At "secrets in", `run` goes to 4 in `scripts/voices/run.json` and the push is the start.

## The voices put to him (samples of 2026-12-11)

Seven samples of the same passage (the first two blocks of the Pentecost history batch, 93 words), made as the recorder makes a batch: Kokoro 82M through kokoro-onnx 0.6.1, the fp16 model of `models.sha256`, each sentence read alone, 0.45 s after a sentence and 0.9 s after a block, -22.2 LUFS, 24 kHz mono mp3 at LAME VBR quality 7. Heart (the voice now), Emma (`bf_emma`, British) and Bella (`af_bella`, American); Michael (`am_michael`, American), Fenrir (`am_fenrir`, American), George (`bm_george`, British), Fable (`bm_fable`, British). In November he picked Emma, Michael and Fenrir from the same six.

Found making them: Fenrir given the whole passage at once read 19.1 s of it where, sentence by sentence, he reads 25.2: he skipped words. The recorder reads sentence by sentence, so a recording is not touched by it; a sample or a test that feeds a passage whole is.

## What he decides

1. **Which voices**: a guy and a girl, or three.
2. **Everyone or Plus**: in November the extra voices were to be Plus's (a private bucket). Heart stays free.
3. **The Fathers' works** ("all of the books"): 6.0 million words, about 544 hours of sound for one voice, five times the Bible. Heart first; then the new voices, the Bible and the rest before the works.

## What more voices need (after his picks)

- `record.py`: the voices named in `VOICES` (Heart alone since 2026-11-16), each voice's recordings under its own prefix (`<voice>/read/...`, `<voice>/listen/...`; Heart's stay where the 1.9 and 2.0 apps stream them, which `scripts/apps-compat.mjs` holds).
- The timings of each voice in the app, a voice chosen in the player and in Settings, each with its sample, and the choice kept.
- Downloads for offline (`lib/readAloud/offline.ts`) per voice.
- A Plus check on the server, if the new voices are Plus's.
- The Fathers' works as listen batches: only the works that are lives are batched today (`lib/listen/batches.ts`, `isLifeWork`).

## Better voices, open licences only (2026-12-11, later)

His words: "All these voices, they sound very low quality. Is there any high quality voices that you can use ... on a repo or something on GitHub?", then "Just don't show any of the voices that are not public domain. Or open license". And: "I heard that ... 11 Labs, their voices actually got turned into a public domain repo on GitHub."

- **ElevenLabs**: nothing of theirs is public. The repos that call themselves a free ElevenLabs (VoiceStudio, ElevenVoice, both AGPL-3.0) are studios over other open models, for cloning a voice from a clip; a clone of an ElevenLabs voice would break their terms and the speaker's rights. Not used.
- **Put to him, open licences only** (each reads the same Pentecost passage, sentence by sentence as the recorder does, -22.2 LUFS, 24 kHz mono mp3):
  - Ming-3.0-tts 0.5B, Ant Group, **MIT**: its three built-in English voices, `US_Emma` (woman, American), `UK_Charlotte` (woman, British), `UK_George` (man, British). On this container's four cores, 2.5 times slower than real time.
  - Qwen3-TTS 12Hz 1.7B CustomVoice, Alibaba, **Apache 2.0**: its two English voices, `aiden` (man, American) and `ryan` (man), and `serena` (a woman whose own language is Chinese). 3.9 times slower than real time.
  - Left out for their licences: Fish Audio Drama 3 (the best open model on the leaderboard, free for commercial use only under 500,000 dollars of revenue a year, with "Built with Fish Audio" shown), Breeze TTS 2 (no commercial use), F5-TTS and XTTS-v2 (non-commercial).
- **Heard back**: each sample transcribed (faster-whisper base.en) and set beside its text. George and Aiden 93 of 93 words; the others 86 to 89, Heart 87. Every difference is the recogniser's: "a hundred and twenty" and "forty" written as numbers, "Mary" heard as "married", "Matthias" as "Matias", "Olivet" as "all of it". No voice dropped a word. A model of this kind can, so every recording would be heard back the same way and made again where it differs.
- **What recording with them means**: at 2.5 times slower than real time on a four-core runner, Heart's 114.6 hours of the rest would take about 290 runner hours for one Ming voice, about 15 hours end to end on GitHub's free runners (20 at once); the Fathers' works (about 544 hours) about four days more. A rented graphics card would be many times faster and costs money: his call, before any is rented.

## His picks (2026-12-11)

"Heart is really nice, but I'd also say Charlotte is one of the best. And Quen to Ryan is actually really good also. And Ming 3 George is also really good. Those are the ones I'd use. Everything else is meh."

The four voices: **Heart** (Kokoro `af_heart`, Apache 2.0, the Bible's voice), **Charlotte** (Ming-3.0-tts `UK_Charlotte`, MIT, a woman, British), **George** (Ming-3.0-tts `UK_George`, MIT, a man, British), **Ryan** (Qwen3-TTS CustomVoice `ryan`, Apache 2.0, a man). Still his: everyone or Plus for the three new ones; GitHub's free runners or a rented graphics card; and the four secrets, without which nothing records.

## The recorder, built for the four (2026-12-11)

`scripts/voices/record.py` speaks all four: Heart through Kokoro as before; Charlotte and George through Ming-3.0-tts (`Ming`, its code and model pinned to a revision, its 44.1 kHz brought to 24); Ryan through Qwen3-TTS (`Qwen`, pinned). A shard is one engine's. Every sentence of a new engine is heard back (`HeardBack`, faster-whisper base.en, pinned) and spoken again with a new seed, up to three takes, when a run of two or more words is lost or added, when (eight words and more) under 85 percent of its letters are heard, or when the take runs past a second a word; what never passes is in the report (`notHeard`). Letters, not words: on the first trial the recogniser's own spellings ("for ever" heard "forever") sent good takes back.

**The first trial** (this container, four cores): the Septuagint's Psalm 117 (29 verses; the Hebrew 118), Charlotte 174 s of sound in 938 s, Ryan 212 s in 1,369 s, both with needless takes the comparison by letters now spares. Heard back verse by verse afterwards: no verse of either would be made again. So the new voices speak at about a fifth of real time on a four-core runner: for one voice, the Bible and the rest but the Fathers' works (about 130 hours of sound) is about 650 runner hours, about 33 hours end to end on 20 of GitHub's free runners; the three new voices about four days; the Fathers' works in all three, weeks. A rented graphics card does the same many times faster and costs money: his call.

Still to build: the workflow's set-up for each engine (`requirements-ming.txt`, `requirements-qwen.txt`, the pinned code and models, and the hearing model), a device switch for a graphics card, and, in the app, the voice chosen in the player and in Settings, each voice's timings, and downloads per voice.

## His answers (2026-12-11, late)

"yes the voices should be plus. and free machines". So Charlotte, George and Ryan are Plus's, and are recorded on GitHub's free runners. Heart stays every reader's.

- **The private bucket**: `purify-plus-voices`, made the same hour through the Cloudflare connection of this chat, with no public address (its r2.dev address off, no domain of its own). The recorder sends the Plus voices there (`target`, `R2_PLUS_BUCKET`), each under its name; Heart stays in `purify-audio`, behind audio.purifyapp.net.
- **His steps** (asked "what secrets?"): one Cloudflare token with Object Read & Write on both buckets, and five GitHub secrets (`R2_ENDPOINT`, `R2_BUCKET`, `R2_PLUS_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`). The workflow asks for the fifth only when a run records a Plus voice.
- **Later, for the app to play them**: a read-only key for the private bucket on the website's server, which checks Plus and hands a link that soon expires. Said to him when the player is ready.
