# The week's wheel, his answers as cards, and his voice

**Where it stands:** drawn and built on 2026-12-26, and waiting for his yes. It is not on his page yet: that is `../visualizer.html`, and the new page is `next.html` here.

## His words, 2026-12-26

"Allow me to change this with my scroll wheel and make a really nice design for this also. An optimized window, horizontal for desktop." Of this week's limit.

"I want you to add a TikTok type of style system where when I say yes, no, or maybe, and I finish it, it ... shows the next version. ... the card is literally going to move left or right or go down the middle if it's maybe. ... it's going to go to the left, green, nice clean animation. ... right, red animation. And maybe it's going to be a gray animation and it goes down. And then the next ... is going to pop up right behind it as if it's cards stacked together. Also allow, when you click maybe, allow me to use my voice to say it rather than just type it." Of the picture opened full screen, with its Yes, Maybe and No.

## The choices

| The choice | Why | What it does for him |
|---|---|---|
| **The week** (`week.jpg`): a low, wide window, the number at the left and the week at the right | A computer's screen is wide | All of it in one look, nothing to scroll |
| The wheel works anywhere over the window, one notch for one percent | A small target has to be aimed at | He turns it, and it moves. Typing the number and the arrow keys work too |
| The number stands between its neighbours | It is the app's own wheel for a book and a chapter | He sees where the next notch goes |
| A line of a hundred marks over the seven days: white is used, "Now" is where the week stands | Two figures to compare, on one line | Ahead or behind at a glance, with one line on what the Overseer does then |
| It saves itself a moment after he stops | A button would be one step more | Nothing to press |
| **The cards** (`computer.jpg`, `phone.jpg`): Yes leaves to the left in green, No to the right in red, Maybe down in gray | His words. The three buttons stand in the same order: left, middle, right | The card goes where his finger was |
| Flat colour with the word on it | His rule: no glow, no shadow to make a thing stand out | Clean, and the answer is read as it leaves |
| The edges of two more cards behind, and "2 of 7" on each | A stack says there is more, and how much | He knows how far he is |
| Each card says what it is, in the same one sentence as the list | He does not go back to the list between two | Every card can be answered as it stands |
| "One by one" over the list | The stack needs a door, also for an ask with no picture | One click, then only answers |
| Back, at the top left | A fast stack makes a wrong tap easy | The card comes back, and his answer can change |
| The last card says that he is done, and how many answers are on their way | A finish is a moment of its own | It ends, and does not just stop |
| **His voice**: a microphone in the box of a Maybe. A line goes round it while it listens, and his words appear as he speaks | His words | Speak, read it, Send. Typing stays beside it |

## How it works

- **The wheel** follows `lib/ui/wheelSteps.ts`: a notch of a mouse is one step whatever its size, a trackpad steps each 40 px. The board is written once, 0.7 s after the last turn.
- **An answer** takes the road it always took (`../README.md`, "How his answers reach the Overseer"). An answer that could not be saved comes back as a card at the end, and says so. An ask that was settled in a chat meanwhile says that, and Next goes on.
- **A Maybe** goes when he presses Send, not when he opens the box.
- **The voice** is Claude's own (`dictation`). The page gets the words and never the sound. It is offered in Chrome and Edge on a computer. Where it is not offered (Safari, Firefox, the Claude app on a phone) there is no microphone, and he types.
- **A device that asks for less motion** gets the next card without the flight, and one line on the card turns the motion on.

## To put it on his page, at his yes

1. Compare the live page with `../visualizer.html`: the Overseer may have sent a newer one.
2. Declare what the page may use again, whole, with `dictation: {}` added. Claude asks him once for the microphone.
3. Send `next.html`, then move it to `../visualizer.html`, and tell the Overseer the new version.

## Checked

The checks in `../checks/` now expect this page, so until it is live they are run on it: `PAGE=docs/plans/underseers/cards/next.html node docs/plans/underseers/checks/cards.mjs week`. The commands stand at the top of each file.

- **New, `cards.mjs`:** the wheel, the keys and a save that fails; the three ways a card goes, a double click, Back, a stop halfway, news that comes in meanwhile, less motion; six window sizes from 360 to 1920 wide; the voice, from the first word to a no to the microphone.
- **All that was there before:** the panels, the keys, the phone, and the road from a tap to the Overseer.
- **The kit's check** on every palette, at 360, 390 and 1650.
- **Claude's own viewer,** at 1650 by 880 and 390 by 844: the wheel, a yes, and a maybe with his words, each read back from the board.

**Not tried:** his own computer, and a real microphone. Here a stand-in spoke.
