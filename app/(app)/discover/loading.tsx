import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { Skeleton } from "@/components/ui/Skeleton";
import { placeOf } from "@/lib/discover/doorWall";
import "@/components/discover/door-wall.css";

/** The doors of a build with the shop, as every store build is. */
const DOORS = 12;

/**
 * Discover is an `async` server component: it awaits the locale and the full
 * topic registry before it can render anything, and until now that wait was a
 * blank night surface. This mirrors the real shape of the screen, so the swap
 * to content is a change of contents rather than a change of layout.
 *
 * The shape is the wall's own (components/discover/door-wall.css): its windows and its last two doors. Where the great
 * picture will stand there is only its name's place, since that picture has no edge.
 *
 * `cascade cascade-tight` for the same reason: the placeholders arrive in the
 * same order and at the same pace the real rows will.
 */
function DiscoverOutline() {
  return (
    <div className="bg-night">
      {/* Header strip: the title, the Premium pill, search and the bell. */}
      <div className="safe-pt">
        <div className="flex h-[calc(3.75rem+1px)] items-center justify-between gap-3 px-5">
          <Skeleton weight="strong" className="h-6 w-32" />
          <div className="flex shrink-0 items-center gap-3">
            <Skeleton weight="mid" rounded="rounded-pill" className="h-9 w-24" />
            <Skeleton weight="strong" rounded="rounded-full" className="h-8 w-8" />
            <Skeleton weight="strong" rounded="rounded-full" className="h-8 w-8" />
          </div>
        </div>
      </div>

      <div className="cascade cascade-tight px-5 pb-10 md:mx-auto md:max-w-[760px] lg:max-w-[880px]">
        <div className="flex h-[11.5rem] items-end pb-4">
          <Skeleton weight="strong" className="h-7 w-36" />
        </div>
        <div className="door-wall mt-3">
          {Array.from({ length: DOORS - 1 }, (_, i) => (
            <div key={i} data-place={placeOf(i + 1, DOORS)}>
              <Skeleton weight="faint" rounded="" className="door-frame" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function DiscoverLoading() {
  return (
    <AfterAMoment>
      <DiscoverOutline />
    </AfterAMoment>
  );
}
