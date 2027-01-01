// What a list of drawn frames says (scripts/slow-phone.mjs). A phone draws sixty in a second; one that comes late stands on
// the glass for the time of those that never came, and those are the frames lost.

export const FRAME_MS = 1000 / 60;

/** `times`: when each frame was drawn, in ms. Between `from` and `to`: how many came, how many were lost, and the longest
 *  the screen stood still. A gap that is open at either end counts, or a page that stops as the finger lifts would read as
 *  one that never stopped. */
export function readFrames(times, from, to) {
  const at = [from, ...times.filter((t) => t > from && t < to), to];
  let lost = 0;
  let longest = 0;
  for (let i = 1; i < at.length; i++) {
    const gap = at[i] - at[i - 1];
    longest = Math.max(longest, gap);
    lost += Math.max(0, Math.round(gap / FRAME_MS) - 1);
  }
  return { drawn: at.length - 2, lost, longest: Math.round(longest) };
}

/**
 * What reached the glass, by the browser's own word. A scroll, and what moves by a transform or by fading, is drawn by a
 * thread of its own, so a page whose work is late can still glide; and it can be the other way round. `reports`: one for
 * each time the browser went for a frame, { id, at, state, moving }, where `moving` says that something should have moved
 * in it (a trace's PipelineReporter: frame_sequence, ts, state, affects_smoothness). A frame can be reported twice, for
 * the glass and for the page: it is lost only when neither came.
 */
export function readGlass(reports, from, to) {
  const frames = new Map();
  for (const r of reports) {
    if (r.at < from || r.at >= to) continue;
    const f = frames.get(r.id) ?? { came: false, lost: false };
    if (/^PRESENTED/.test(r.state)) f.came = true;
    else if (r.state === "DROPPED" && r.moving) f.lost = true;
    frames.set(r.id, f);
  }
  const all = [...frames.values()];
  const came = all.filter((f) => f.came).length;
  const lost = all.filter((f) => f.lost && !f.came).length;
  return { came, lost };
}

/** The pieces of work of 50 ms and more that touch the stretch, each as long as it was. */
export function longPieces(tasks, from, to) {
  const in_ = tasks.filter((t) => t.at < to && t.at + t.ms > from).map((t) => Math.round(t.ms));
  return { pieces: in_.length, worst: Math.max(0, ...in_), all: in_.reduce((a, b) => a + b, 0) };
}

/** The middle one of several tries, by what was lost on the glass and then in the page: one odd try says nothing, and a
 *  mean would carry it. Of two, the worse. */
export function middle(tries) {
  const by = [...tries].sort((a, b) => a.glass.lost - b.glass.lost || a.lost - b.lost || a.longest - b.longest);
  return by[Math.floor(by.length / 2)];
}
