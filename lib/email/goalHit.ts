import { fullButton, ownAssets, ownLetter } from "./ownerKit";

/**
 * The email when he hits a goal (his word, 2026-11-24: "build the sender"). The goal hit, celebrated and nothing else:
 * its mark (the app's check in a circle of the level's tier colour, public/email/level-N.png), "Congratulations", the
 * goal by name, its level and its amount, one button. The panel does the explaining. His own mail, as the owner's brief
 * is, and on the same pieces since his note N53 (./ownerKit.ts): no reader's Unsubscribe; its switch is on his Goals
 * page. lib/email/__tests__/goalHit.test.ts holds it.
 */

export type GoalHit = {
  level: number;
  /** 1 (Easy, green) to 5 (Mythic, gold): the colour of its mark. */
  tier: number;
  name: string;
  /** Its amount, in words: "$750 a week". */
  amount: string;
  /** The day, as the masthead says it: "Monday, May 17". */
  date: string;
};

/** "You hit halfway", "You hit the first mark", and a name he gave a mark as he gave it. */
export const goalWords = (name: string) => (/^(The|A|An) /.test(name) || name === "Halfway" ? name.charAt(0).toLowerCase() + name.slice(1) : name);

export function goalHitEmail(m: GoalHit, links: { admin: string }): { subject: string; html: string } {
  const site = new URL(links.admin).origin;
  const goals = `${links.admin}#tab=goals`;
  const subject = `You hit ${m.name}`;
  const html = ownLetter({
    title: subject,
    preheader: `Congratulations: level ${m.level}, ${m.amount}.`,
    kind: m.date,
    mark: { src: `${site}/email/level-${m.tier}.png`, over: "Congratulations" },
    heading: `You hit ${goalWords(m.name)}`,
    line: `Level ${m.level} · ${m.amount}`,
    body: fullButton({ text: "Open your goals", href: goals }),
    foot: { change: { text: "Turn these off", href: goals } },
    site,
    assets: ownAssets(site),
  });
  return { subject, html };
}
