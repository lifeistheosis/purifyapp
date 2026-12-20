import { SaintsBrowser } from "@/components/saints/SaintsBrowser";
import { ArtHead } from "@/components/art/ArtHead";
import { SaintSearch } from "@/components/saints/SaintSearch";
import { T } from "@/components/i18n/T";

export const metadata = {
  title: "Saints",
  description:
    "Lives and writings of the Eastern Orthodox saints.",
};

export default function SaintsPage() {
  return (
    // Mobile spent 64px of a 812px screen on empty padding above the
    // eyebrow, so the masthead alone filled the fold and the first saint sat
    // below it. Desktop is unchanged.
    <section className="bg-night px-5 md:px-8 pt-8 pb-12 md:py-24">
      <div className="mx-auto max-w-[1200px] w-full cascade">
        {/* Silver Night: this place's picture as its head, carried from its Discover door (2.0, components/art/ArtHead.tsx). */}
        <ArtHead place="saints" />
        {/* The page's name as its title, and one short lead (2.1, round 12, 14, his yes of 2026-12-20). Until
            then "Lives and writings" stood over it beside a cross, and its Greek name under it. */}
        <header className="border-b border-paper/8 pb-7 md:pb-10">
          {/* 48px was a desktop hero size wearing a phone's clothes. The
              step to `sm` keeps the large treatment everywhere it fits. */}
          <h1 className="font-display-serif text-heading sm:text-display md:text-display-lg text-paper leading-[0.98] tracking-[-0.01em]">
            <T k="saints.h1" />
          </h1>
          <p className="mt-5 md:mt-6 max-w-[620px] font-sans text-ui md:text-body text-paper/75 leading-relaxed">
            <T k="saints.indexLead" />
          </p>
        </header>

        <SaintSearch className="mt-8 max-w-[640px]" />

        <SaintsBrowser />
      </div>
    </section>
  );
}
