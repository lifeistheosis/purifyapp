# The fast symbols

The four marks a reader sees for a day's fast are ready-made icons from two open-source libraries, not drawn for
the app. His word of 2026-12-12: "Can you try and use icons that are already made online rather than you making
custom images?", then "I say we should actually revamp the symbols for all of them", and his picks the same
morning from the options shown him (`docs/plans/v2.1/fast-symbols/`).

| Fast | Component | Library | Package | File | Licence |
| --- | --- | --- | --- | --- | --- |
| Strict fast | `components/ui/icons/NoMeals.tsx` | Material Symbols, by Google | `@material-symbols/svg-400` 0.51.0 | `outlined/no_meals.svg` | Apache License 2.0 |
| Fast-free | `components/ui/icons/Restaurant.tsx` | Material Symbols, by Google | `@material-symbols/svg-400` 0.51.0 | `outlined/restaurant.svg` | Apache License 2.0 |
| Wine and oil | `components/ui/icons/Drop.tsx` | Phosphor Icons | `@phosphor-icons/core` 2.1.1 | `assets/fill/drop-fill.svg` | MIT License |
| Fish allowed | `components/ui/icons/FishSimple.tsx` | Phosphor Icons | `@phosphor-icons/core` 2.1.1 | `assets/fill/fish-simple-fill.svg` | MIT License |

Each component carries its icon's path exactly as the package ships it, unmodified, with its source and licence
named in the file. The emails' three marks (`public/email/fast-strict.png`, `fast-wine-oil.png`, `fast-fish.png`)
are the same icons drawn at 60px in each fast's colour.

The plain fast (`fast`), which no day wears today, keeps the wheat drawn for the app (`components/ui/icons/Wheat.tsx`),
as does the Fasting row of Settings. Cheesefare Week (`meat-free`) has no mark, as an ordinary day has none.

## The licences

**Material Symbols**: Copyright Google LLC, licensed under the Apache License, Version 2.0
(https://www.apache.org/licenses/LICENSE-2.0). Source: https://github.com/google/material-design-icons; the SVG
package: https://www.npmjs.com/package/@material-symbols/svg-400.

**Phosphor Icons**: MIT License, Copyright (c) 2023 Phosphor Icons. Source: https://github.com/phosphor-icons/core.

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
> documentation files (the "Software"), to deal in the Software without restriction, including without limitation
> the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of
> the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
> THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
> TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

Not done, for his word: a line naming the two libraries on the Credits page (`app/(app)/credits/page.tsx`, today
titled "Photo credits"), so that readers see it too.
