// The cross-section "Related study" block shown at the foot of every article.
// It is what makes the four modes one system: a doctrine article points to the
// controversies, councils, Fathers, and outward defenses around it; an
// apologetics response points back to the deeper doctrine instead of repeating
// it. Driven by the resolved relations from lib/theology/relations.
//
// 1.8, round 3 (r3-04): rows, not a cloud of pills. The owner's note 21 of
// build 80 made it a rule everywhere: "we should stop doing that". Each kind
// is named once, in the reader's language, over its rows.
//
// 1.9: at the foot of a topic, a heresy and an answer (components/theology/
// LeafPage.tsx) it is one part named in Lora over one raised tray, each row
// with its kind under its name, as the hub's own rows are drawn: a council's
// picture or a Father's face where it has one, and no icon tile. Since 2.1 a
// doctrine's page (./TopicReader.tsx) lists its own the same way, with the
// studies it leads to and its account in Orthodox History before these.

import Link from "next/link";

import { T } from "@/components/i18n/T";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { councilPicture } from "@/lib/councils/page";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { getSaint } from "@/lib/saints/saints";
import { hasAnyRelated, type RelatedGroups, type RelatedLink } from "@/lib/theology/relations";

import { CouncilMark } from "./CouncilMark";
import { FatherFace } from "./FatherFace";
import { LeafPart } from "./LeafPage";
import { WAY_TRAY } from "./wayStyle";

/** What kind of thing a related row is, under its name. */
export const GROUP_LABEL: Record<keyof RelatedGroups, string> = {
  doctrine: "study.doctrine",
  apologetics: "discover.tile.apologetics",
  heresies: "discover.tile.heresies",
  topics: "discover.tile.topics",
  councils: "nav.councils",
  saints: "footer.theFathers",
};

const ORDER: (keyof RelatedGroups)[] = [
  "doctrine",
  "apologetics",
  "heresies",
  "topics",
  "councils",
  "saints",
];

export function RelatedRail({ groups, title = <T k="study.related" /> }: { groups: RelatedGroups; title?: React.ReactNode }) {
  if (!hasAnyRelated(groups)) return null;
  return (
    <LeafPart id="related-title" title={title} count={relatedRows(groups).length} data-related="">
      <ul className={`${WAY_TRAY} mt-2.5`}>
        {relatedRows(groups).map(({ g, link }) => (
          <li key={link.href}>
            <Link href={link.href} className="ui-row">
              <RelatedMark group={g} link={link} />
              <span className="min-w-0 flex-1">
                <span lang="en" dir="ltr" className="block font-heading text-body font-semibold leading-[1.3] text-ink rtl:text-right">
                  {link.label}
                </span>
                <span className="mt-0.5 block font-sans text-ui text-quiet">
                  <T k={GROUP_LABEL[g]} />
                </span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-quiet rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </LeafPart>
  );
}

/** Everything related, each with its kind: by kind, and what has a picture after what has none, so the names stand in two even columns. */
export function relatedRows(groups: RelatedGroups): { g: keyof RelatedGroups; link: RelatedLink }[] {
  const rows = ORDER.flatMap((g) => groups[g].map((link) => ({ g, link })));
  const pictured = ({ g, link }: (typeof rows)[number]) => g === "saints" || (g === "councils" && Boolean(councilPicture(link.slug, IS_STATIC_EXPORT)));
  return [...rows.filter((r) => !pictured(r)), ...rows.filter(pictured)];
}

/** What a related row wears at its start: a Father's face or a council's picture, and nothing where it has none (no icon tile). */
export function RelatedMark({ group, link }: { group: keyof RelatedGroups; link: RelatedLink }) {
  if (group === "saints") {
    return <FatherFace father={{ slug: link.slug, name: link.label, iconUrl: getSaint(link.slug)?.iconUrl }} size={34} />;
  }
  if (group === "councils") return <CouncilMark slug={link.slug} />;
  return null;
}
