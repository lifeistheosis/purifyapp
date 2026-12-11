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
