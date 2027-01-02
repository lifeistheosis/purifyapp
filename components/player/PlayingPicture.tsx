"use client";

import { ChantIcon } from "@/components/chants/ChantIcon";
import { CrossPlate } from "@/components/ui/CrossPlate";
import { cn } from "@/lib/cn";
import type { AudioSnapshot } from "@/lib/prayers/persistentAudioStore";

import { CoverArt, plateSize } from "./CoverArt";

/** What the player holds of a picture: a square for the lock screen, and the whole icon where it has one. */
export type Playing = Pick<AudioSnapshot, "art" | "artFallback" | "icon">;

/** How wide the picture of what plays is for its height: an icon is four by five, a book's cover is a square. */
export const pictureShape = (audio: Pick<Playing, "icon">): number => (audio.icon ? 0.8 : 1);

/**
 * The picture of what is playing (2.2, N49), the same one in the small player, in the full one and in the corner of its
 * words: whole, with nothing written on it. A chant shows its icon, four by five; a chapter read aloud its book's saint, a
 * square. Until 2.2 every picture was cut to a square, and in the small player to a disc of 36px: of an icon a cheek was left.
 *
 * Its box gives its size and its corners. What is playing stands beside it in words, so it is not read aloud.
 */
export function PlayingPicture({ audio, large = false, className }: { audio: Playing; large?: boolean; className?: string }) {
  const { art, artFallback, icon } = audio;
  if (icon) return <ChantIcon cover={{ src: art ?? icon, whole: icon }} size={large ? "whole" : "tile"} first className={className} />;
  const px = large ? 400 : 56;
  return (
    <div className={cn("relative overflow-hidden bg-card", className)}>
      {art ? (
        <CoverArt src={art} fallback={artFallback} size={px} className="absolute inset-0 h-full w-full object-[50%_18%]" />
      ) : (
        <CrossPlate size={plateSize(px)} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
