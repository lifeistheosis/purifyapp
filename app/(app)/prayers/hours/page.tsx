import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { BeginThisHour, HoursList } from "@/components/prayers/ways/Hours";
import { WayHead } from "@/components/prayers/ways/WayHead";

export const metadata = {
  title: "The Hours",
  description:
    "The Liturgical Hours, short prayers that sanctify the day. First, Third, Sixth, Ninth, and Compline.",
};

// The Hours (1.7, the owner's note 16; made anew for 2.1, N25): the drawing their card on Prayers wears, one button that
// begins the Hour the clock is in, and the five down the day. What the clock says is read on the device, after mount: this
// page ships into the static export, where a server's "now" would bake the build's hour into the app.
export default function HoursPage() {
  return (
    <>
      <MobileTopBar titleKey="ui.theHours" back backFallback="/prayers" revealTitleOn="hours-title" />
      <section className="prayer-page prayer-page-long" aria-labelledby="hours-title">
        <div className="prayer-two">
          <WayHead id="hours-title" title={<T k="ui.theHours" />} line={<T k="prayers.hours.meta" />} src="/art/parish.v2.webp" avif="/art/parish.v2.avif" at="50% 48%">
            <BeginThisHour />
          </WayHead>
          <HoursList />
        </div>
      </section>
    </>
  );
}
