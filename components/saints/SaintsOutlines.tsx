"use client";

import { usePathname } from "next/navigation";

import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";

/**
 * The outlines of the saints' pages (moved here from their loading.tsx files in 2.1), and which one an address
 * takes. A loading.tsx wraps every page below its folder, so /saints/<saint>/<work> borrowed the two above it:
 * the saints list's outline, then a saint page's (his report of 2026-12-19, docs/plans/v2.1/bugs/back-and-book/).
 * Each loading.tsx under /saints now draws the outline of the page being opened (usePathname, which in an outline
 * is the page on its way, as components/ui/AfterAMoment.tsx reads it), and never another page's.
 */
export type SaintsOutlineKind = "list" | "saint" | "web" | "reader" | null;

/** The outline an address under /saints takes; null for an address with none (an icon's file). */
export function saintsOutlineKind(pathname: string): SaintsOutlineKind {
  const parts = pathname.split(/[?#]/)[0].split("/").filter(Boolean);
  if (parts[0] !== "saints") return null;
  if (parts[1] === "icons") return null;
  if (parts.length === 1) return "list";
  if (parts.length === 2) return "saint";
  if (parts.length === 3) return parts[2] === "web" ? "web" : "reader";
  return null;
}

/** The outline of the page on its way, under /saints. */
export function SaintsRouteOutline() {
  const kind = saintsOutlineKind(usePathname() ?? "/saints");
  if (kind === "list") return <SaintsOutline />;
  if (kind === "saint") return <SaintOutline />;
  if (kind === "web") return <SaintWebOutline />;
  if (kind === "reader") return <ReaderOutline />;
  return <div aria-hidden className="min-h-[100svh] bg-night" />;
}

// Mirrors app/(app)/saints/page.tsx: masthead, search field, then the page in
// three layers (his yes of 2026-12-18): the big card of today's saint, a row
// of the week's icons that scrolls sideways, and the list of saints as rows.
// The outline was a grid of cards until then, and before that a stack of
// tiles the cards did not match, so the layout jumped when the real content
// arrived. Same shape now.
export function SaintsOutline() {
  return (
    // Padding must track app/(app)/saints/page.tsx exactly, or the masthead
    // jumps when the real content swaps in.
    <section className="bg-night px-5 md:px-8 pt-8 pb-12 md:py-24">
      <div className="mx-auto max-w-[1200px] w-full cascade">
        <Skeleton weight="strong" className="h-3 w-20" />
        <Skeleton weight="strong" className="mt-4 h-12 md:h-14 w-72" />
        <SkeletonText lines={2} className="mt-6 max-w-[640px]" />
        <Skeleton
          weight="mid"
          rounded="rounded-pill"
          className="mt-8 h-12 w-full max-w-[640px]"
        />

        {/* The big card: the icon (160 by 216), the name and the life. */}
        <div className="mt-10 rounded-xl border border-white/8 p-6 md:p-8 flex flex-col sm:flex-row items-start gap-6 md:gap-8">
          <Skeleton weight="mid" rounded="rounded-lg" className="h-[216px] w-[160px] shrink-0" />
          <div className="min-w-0 w-full flex-1 space-y-3">
            <Skeleton weight="faint" className="h-3 w-24" />
            <Skeleton weight="strong" className="h-8 w-[70%]" />
            <SkeletonText lines={3} className="max-w-[640px]" />
          </div>
        </div>

        {/* The week: icons (96 by 128) on a row that runs off the screen. */}
        <div className="mt-10 flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} weight="mid" rounded="rounded-lg" className="h-32 w-24 shrink-0" />
          ))}
        </div>

        {/* The list: the icon (48 by 64), the name and the feast, a row 81px tall. */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="flex min-h-[64px] items-center gap-3 py-2">
              <Skeleton weight="mid" rounded="rounded-md" className="h-16 w-12 shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton weight="strong" className="h-4 w-[70%]" />
                <Skeleton weight="faint" className="h-3 w-[40%]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * A saint's page while it arrives (1.7, and its doors of 1.8): the shape of
 * the page it becomes. On a phone, the icon's place at the top, the name and
 * its line, the row of the request, the doors (round 3b D), and the first
 * paragraphs; on a tablet and a computer, the picture beside the name.
 */
export function SaintOutline() {
  return (
    <div className="bg-night px-5 md:px-8">
      <div className="mx-auto w-full max-w-[1100px]">
        <div className="cascade pb-6 pt-6 md:grid md:grid-cols-[220px_minmax(0,1fr)] md:items-end md:gap-10 md:pb-10 md:pt-14 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="flex justify-center md:block">
            <Skeleton weight="mid" rounded="rounded-[12px]" className="h-[260px] w-[185px] md:h-[300px] md:w-full" />
          </div>
          <div className="mt-6 flex flex-col items-center md:mt-0 md:items-start">
            <Skeleton weight="strong" className="h-9 w-[70%] max-w-[380px] md:h-12" />
            <Skeleton weight="faint" className="mt-3 h-4 w-56" />
            <div className="mt-5 flex w-full max-w-[420px] items-center gap-2">
              <Skeleton weight="faint" rounded="rounded-pill" className="h-11 w-11 shrink-0" />
              <Skeleton weight="mid" rounded="rounded-pill" className="h-11 flex-1" />
              <Skeleton weight="faint" rounded="rounded-pill" className="h-11 w-11 shrink-0" />
            </div>
            <Skeleton weight="faint" className="mt-3 h-3 w-32" />
          </div>
        </div>

        <div className="mx-auto mt-2 grid w-full max-w-[420px] grid-cols-3 gap-2 md:mx-0">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} weight="faint" rounded="rounded-[16px]" className="h-[74px]" />
          ))}
        </div>

        <div className="mt-8 cascade space-y-8 pb-16">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonText key={i} lines={4} className="max-w-[680px] space-y-2.5" />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The saint web while it arrives (1.8): its own shape, not the saint page's.
 * A row of chips, the saint in the middle and a few around him, and the sheet
 * at the foot.
 */
