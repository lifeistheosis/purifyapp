"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The email as a reader gets it, in a sealed frame: no script runs in it, nothing
 * in it reaches the panel, and its own styles stand apart from the panel's. Its
 * height follows the email, so it reads as one page with no scroll of its own.
 *
 * `picture`: inside a card (the gift's step, components/admin/tabs/GiftLetterStep.tsx) it runs to the card's own edges
 * with no second frame, and a tap on its button leads nowhere.
 */
export function EmailFrame({ html, picture = false }: { html: string; picture?: boolean }) {
  const ref = useRef<HTMLIFrameElement | null>(null);
  const [height, setHeight] = useState(720);
  useEffect(() => {
    const fit = () => {
      const doc = ref.current?.contentDocument;
      if (doc?.documentElement) setHeight(Math.min(9000, Math.max(320, doc.documentElement.scrollHeight)));
    };
    const frame = ref.current;
    frame?.addEventListener("load", fit);
    window.addEventListener("resize", fit);
    fit();
    return () => {
      frame?.removeEventListener("load", fit);
      window.removeEventListener("resize", fit);
    };
  }, [html]);
  return (
    <iframe
      ref={ref}
      title="The email as a reader gets it"
      srcDoc={html}
      sandbox="allow-same-origin"
      referrerPolicy="no-referrer"
      className={"block w-full " + (picture ? "pointer-events-none border-y" : "rounded-[var(--adm-radius-sm)] border")}
      style={{ height, borderColor: "var(--adm-line)", background: "var(--adm-panel-2)" }}
    />
  );
}
