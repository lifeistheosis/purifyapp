import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { SaintsRouteOutline } from "@/components/saints/SaintsOutlines";

// Every page below /saints waits inside this outline first (Next wraps them all), so it draws the page on its
// way: the list here, a saint, his web or a work in the reader below (components/saints/SaintsOutlines.tsx).
// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function SaintsLoading() {
  return (
    <AfterAMoment>
      <SaintsRouteOutline />
    </AfterAMoment>
  );
}
