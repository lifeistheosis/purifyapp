# Your label printer prints each paid order

His word, 2026-12-10: "I want my label printer ... to automatically print out the labels as soon as the order comes in." His picks: the packing slip with the customer's address (nothing is bought, postage stays in Pirate Ship), and the printer on USB to his Windows PC.

His yes to the slip's design, 2026-12-10, on its test print (`docs/shop/print-helper-sample.png`): "id say this is nice".

**On the website, 2026-12-10, at his word: "make it live"** (main `4a9edc25`). Checked live: `/api/print/queue` and `/api/print/label/sample` answer 503 until `PRINT_HELPER_TOKEN` is set; the helper downloads from the link below.

## What happens

Within a minute of an order being paid, the label printer prints that order's packing slip on a 4 by 6 label: who it goes to, the order number and day, what is in the parcel, and the thank-you line. Each order prints once. If the PC was off, the slips print when it is back on (paid orders from the last 14 days that have not shipped). Shipped, cancelled and refunded orders never print.

## Setting it up (once, about ten minutes)

You need: the label printer installed in Windows and printing a test page, with its paper set to 4 x 6 in the printer's preferences; and the PC on and signed in when orders come in.

1. Download the helper: <https://raw.githubusercontent.com/lifeistheosis/purifyapp/main/tools/print-helper/purify-print-helper.ps1> (right-click, Save link as, into Downloads).
2. Open PowerShell: Start, type PowerShell, open it.
3. Paste this and press Enter:

   ```
   powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\purify-print-helper.ps1" -Setup
   ```

4. Type the number of your label printer from the list.
5. It makes a new key and puts it on your clipboard. In Render, open the purifyapp service, then Environment: add `PRINT_HELPER_TOKEN`, paste the key as its value, and save. Render restarts the website. Back in PowerShell, press Enter.
6. It connects (it keeps trying while Render restarts), asks whether to print the orders already waiting, prints a test label, and sets itself to start whenever you sign in to Windows.

## Every day

Nothing to do. To check on it, or to print again, in PowerShell:

- `powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\PurifyPrint\purify-print-helper.ps1" -Status`: is it running, which printer, its last lines.
- `... -Test`: a sample label (no real order).
- `... -Reprint EIK-XXXXXXXX`: one order's slip again.
- `... -Uninstall`: removes it from the PC (then delete `PRINT_HELPER_TOKEN` in Render).

## Safe by design

- The key is made on his PC, kept there encrypted to his Windows account, and pasted by him into Render. It never passes through a chat. Without `PRINT_HELPER_TOKEN` on the website, or with a different key, the print routes answer no one.
- Deleting `PRINT_HELPER_TOKEN` in Render cuts the helper off at once.
- The list the helper reads holds order numbers only; a customer's name and address travel only inside the label picture, over HTTPS, when it prints.
- Nothing buys postage, and nothing changes an order: the helper only reads.

## For chats

- The slip's words: `lib/print/label.ts` (`labelOf`, `queueOf`, `printable`, `SAMPLE_ORDER`); its picture: `lib/print/labelImage.tsx` (812 by 1218 pixels, a 4 by 6 label at 203 dots an inch, black on white, DM Sans with Noto Sans behind it for other scripts; the fonts in `lib/print/fonts/`, SIL Open Font License).
- The key: `lib/print/auth.ts`. The routes: `app/api/print/queue` (ids and numbers) and `app/api/print/label/[id]` (the picture; `sample` for the test print). Website only: `app/api` is not in the apps.
- The helper: `tools/print-helper/purify-print-helper.ps1`, Windows PowerShell 5.1, nothing to install. It keeps its settings, the ids it printed and a log in `%LOCALAPPDATA%\PurifyPrint`, and runs from a scheduled task at sign-in.
- Tests: `lib/print/__tests__/label.test.ts`. The helper itself cannot run in a container: its first run on his PC, with its test label, is its test.
- Later, at his word: postage bought and printed when an order is marked Packed (a shipping account and product weights), and a "Printed" mark on the order in the admin.
