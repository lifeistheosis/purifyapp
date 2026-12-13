# Twemoji Country Flags

`TwemojiCountryFlags.woff2` draws country flags in the admin on computers whose system has none (Windows shows a
flag emoji as two letters). It is the font of the `country-flag-emoji-polyfill` package, 0.1.10, by TalkJS
(https://github.com/talkjs/country-flag-emoji-polyfill), copied here unchanged so the admin loads nothing from another
company (`lib/ui/__tests__/noThirdPartyLoads.test.ts`). It lives with the admin, so the apps never carry it.

The flag art in the font comes from Twemoji (https://github.com/twitter/twemoji), Copyright 2019 Twitter, Inc and
other contributors, licensed under CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The font is a subset of
Twemoji Mozilla made by TalkJS; no change was made to it here.

The package's code is MIT, Copyright TalkJS; none of its code is used here, only the font.
