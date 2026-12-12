import { Skeleton } from "@/components/ui/Skeleton";

/**
 * The calendar's loading state.
 *
 * A skeleton earns its place only if the thing that replaces it lands in the
 * same position. Anything changed in PhoneCalendar.tsx's geometry has to
 * change here too.
 *
 * Since 2.1 the calendar is one page at every width (PhoneCalendar.tsx), and
 * so this draws its two shapes, chosen by the same lg breakpoint that widens
 * the page: below it the reckoning and Today, the month's name and its
 * chevrons, the weekdays, five weeks of days, the line of marks, then the
 * day's date, its fast and the first rows of its saints (on a tablet the same
 * column, 680px wide in the middle); from it the reckoning and Today across
 * the top, the month with its bordered days on the left and the chosen day on
 * the right, in the page's own columns.
 */
export function CalendarSkeleton() {
  return (
    <>
      <PhoneSkeleton />
      <div className="hidden lg:block">
        <DesktopSkeleton />
      </div>
    </>
  );
}

function PhoneSkeleton() {
  return (
    <div className="bg-night pb-10 md:mx-auto md:max-w-[680px] lg:hidden">
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <Skeleton weight="mid" rounded="rounded-pill" className="h-[54px] w-[146px]" />
        <Skeleton weight="faint" rounded="rounded-pill" className="h-11 w-[78px]" />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 px-5">
        <Skeleton weight="strong" className="h-6 w-40" />
        <div className="flex shrink-0 items-center gap-2">
          <Skeleton weight="faint" rounded="rounded-full" className="h-11 w-11" />
          <Skeleton weight="faint" rounded="rounded-full" className="h-11 w-11" />
        </div>
      </div>

      <div className="mt-3 px-3">
        <div className="grid grid-cols-7 pb-1.5" aria-hidden>
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex h-4 items-center justify-center">
              <div className="h-2.5 w-6 rounded bg-paper/10" />
            </div>
          ))}
        </div>
        {/* Five weeks, the most common month. A six-week month settles one
            row longer, a four-week February one shorter: guessing the month
            before it has loaded would be worse. */}
        <div className="grid grid-cols-7 gap-y-1" aria-hidden>
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="flex h-12 justify-center pt-[3px]">
              <div className="h-[30px] w-[30px] rounded-full bg-paper/[0.05]" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 px-5">
        {[88, 74, 72, 84, 68].map((w, i) => (
          <Skeleton key={i} weight="faint" className="h-3.5" style={{ width: w }} />
        ))}
      </div>

      <div className="mx-5 mt-6 border-t border-paper/10 pt-6">
        <Skeleton weight="strong" className="h-5 w-[78%]" />
        <div className="mt-4 flex items-start gap-3">
          <Skeleton weight="mid" rounded="rounded-full" className="h-10 w-10 shrink-0" />
          <div className="min-w-0 flex-1 space-y-2 pt-1">
            <Skeleton weight="mid" className="h-4 w-1/2" />
            <Skeleton weight="faint" className="h-3.5 w-[85%]" />
          </div>
        </div>
        <Skeleton weight="faint" className="mt-7 h-3 w-28" />
        <Skeleton weight="faint" rounded="rounded-2xl" className="mt-2 h-[120px] w-full" />
      </div>
    </div>
  );
}

function DesktopSkeleton() {
  // The page's own columns (PhoneCalendar.tsx at lg): 1200px wide with its
  // 32px sides, the month at 1.5 to the day's 1, 48px between them.
  return (
    <div className="bg-night pb-10">
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-x-12 px-8">
        <div className="col-span-2 flex items-center justify-between gap-3 pt-10">
          <Skeleton weight="mid" rounded="rounded-pill" className="h-[54px] w-[146px]" />
          <Skeleton weight="faint" rounded="rounded-pill" className="h-11 w-[78px]" />
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between gap-3">
            <Skeleton weight="strong" className="h-8 w-52" />
            <div className="flex shrink-0 items-center gap-2">
              <Skeleton weight="faint" rounded="rounded-full" className="h-11 w-11" />
              <Skeleton weight="faint" rounded="rounded-full" className="h-11 w-11" />
            </div>
          </div>
          {/* Weekday header, then the tiles: gapless and bordered, the way
              CalendarGrid draws them, so the grid does not reflow. 42 is
              monthGrid's full six weeks; a five-week month settles one row
              shorter, which is better than guessing the month before it
              has loaded. Deliberately not cascaded: a calendar reads as one
              object. */}
          <div className="mt-4 grid grid-cols-7 border-t border-l border-paper/12">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="border-r border-b border-paper/12 py-1.5" aria-hidden>
                <div className="mx-auto h-2.5 w-6 rounded bg-paper/10" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 border-l border-paper/12">
            {Array.from({ length: 42 }).map((_, i) => (
              <div key={i} className="aspect-square md:min-h-[84px] border-r border-b border-paper/12 bg-paper/[0.015]" aria-hidden />
            ))}
          </div>
        </div>

        <div className="cascade mt-8 space-y-4 pt-1.5">
          <Skeleton weight="strong" className="h-7 w-[70%]" />
          <div className="flex items-start gap-3 pt-2">
            <Skeleton weight="mid" rounded="rounded-full" className="h-10 w-10 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2 pt-1">
              <Skeleton weight="mid" className="h-4 w-1/2" />
              <Skeleton weight="faint" className="h-3.5 w-[85%]" />
            </div>
          </div>
          <Skeleton weight="faint" className="mt-7 h-3 w-28" />
          <Skeleton weight="faint" rounded="rounded-2xl" className="h-[160px] w-full" />
        </div>
      </div>
    </div>
  );
}
