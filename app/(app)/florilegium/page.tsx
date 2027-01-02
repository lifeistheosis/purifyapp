import { FlorilegiumGate } from "@/components/florilegium/FlorilegiumGate";
import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";

export const metadata = {
  title: "Florilegium",
  description:
    "Your own gatherings: collections of the verses and patristic lines that strike you, each with a note of your own. Kept on your device; synced with Purify Plus.",
};

/*
 * The Florilegium's first page, made new with a gathering's and a whole passage's (update notes, N12: "better florigelium
 * design and system"). Its name and one quiet line, and then what the reader kept (components/florilegium/FlorilegiaHub.tsx).
 * The flower, the line in italics and the line over the lists went: the page is known by what is in it.
 *
 * On a phone it wears the bar every screen under You wears (it is the first row of Saved): the way back, and the
 * Florilegium's name once the heading has gone up under it. A gathering is a page of its own, in the apps too
 * (lib/florilegium/href.ts), so opening one is a page switch and moves as one.
 */
export default function FlorilegiumPage() {
  return (
    <>
      <MobileTopBar titleKey="study.florilegium.title" back backFallback="/saved" revealTitleOn="florilegium-title" />
      <section data-florilegium-page="hub" className="px-5 pb-12 pt-5 md:px-8 md:py-14">
        <div className="mx-auto w-full max-w-[960px]">
          <header data-florilegium-head="" className="mb-5">
            <h1 id="florilegium-title" className="text-title leading-[1.12] text-ink">
              <T k="study.florilegium.title" />
            </h1>
            <p className="ui-line mt-1">
              <T k="study.florilegium.lead" />
            </p>
          </header>
          <FlorilegiumGate />
        </div>
      </section>
    </>
  );
}
