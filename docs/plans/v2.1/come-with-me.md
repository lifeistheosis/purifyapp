# "Come with me on Sunday" (2.1)

Seventh of the ideas he agreed to on 2026-12-23 (`talk-2026-12-23.md`): "A card to send a friend, with what a first
Liturgy is like; the guide exists, the invitation does not". Built 2026-12-24, and tried by him in test build 116:
his yes the same day ("yes to all three").

**Where:** Discover, Find a parish, the second card.

**What it does:** a tap opens the app's own picture maker on the invitation. The reader may change the look (or use a photo
of their own parish), the words' size and the shape, then Share opens the phone's own share sheet. The friend gets the
picture and a message: the guide's own first promise ("It nearly always goes well. Orthodox parishes are used to visitors,
and nobody expects you to know what to do.") and the address of Your first Liturgy.

## Why each choice

- **The small church with its lit door.** It is the picture of Find a parish already. The door is open and the lights are
  on, which is the whole message.
- **"Come with me on Sunday".** One friend speaking to another, not Purify to a stranger.
- **The day, in full** ("Sunday, December 27"). A picture is looked at days later; "Sunday" alone would mislead. On a Sunday
  it names the next one, since it is sent on the way home.
- **The app's own letter**, not the reading serif: these are a friend's words, not Scripture's.
- **Beside "Your first Liturgy", not on Today.** That card is for the one who goes the first time; this one is for the one
  who brings them. Today asks nothing new of anybody.
- **Nothing new is drawn.** The sheet, the picture and the guide are the app's own, so it costs a reader nothing until the
  tap. Four short lines are new, in all 21 languages.

`lib/parishes/invite.ts`, `components/parishes/InviteFriend.tsx`; held by `lib/parishes/__tests__/invite.test.ts`.
