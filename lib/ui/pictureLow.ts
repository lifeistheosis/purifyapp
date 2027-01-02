/**
 * Pages whose picture has a face where the bar's round buttons stand: "nothing over a face" (note N57, January 2, 2027).
 *
 * On a phone such a picture begins lower, by the class `picture-low` (app/pieces.css), and its top edge melts into the page
 * as its foot does. Each was opened and looked at under the buttons, at 434, 390 and 360 wide. The others keep the picture
 * from the screen's very top: their faces are clear of the buttons (Ephesus, the first of Constantinople, and the saints who
 * bow the other way). Above `md` the picture stands in a frame of its own, under no bar.
 */
const LOW: ReadonlySet<string> = new Set([
  "/saints/apostle-john",
  "/saints/apostle-peter",
  "/saints/archangel-michael",
  "/saints/basil-the-great",
  "/saints/gregory-theologian",
  "/councils/first-nicaea",
  "/councils/chalcedon",
  "/councils/second-constantinople",
  "/councils/third-constantinople",
  "/councils/second-nicaea",
]);

export function isPictureLow(address: string): boolean {
  return LOW.has(address);
}
