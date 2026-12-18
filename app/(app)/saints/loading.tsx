import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { Skeleton, SkeletonText } from "@/components/ui/Skeleton";

// Mirrors app/(app)/saints/page.tsx: masthead, search field, then the page in
// three layers (his yes of 2026-12-18): the big card of today's saint, a row
// of the week's icons that scrolls sideways, and the list of saints as rows.
// The outline was a grid of cards until then, and before that a stack of
// tiles the cards did not match, so the layout jumped when the real content
// arrived. Same shape now.
function SaintsOutline() {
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

// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function SaintsLoading() {
  return (
    <AfterAMoment>
      <SaintsOutline />
    </AfterAMoment>
  );
}
