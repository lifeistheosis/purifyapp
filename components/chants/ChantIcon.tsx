"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { CrossPlate } from "@/components/ui/CrossPlate";
import { keepCover, keptCover } from "@/lib/chants/keptCovers";
import type { Chant } from "@/lib/chants/types";
import { iconTile } from "@/lib/chants/wholeIcon";
import { cn } from "@/lib/cn";

// On the server there is no picture to read, and useLayoutEffect only warns (as components/chants/ChantCover.tsx).
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * A chant's icon, whole (2.2, N15 and N49; lib/chants/wholeIcon.ts): nothing written on it, nothing drawn round it, no
 * light and no shadow. Its box gives its size and its corners. A chant with no whole icon wears its square, and one
 * whose picture cannot be reached the plate with the cross, as a cover does (ChantCover.tsx).
 *
 * It comes with its page. `first` is for one the screen opens on: an <img> that is not lazy and has no onLoad prop is
 * one React waits for before it shows the page it is switching to (components/reading/FeaturedWork.tsx, ONE ARRIVAL), so
 * its arrival is heard on the element itself. One that comes later than its page is never seen half arrived: it stands
 * unseen until all of it is here, then comes in on the app's motion. One shown before in this visit is drawn from its
 * kept copy, in the first frame (lib/chants/keptCovers.ts).
 */
export function ChantIcon({
  cover,
  size,
  first = false,
  carry,
  carryInto,
  className,
}: {
  cover?: Chant["cover"];
  /** The whole icon, or the small copy of it a tile wears. */
  size: "whole" | "tile";
  /** On the screen as its page opens. */
  first?: boolean;
  /** The picture's name as it travels into the page its link opens, and of the one it takes (lib/ui/routeMotion.ts). */
  carry?: string;
  carryInto?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<readonly string[]>([]);
  const own = cover?.whole ? (size === "tile" ? iconTile(cover.whole) : cover.whole) : null;
  const src = [own, cover?.src].find((s): s is string => Boolean(s) && !failed.includes(s!)) ?? null;
  const box = cn("relative overflow-hidden", className);
  if (!cover || !src) return <CrossPlate size={size === "whole" ? "hero" : "card"} className={box} />;
  return (
    <div data-cover="img" data-carry={carry} data-carry-into={carryInto} className={cn("bg-card", box)}>
      <IconPicture key={src} src={src} alt={cover.alt} first={first} onFail={setFailed} />
    </div>
  );
}

function IconPicture({
  src,
  alt,
  first,
  onFail,
}: {
  src: string;
  alt: string;
  first: boolean;
  onFail: (add: (failed: readonly string[]) => readonly string[]) => void;
}) {
  const ref = useRef<HTMLImageElement>(null);
  // Read once, as the picture is first drawn: its kept copy, or none yet.
  const [kept] = useState(() => keptCover(src));
  const [here, setHere] = useState<"no" | "with-its-page" | "later">(kept === null ? "no" : "with-its-page");
  const fail = useCallback(() => onFail((failed) => [...failed, src]), [onFail, src]);

  useIsoLayoutEffect(() => {
    const img = ref.current;
    if (!img || kept !== null) return;
    const arrived = (how: "with-its-page" | "later") => {
      setHere(how);
      void keepCover(src);
    };
    // Here already, or gone wrong before the page could listen: read from the <img> itself, before the frame is painted.
    if (img.complete) {
      if (img.naturalWidth === 0) fail();
      else arrived("with-its-page");
      return;
    }
    const load = () => void img.decode().then(
      () => arrived("later"),
      () => arrived("later"),
    );
    img.addEventListener("load", load);
    img.addEventListener("error", fail);
    return () => {
      img.removeEventListener("load", load);
      img.removeEventListener("error", fail);
    };
  }, [fail, kept, src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are.
    <img
      ref={ref}
      src={kept ?? src}
      alt={alt}
      loading={first || kept !== null ? "eager" : "lazy"}
      fetchPriority={first ? "high" : undefined}
      decoding={first || kept !== null ? "sync" : "async"}
      data-here={here}
      className="chant-icon absolute inset-0 h-full w-full object-cover"
    />
  );
}
