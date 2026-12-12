# The saint page's closing petition, cleaner (drawn for his yes)

His word, 2026-12-12, with a picture of the foot of St. Ignatius of Constantinople's page:
"revamp this sections design to fit our design structure (cleaner)".

**Shipped** at his yes, 2026-12-12: "yes to both, push them to the web". `held.patch` is the change as it was
applied, with the whole unit suite and the native export run on it; the push to main is recorded in `docs/NOW.md`.

## What changes, and why

| Before | After | Why |
| --- | --- | --- |
| Lora italic, 22 to 26px | DM Sans, medium weight, 19px on a phone, 22px on a computer | The page's one line in the serif italic; every design is in the app's sans (his word, 2026-11-20). |
| A hairline above it | No line | The band between two rules read as a boxed-off quote; it now stands on its own type and space. |
| The line broke where it ran out ("pray to / God") | It breaks at the comma: the name, then "pray to God for us." | `text-balance` makes the two lines even, and the most even break is the comma. |
| Cross 20px, faint | Kept | The one mark that says this is a prayer. |

Nothing else on the page moves. The words are the same keys in every language (`saints.intercessionPetition*`).

## Checks

- checkMock on `[data-saint-intercession]`, phone (390) and computer (1366), every palette: all rules pass.
- `lib/saints` tests: 2105 pass with the patch applied.
- The export was built with the patch before `text-balance` was added; the stills add that one class at the shoot.
  It is in the app's styles already (the councils and history pages use it).

## Pictures

- `petition-before-after.png`: the phone, live beside the drawing.
- `before-phone.png`, `after-phone.png`, `before-computer.png`, `after-computer.png`.
