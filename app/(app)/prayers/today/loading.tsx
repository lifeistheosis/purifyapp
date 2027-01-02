import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { AfterAMoment } from "@/components/ui/AfterAMoment";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

/**
 * The server leg of /prayers/today. Its first screen is one dark picture that comes with its words already in it
 * (components/today/FirstScreen.tsx), so what stands for it is the same dark, as tall as a screen: grey bars in the shape
 * of something else would be one more thing to see change. Without this file the route falls back to
 * app/(app)/prayers/loading.tsx, which is shaped for the Prayers index.
 *
 * On the website it carries the page's own phone bar, clear as it is over the picture. Without it the site's taller bar
 * stood there while the page came and then left, and the page moved up 73px. The unseen line is what the bar looks to:
 * with nothing to look to it turns solid.
 */
function TodayOutline() {
  return (
    <>
      {IS_STATIC_EXPORT ? null : <MobileTopBar titleKey="prayers.tabs.today" brand revealTitleOn="today-outline-line" overlay="day" />}
      <div className="min-h-screen bg-night">
        <div id="today-outline-line" aria-hidden className="h-px translate-y-[50vh]" />
      </div>
    </>
  );
}

export default function TodayLoading() {
  return (
    <AfterAMoment>
      <TodayOutline />
    </AfterAMoment>
  );
}
