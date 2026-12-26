import { ART_LIVE } from "./art";

/** Whether the rest of Silver Night is lit (./art.ts, ART_LIVE): the same answer for every reader, Testers mode or not. */
export function useArt(): boolean {
  return ART_LIVE;
}
