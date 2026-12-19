import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { SaintsRouteOutline } from "@/components/saints/SaintsOutlines";

// A saint's page, and inside it his web and his works: each takes its own outline
// (components/saints/SaintsOutlines.tsx), never this page's.
// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function SaintLoading() {
  return (
    <AfterAMoment>
      <SaintsRouteOutline />
    </AfterAMoment>
  );
}
