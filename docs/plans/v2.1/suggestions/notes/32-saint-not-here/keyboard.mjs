// A plain phone keyboard, for a picture of a page as it stands while a reader types. It is the phone's own and not the
// app's: only its room matters, so it is drawn grey and quiet.

/** What a keyboard takes of an Android screen, its strip of suggestions and the home bar with it. */
export const KEYS_HIGH = 300;

const ROWS = [
  [..."qwertyuiop"],
  [..."asdfghjkl"],
  ["shift", ..."zxcvbnm", "back"],
  ["?123", ",", "space", ".", "enter"],
];
const WIDE = { shift: 1.5, back: 1.5, "?123": 1.5, space: 5, enter: 1.5 };
const MARK = {
  shift: '<path d="M10 3 3 11h4v6h6v-6h4z"/>',
  back: '<path d="M7 4h11v12H7L2 10zM10 7.5l5 5M15 7.5l-5 5"/>',
  enter: '<path d="M16 5v6H4M8 7l-4 4 4 4"/>',
};

export async function keyboard(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: KEYS_HIGH }, deviceScaleFactor: 2 });
  await page.setContent(`<style>
*{margin:0;box-sizing:border-box}
body{width:${width}px;height:${KEYS_HIGH}px;background:#1b1c1f;font:400 21px Roboto,"DM Sans",Arial,sans-serif;color:#e4e5e8;padding:44px 3px 0}
.r{display:flex;justify-content:center;margin-bottom:9px;padding:0 var(--in,0)}
.k{flex:0 0 calc((100% - 6px)/10*var(--w,1));height:44px;padding:0 3px;text-align:center}
.k i{display:grid;place-items:center;height:100%;border-radius:7px;background:#35373b;font-style:normal}
.k.q i{background:#26282b;font-size:14px}
svg{width:20px;height:20px;fill:none;stroke:#c9cbd0;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.home{width:108px;height:4px;border-radius:2px;background:#6b6d73;margin:14px auto 0}
</style>${ROWS.map(
    (row) =>
      `<div class="r">${row
        .map((k) => `<div class="k${k.length > 1 && k !== "space" ? " q" : ""}" style="--w:${WIDE[k] ?? 1}"><i>${MARK[k] ? `<svg viewBox="0 0 20 20">${MARK[k]}</svg>` : k === "space" ? "" : k}</i></div>`)
        .join("")}</div>`,
  ).join("")}<div class="home"></div>`);
  const shot = await page.screenshot();
  await page.close();
  return shot;
}
