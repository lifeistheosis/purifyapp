import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { SaintWebOutline } from "@/components/saints/SaintsOutlines";

// The saint web while it arrives (1.8): its own shape (components/saints/SaintsOutlines.tsx).
// The outline waits a moment before it shows, so a page that is ready at
// once arrives as itself (lib/ui/loadingGrace.ts, 1.9).
export default function SaintWebLoading() {
  return (
    <AfterAMoment>
      <SaintWebOutline />
    </AfterAMoment>
  );
}
