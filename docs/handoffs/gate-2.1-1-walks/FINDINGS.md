# Gate 2.1-1: what it found, to be mended in the next test build

The gate runs after test build 112, by his word ("run the apk then do the checks"); each finding here is mended in
the next test build, with a test that fails on build 112's code, and named to him.

## 1. "Try again" with no connection changes nothing (tap walk, English, chunks 2 and 6)

`/campaigns/detail/`, `/campaigns/mine/`, `/campaigns/new/`, `/campaigns/rules/`, `/community/moderate/` (chunk 2),
`/shop/` and `/shop/ambassador/` (chunk 6): each
reads the main web, and with no network shows its error with a "Try again" button
(`components/campaigns/CampaignsClosed.tsx` and the other campaign screens, `askCampaignsAgain`;
`components/community/moderation/ModerationClient.tsx`). Tapped with the network still away, the retry fails at once
and the screen stands as it was: "the tap changed nothing". The walk is offline this gate (the chain's header says
why), which is how it came to light; a reader on a train meets the same dead button. To mend: the button says it is
trying while the request runs, and a retry that fails again says so in its line under the error.
