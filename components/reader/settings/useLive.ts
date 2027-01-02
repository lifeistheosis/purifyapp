"use client";

import { useEffect, useState } from "react";

/** True once what it stands in has been drawn twice: a choice read from the device after the first draw does not glide in. */
export function useLive(): boolean {
  const [live, setLive] = useState(false);
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setLive(true));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return live;
}
