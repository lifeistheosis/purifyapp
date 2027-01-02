import { notFound } from "next/navigation";

import { T } from "@/components/i18n/T";
import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { MovedToSettings } from "@/components/settings/MovedToSettings";
import { SettingsClient } from "@/components/settings/SettingsClient";
import { getMessages } from "@/lib/i18n";
import { MOVED_PARTS, PART_TITLE, SETTINGS_PARTS, isMovedPart, isSettingsPart, movedPartHref } from "@/lib/settings/parts";

type Params = Promise<{ part: string }>;

// Every part is prerendered and nothing else is a page, which the apps' static export requires.
export const dynamicParams = false;

export function generateStaticParams() {
  return [...SETTINGS_PARTS, ...Object.keys(MOVED_PARTS)].map((part) => ({ part }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { part } = await params;
  const en = getMessages("en");
  return { title: isSettingsPart(part) ? `${en[PART_TITLE[part]]} · ${en["settings.title"]}` : en["settings.title"] };
}

/*
 * A part of Settings that fills a page of its own (lib/settings/parts.ts): the account, Your space, the downloads.
 * A server shell, as Settings' own: everything on it is held on the device, so the body is the client's. The bar
 * names the part and leads back to Settings; on a computer the name is the page's heading.
 *
 * The parts that came home to Settings itself (2.3, his note 11) keep their address, which leads to their section.
 */
export default async function SettingsPartPage({ params }: { params: Params }) {
  const { part } = await params;
  if (isMovedPart(part)) {
    return (
      <>
        <MobileTopBar titleKey="settings.title" back backFallback="/account" />
        <MovedToSettings to={movedPartHref(part)} />
      </>
    );
  }
  if (!isSettingsPart(part)) notFound();
  return (
    <>
      <MobileTopBar titleKey={PART_TITLE[part]} back backFallback="/settings" />
      <section className="min-h-screen px-4 py-6 md:px-8 md:py-16">
        <article className="mx-auto w-full max-w-[720px]">
          <header className="mb-10 hidden md:block native-md-hidden">
            <h1 className="text-title text-ink">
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
