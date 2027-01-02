// A badge for the film (Purify Wrapped, N85): the same drawing the app shows, which is a part of the page, made a picture.

/** The badge, `wide` pixels across; null where it is not there. */
export async function drawBadge(svg: SVGSVGElement | null, wide: number): Promise<HTMLImageElement | null> {
  if (!svg) return null;
  const own = svg.cloneNode(true) as SVGSVGElement;
  own.setAttribute("width", String(wide));
  own.setAttribute("height", String(wide));
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(own))}`;
  return image.decode().then(
    () => image,
    () => null,
  );
}
