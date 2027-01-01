# The clergy form, walked

The walks behind part 1 of the paper (`../README.md`). The new form is walked in the same ways, so that the two stand side by side. Everybody in them is made up.

**What they need:** the made-up house (`docs/plans/v2.1/desktop/made-up-house/`), the website served against it on `WEB_PORT`, and the app's export. They write into the throwaway database, and clear what they wrote.

```
export APP_TREE=<the export's tree> APP_OUT=<the export> WEB_PORT=3100 SHOTS=<a folder for the pictures>
node n43-b.mjs
```

| Script | What it walks |
|---|---|
| `n43-b.mjs` | The form from the first tap to the end at his phone's size (434 by 964 at 2.8125), the keyboard open: at each step what is whole, cut or out of sight |
| `n43-c.mjs` | What goes wrong and what the form says then. `PART=1`: refusals, leaving, coming back. `PART=2`: a small phone, Arabic, keys |
| `n43-d.mjs` | Sent, opened again another day, sent a second time, and the server's own refusals |
| `n43-e.mjs`, `n43-f.mjs` | The opening and the keyboard's coming with the processor slowed six times |
| `n43-w.mjs`, `n43-w0.mjs` | The welcome's own way to ask |
| `n43-a.mjs` | The first look |
| `wk/n43-wk.mjs` | The same form in the iPhone's family of engine, Ubuntu's WebKit, at 393 by 852 |
| `wk/look.mjs`, `wk/look2.mjs`, `wk/look3.mjs` | A first look in that engine: what stands on a page, what it asked for, and what it was answered |
| `n43-lib.mjs`, `lib.mjs`, `wk/wk.mjs`, `wk/serve.mjs` | The phone, the house asked as a reader, the WebKit and its keyboard, the export served to it |

**For the WebKit, once per machine:** `apt-get install -y webkit2gtk-driver xvfb`, and `mkdir -p /home/user/wk /home/user/logs`. Then, as root, `node wk/serve.mjs <the iPhone's export>` and `node wk/n43-wk.mjs` beside it.

**To send a picture in the made-up house,** its door (`house/door.mjs`) needs one line more, beside the other answers on `/storage/`:

```
if (/^\/storage\/v1\/bucket/.test(p)) return say(200, { name: "made-up" });
```
