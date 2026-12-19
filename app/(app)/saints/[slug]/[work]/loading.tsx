import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { ReaderOutline } from "@/components/saints/SaintsOutlines";

// A work in the reader while it arrives (2.1): the reader's own outline (components/saints/SaintsOutlines.tsx).
// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function WorkLoading() {
  return (
    <AfterAMoment>
      <ReaderOutline />
    </AfterAMoment>
  );
}