export function SaintWebOutline() {
  const around = [
    { left: "86%", top: 170 },
    { left: "14%", top: 170 },
    { left: "50%", top: 40 },
    { left: "50%", top: 302 },
  ];
  return (
    <div className="saint-web-outline bg-night px-5 md:px-8">
      <div className="mx-auto w-full max-w-[1100px] pt-4 md:pt-14">
        <div className="cascade flex gap-[7px]">
          {[40, 72, 64].map((w, i) => (
            <Skeleton key={i} weight="faint" rounded="rounded-pill" className="h-8" style={{ width: w }} />
          ))}
        </div>
        <div className="relative mx-auto mt-2 h-[380px] w-full max-w-[560px]">
          <Skeleton weight="mid" rounded="rounded-full" className="absolute left-1/2 top-[122px] h-24 w-24 -translate-x-1/2" />
          {around.map((p, i) => (
            <Skeleton
              key={i}
              weight="faint"
              rounded="rounded-full"
              className="absolute h-12 w-12 -translate-x-1/2"
              style={{ left: p.left, top: p.top }}
            />
          ))}
        </div>
        <Skeleton weight="faint" rounded="rounded-[26px]" className="mx-auto mt-3 h-[150px] w-full max-w-[560px]" />
      </div>
    </div>
  );
}

/**
 * A work in the reader while it arrives (2.1, his report of 2026-12-19: "clicking on a new book starts on this
 * wrong screen", docs/plans/v2.1/bugs/back-and-book/): the reader's own shape. Its bar of round plates (back
 * and the menu), so the website's own bar steps aside as it does over the reader (app/globals.css,
 * html:has([data-mobile-topbar])), the book's cover at the top, the part's name, the work's line and the place
 * in Scripture under it, a short rule, and the first paragraphs. Until then the book opened on the saints list's
 * outline and then a saint page's, both under the website's bar and over its footer, as the reader never is.
 */
export function ReaderOutline() {
  return (
    <>
      <MobileTopBar plates back backFallback="/reading" />
      <section className="min-h-[100svh] bg-night px-5 md:px-8 under-plates md:pt-16">
        <div className="mx-auto w-full max-w-[1100px]">
          <div className="cascade flex flex-col items-center pt-4 md:pt-6">
            <Skeleton weight="mid" rounded="rounded-[10px]" className="h-[210px] w-[160px]" />
            <Skeleton weight="strong" className="mt-9 h-10 w-44 md:h-12 md:w-56" />
            <Skeleton weight="faint" className="mt-5 h-3.5 w-64" />
            <Skeleton weight="faint" className="mt-4 h-5 w-36" />
            <Skeleton weight="faint" className="mt-6 h-px w-8" />
          </div>
          <div className="cascade mx-auto mt-8 max-w-[680px] space-y-8 pb-16">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonText key={i} lines={5} className="space-y-3" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
