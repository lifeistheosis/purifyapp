"use client";

import { useSyncExternalStore } from "react";

import { CHANT_DOORS, CHANT_DOOR_EVENT, chantDoorFromHash, keepChantDoor, type ChantDoor } from "@/lib/chants/doors";

/**
 * Which part of a chant's page is open (1.8, sheet r3-18 B, the owner's pick of 2026-10-31): its words, its about, or
 * the list of its versions. It is kept in the address (lib/chants/doors.ts), as a saint's page keeps its doors
 * (components/saints/SaintDoors.tsx): read in the first render on the device, written with replaceState so Back leaves
 * the page. The page draws them (ChantPage.tsx): Words and About as the switch over what they show, Versions as the
 * list its language opens.
 *
 * Each tab is `chant-tab-<door>` and controls `chant-panel-<door>`: no element is named as a door is, or the browser
 * would scroll to it.
 */
function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(CHANT_DOOR_EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(CHANT_DOOR_EVENT, onChange);
  };
}

/** The door open now, from the address; Words on the server and before the device has read it. */
export function useChantDoor(): ChantDoor {
  return useSyncExternalStore(
    subscribe,
    () => chantDoorFromHash(window.location.hash),
    () => CHANT_DOORS[0],
  );
}

/** Open a door: kept in the address, and every reader of it hears. */
export function openChantDoor(door: ChantDoor): void {
  keepChantDoor(door, window);
}
