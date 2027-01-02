// One picture of stones that stands still, on a canvas of its own (N85): the door on You, the end of the story, the look.

import type { StoneColors } from "./stones/draw";
import { flatPainter } from "./stones/draw";
import { HANDS } from "./play";
import type { Picture } from "./stones/pictures";
import { placed } from "./stones/shapes";
import { Wall } from "./stones/wall";

/** Draws `picture`, whose box is `box`, over the whole canvas. */
export async function stillPicture(canvas: HTMLCanvasElement, picture: Picture, box: { w: number; h: number }, colors: StoneColors): Promise<void> {
  const family = getComputedStyle(canvas).fontFamily;
  await document.fonts.load(`850 100px ${family}`, "0123456789").catch(() => {});
  const wide = canvas.clientWidth;
  const painter = wide ? flatPainter(canvas) : null;
  if (!painter) return;
  const steps = picture.steps({ ...HANDS.full, family });
  let laid = steps.next();
  while (!laid.done) laid = steps.next();
  const k = wide / box.w;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const stage = { w: wide, h: box.h * k, cx: wide / 2, cy: (box.h * k) / 2 };
  const wall = new Wall(painter, laid.value.n, stage, HANDS.full.pitch);
  painter.color(colors);
  wall.resize(Math.round(stage.w * dpr), Math.round(stage.h * dpr), stage);
  wall.stand(placed(laid.value, k, 0, 0));
  wall.draw({ seconds: 1 });
}
