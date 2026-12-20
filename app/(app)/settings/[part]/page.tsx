import { notFound } from "next/navigation";

import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { SettingsClient } from "@/components/settings/SettingsClient";
import { getMessages } from "@/lib/i18n";
import { PART_TITLE, SETTINGS_PARTS, isSettingsPart } from "@/lib/settings/parts";

type Params = Promise<{ part: string }>;

// Every part is prerendered and nothing else is a page, which the apps' static export requires.
export const dynamicParams = false;

export function generateStaticParams() {
  return SETTINGS_PARTS.map((part) => ({ part }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { part } = await params;
  const en = getMessages("en");
  return { title: isSettingsPart(part) ? `${en[PART_TITLE[part]]} · ${en["settings.title"]}` : en["settings.title"] };
}

/*
 * One part of Settings on a page of its own (2.1, round 12, 7, his yes of 2026-12-20; lib/settings/parts.ts):
 * Settings keeps Reading, the settings used every day, and a row for each of the rest, which opens here. A server
 * shell, as Settings' own: everything on it is a preference held on the device, so the body is the client's.
 * The bar names the part and leads back to Settings; on a computer the name is the page's heading.
 */
export default async function SettingsPartPage({ params }: { params: Params }) {
  const { part } = await params;
  if (!isSettingsPart(part)) notFound();
  return (
    <>
      <MobileTopBar titleKey={PART_TITLE[part]} back backFallback="/settings" />
      <section className="bg-night min-h-screen px-4 py-6 md:px-8 md:py-16">
        <article className="mx-auto w-full max-w-[720px]">
          <header className="mb-10 hidden md:block native-md-hidden">
            <h1 className="font-display-serif text-heading text-paper leading-[1.05]">
              <T k={PART_TITLE[part]} />
            </h1>
          </header>
          <div>
            <SettingsClient part={part} />
          </div>
        </article>
      </section>
    </>
  );
}
