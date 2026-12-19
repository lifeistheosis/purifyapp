# The Catalogue's shelf: no white box behind the photos (2026-12-19, for his yes)

His word, on the admin's Shop tab (the Catalogue's shelf): "remove the white image background on these".

What it was: every product photo on the shop is a true cut-out (a PNG on a clear ground; the eight on the shop's
storage measured 38 to 91% clear, with no white in them). The white was the admin's own well behind a cut-out,
`linear-gradient(#f4f4f4, #dedede)` in `components/admin/needed/needed.module.css` (`.thumbCut`), drawn by `Thumb`
(`components/admin/needed/parts.tsx`) wherever the admin shows a piece: the shelf, Orders, the console, the EIKON Box.

What it is now, and why:
- **The shop's own vitrine** (`app/globals.css`, `.shop-vitrine`): the panel's own dark with a soft pool of light where
  the piece stands. The admin shows a piece as the shop shows it, and nothing bright sits in a dark admin.
- **The pool strong enough for a black piece**: on the first try (the shop's 8% pool, with a shadow under each piece)
  the black ropes, the beanie and the bracelet all but vanished; at 15%, centred, with no shadow (a shadow only
  darkens a dark piece), every piece reads. A soft pool, never rays.
- **The light theme**: the panel is light there, and the pool falls away.
- **The card's words set to start** (`ShelfCard`: `text-start`, the badge at `start-[7px]`), so they mirror; checkMock
  caught the old `text-left`.

Drawn from the shelf's own card on the shop's live pieces (`app/admin/shelf-preview`, sample costs;
`shelf-photos/mock.mjs`): `img/before-computer.jpg`, `img/after-computer.jpg`, `img/after-phone.jpg`. checkMock passes
on a phone (every rule) and a computer (every rule but `target`, the admin's standard). Held by
`lib/admin/__tests__/cutoutWell.test.ts`, which fails on the old white well.

Ready for the next round's one push (CLAUDE.md, "One website push per round").
