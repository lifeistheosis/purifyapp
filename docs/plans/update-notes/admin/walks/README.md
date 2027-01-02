# The walks of Admin's patches

What used the patches in a browser on January 1, kept for whoever lays them on a newer tree. Lay the patches, build that tree's website and serve it, each from the top of the repository:

```
node scripts/gate/website.mjs build --cwd <the tree>
node scripts/gate/website.mjs start --cwd <the tree> --port 3100
```

Then, beside it, with a folder for the pictures:

```
OUT=<a folder> node docs/plans/update-notes/admin/walks/switches.mjs
TREE=<the tree> OUT=<a folder> node docs/plans/update-notes/admin/walks/report-translation.mjs
```

| Walk | What it says |
|---|---|
| `switches.mjs` | Settings, Notifications, on the website: each switch alone, a prayer's time, the last one off lets the browser go, a browser that says no, an account from before, Arabic. `WIDTHS='[[390,844]]'` for one width. `ALONE=1` for a server built with `NEXT_PUBLIC_TEST_BUILD=1`, where an alert comes without a prayer |
| `phone.mjs` | The same page in the app's own export, as Ven's phone opens it: `use` taps it, with no signal too, `looks` holds it to the house's rules in all 22 looks, `see` takes the pictures, `alone` is a reader with no account (a test build's export only). `APP_OUT=<the export> PICS=<a folder>` |
| `languages.mjs` | The newest lines in the other languages, each page opened where the line is met, on a phone 360 wide: a word that is cut or a touch too small is said, and ten languages stand side by side on one sheet for each page. `APP_OUT=<the export> PICS=<a folder> node ... languages.mjs today,flame de,el,ar`, or `all` |
| `emails.mjs` | His own six emails as a mail app draws them, at eight widths and in lesser mail apps. Needs no server: `EMAIL_GALLERY=<folder> NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx vitest run lib/email/__tests__/emailGallery.test.ts`, then `node ... emails.mjs <folder> [pictures' folder]` |
| `phone-part.mjs` | No walk: the part of a phone that asks for and gets notifications, stood in for. Any walk, and the checklist's camera, can lay it in with `withThePhone(ctx)`. What the phone said before is `walk:says` on the device: `granted`, `denied`, or nothing. What it will say by itself (Feasts and fasts) is `window.__phone.laid` |
| `report-translation.mjs` | The link at the foot in every language at eight widths, the sheet used in six, by the keyboard alone, and the real route. `foot`, `use`, `keys` or `real` after it for one part |

Nothing in them is real. Their reader is made up, and what would be saved or sent is answered by the walk itself. The one part that asks the real route, `real`, expects a server with no key to write with, as the gate's website is: **never point it at the live website.**
