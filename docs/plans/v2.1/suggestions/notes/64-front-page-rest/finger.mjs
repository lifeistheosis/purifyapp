// A finger on the glass, by hand: strokes of a real hand's length and speed (the browser's own made-up touch gesture does
// not move a page that is shown as a phone's). far > 0 goes down the page.
export async function finger(cdp, page, far, { speed = 1400, x = 195, height = 844 } = {}) {
  const long = Math.round(height * 0.62);
  const way = Math.sign(far);
  let left = Math.abs(far);
  while (left > 4) {
    const stroke = Math.min(long, left) + 15; // the first few points of a stroke are not taken as a scroll
    const from = way > 0 ? height * 0.82 : height * 0.18;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
    const t0 = Date.now();
    for (let done = 0; done < stroke; ) {
      done = Math.min(stroke, ((Date.now() - t0) / 1000) * speed);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: from - way * done }] });
      await new Promise((ok) => setTimeout(ok, 8));
    }
    await new Promise((ok) => setTimeout(ok, 40)); // it rests before it lifts, so that the page does not fly on
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    left -= Math.min(long, left);
  }
}
