import { PrayersMobile } from "@/components/mobile/PrayersMobile";
import { PrayersDesktop } from "@/components/prayers/PrayersDesktop";
import { chantIndex } from "@/lib/chants/registry.server";
import { chantShelf } from "@/lib/chants/shelf";
import { NotInApps } from "@/components/platform/NotInApps";

export const metadata = {
  title: "Prayers",
  description:
    "Daily prayer in the Orthodox tradition: today's rule, morning and evening rules, the prayer of the heart, akathists, the liturgical hours, and a beginner's path.",
};

// No `revalidate`: the catalog read makes this page dynamic on the web, and
// under `output: "export"` ISR does not exist. Everything day-dependent
// resolves on the device (Pray now, the rule, the Hour).

/*
 * Prayers, a phone's and a computer's (2.0). His word, 2026-11-29: "update this
 * page on desktop to match mobiles design but also have a optimized wed/windows
 * design", with his pick "Each thing once". The computer draws the phone's own
 * parts, laid out wide, each thing in one place: components/prayers/
 * PrayersDesktop.tsx says where each stands and what left. The phone's page is
 * components/mobile/PrayersMobile.tsx, as he picked it in 1.8.
 *
 * Until 2.0 the computer had a page of its own (2026-09-26): a hero with a row
 * of pills and the day beside it, then graphite cards. The pills were the
 * floating pills he set aside on 2026-11-10, and the day stands on Today.
 */
export default function PrayersPage() {
  // The covers on the chants door, read here on the server: the door is
  // handed a few addresses, not the library (lib/chants/shelf.ts).
  const chantCovers = chantShelf(chantIndex());

  return (
    <>
      <PrayersMobile chantCovers={chantCovers} />
      <NotInApps>
        <div className="hidden md:block native-md-hidden">
          <section className="relative bg-night min-h-[calc(100dvh-72px)] md:py-8">
            <PrayersDesktop chantCovers={chantCovers} />
          </section>
          <span aria-hidden className="page-end" />
        </div>
      </NotInApps>
    </>
  );
}
