// Every saint a picture, but the named few still waiting for one (build 93
// note 12; the pre-build gate's part 3, CLAUDE.md: "no saint and no work
// stands without a picture unless it is on the named list of permissions
// awaited"). His words, 2026-11-11: "Ensure every single saint has a icon
// photo". The works have their own list (lib/reading/__tests__/
// coverArt.test.ts, WAITING); this is the saints' pages.
//
// A saint with no picture stands here by name with what he waits for:
//   permission  a modern icon, until its painter or monastery gives written
//               permission (docs/1.9-build/ICON-PERMISSIONS.md, Admin's
//               letters); the only kind the gate lets through
//   search      no free picture has passed yet, and the chat named is
//               looking (an old icon, or the oldest public-domain picture
//               whose freedom can be shown in its row)
//   his word    a picture found, waiting on the owner
// Each leaves this list in the commit that gives him his picture, and a
// saint with no picture who is not named here fails it.
//
// What would go wrong if this broke: a saint on the plain plate that no one
// is looking for, or a test build cut while a saint waits on a search
// rather than a permission.

import { describe, expect, it } from "vitest";

import { SAINTS } from "@/lib/saints/saints";

const WAITING: Record<string, string> = {
  // Modern saints, the owner's word of 2026-11-10 ("modern saints on the
  // plate until a painter or monastery gives written permission"); who to
  // write to is in docs/1.9-build/ICON-PERMISSIONS.md.
  "paisios-the-athonite": "permission: the Hesychasterion of St John the Theologian, Souroti",
  "porphyrios-of-kavsokalyvia": "permission: Efstathios Giannis, through the Church of Greece's Synodal Committee on Divine Worship",
  "silouan-the-athonite": "permission: the Monastery of St John the Baptist, Tolleshunt Knights (St Sophrony's icon of 1988)",
  "justin-popovic": "permission: the Eparchy of Valjevo",
  "cleopas-of-sihastria": "permission: the Romanian Patriarchate (the icon of 2024, Răzvan and Mihaela Bădescu)",
  "sofian-of-antim": "permission: the Romanian Patriarchate (the icon of 2024, Răzvan and Mihaela Bădescu)",
  "dumitru-staniloae": "permission: the Romanian Patriarchate (the icon of 2024, Răzvan and Mihaela Bădescu)",
  // Updates 2's search (build 93 note 12), at Commons' pace.
  "symeon-the-new-theologian": "permission: the Monastery of the Virgin Mary the Consolatory, Brownsburg-Chatham, Quebec (no older picture of him is free)",
  "xenia-of-petersburg": "permission: Holy Cross Monastery, Wayne, West Virginia (glorified in 1988; no picture of her is free)",
  // November's and December's saints are the November and December chat's
  // (docs/1.9-build/notes/november-saints.md, december-saints.md).
  "arsenius-of-prislop": "permission: the Diocese of Deva and Hunedoara (the Church's icon of 2025; its painter not named)",
  "iakovos-of-evia": "permission: Lydia Gourioti, iconographer",
  "sophrony-of-essex": "permission: the Monastery of St John the Baptist, Tolleshunt Knights (Sister Gabriela's icon)",
  "philoumenos-of-jacobs-well": "permission: the Holy Metropolis of Morphou (the icons of Hieromonk Ambrosios, 2009, and Michalis Koullepos, 1999)",
  "gabriel-of-georgia": "permission: the Georgian Patriarchate (no icon with a named painter found; its address not yet confirmed from its own site)",
  "theodota-mother-of-the-unmercenaries": "permission: the Byzantine and Christian Museum, Athens (to say which St Theodota its mural BXM 1371 is; no icon of her with a named maker found)",
  "marcian-of-cyrrhus": "permission: the Orthodox Church in America (the unsigned icon on its page for him)",
  "nicander-and-hermas": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "lazarus-of-galesion": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "onesiphorus-and-porphyrius": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "arsenius-of-cappadocia": "permission: the Hesychasterion of St John the Theologian, Souroti",
  "zacchaeus-and-alphaeus": "permission: no icon of them found yet, so no one to write to",
  "irenarchus-and-the-seven-women": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  // The uncleared pictures of 2026-11-11 (the arbiter, 15:09): one whose saint has no old picture that is free.
  "hermione-of-ephesus": "permission: the Holy Metropolis of Chios, for the Church of St Hermione at Thymiana (an old icon of theirs)",
  "elias-of-murom": "permission: the Orthodox Church in America (the unsigned icon on its page for him)",
  // January's saints (1.9): twenty took their pictures in the January chat's
  // pushes 2 and 3, and the Prophet Micaiah his, Jan Luyken's scene of his
  // witness before the kings (2026-11-11; docs/1.9-build/notes/
  // january-saints.md). St George waits on a letter.
  // St Nicholas Cabasilas (the arbiter's word of 2026-11-11, 15:09: no
  // uncleared picture left showing): his icon had no source, and no picture
  // of him is old enough to be free (he was glorified in 1983); the only one
  // Commons carries came from a forum with no painter's leave.
  "nicholas-cabasilas": "permission: no icon of him with a named maker found yet (docs/1.9-build/ICON-PERMISSIONS.md)",
  "george-the-chozebite": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "castinus-of-byzantium": "search: no public-domain icon of him found yet",
  "arsacius-of-constantinople": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "atticus-of-constantinople": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "sisinnius-of-constantinople": "search: no public-domain icon of him found yet",
  "maximian-of-constantinople": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "flavian-of-constantinople": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "gennadius-of-constantinople": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "macedonius-ii-of-constantinople": "search: no public-domain icon of him found yet",
  "john-ii-of-constantinople": "search: no public-domain icon of him found yet",
  "epiphanius-of-constantinople": "search: no public-domain icon of him found yet",
  "john-scholasticus-of-constantinople": "search: no public-domain icon of him found yet",
  "cyriacus-of-constantinople": "search: no public-domain icon of him found yet",
  // The saints readers asked for (2.1, 2026-12-13). St Ivan's one icon is a
  // modern one: Commons carries it as a ninth-century work in the public
  // domain, which it plainly is not, so it was not taken.
  "ivan-of-bohemia": "permission: the Orthodox Church in the Czech Lands (the icon of him on its calendar, kalendar.or.cz; its painter not named)",
  // The Elders of Optina were glorified from 1996, and every icon of the
  // fourteen together is modern.
  "optina-elders": "permission: the Optina Monastery (Vvedensky Optina Pustyn), for its icon of the Synaxis",
  // A reader asked for him (2026-12-18). Every icon of him is modern (glorified 1994). Commons marks the photograph
  // of him as a priest at Tsarskoye Selo (1916) as free and names no photographer, so nothing there proves it
  // (docs/plans/saints/icons/README.md).
  "john-kochurov": "search: his photograph of 1916 at Tsarskoye Selo, until who took it is known; St Catherine's Cathedral there is the one to ask",
  "thomas-i-of-constantinople": "search: no public-domain icon of him found yet",
  "thomas-ii-of-constantinople": "search: no public-domain icon of him found yet",
  "constantine-i-of-constantinople": "search: no public-domain icon of him found yet",
  "theodore-i-of-constantinople": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "patriarchs-john-and-george": "search: no public-domain icon of them found yet",
  "paul-iii-of-constantinople": "search: no public-domain icon of him found yet",
  "callinicus-i-of-constantinople": "search: the one picture found on Commons is too small to show (120 pixels wide) and names no source",
  "cyrus-of-constantinople": "search: no public-domain icon of him found yet",
  "antony-kauleas-of-constantinople": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  "stephen-ii-of-constantinople": "search: the one picture found, from the Madrid Skylitzes, is too small and worn to show (120 pixels wide)",
  "tryphon-of-constantinople": "search: the one picture found, from the Madrid Skylitzes, is too small to show (120 pixels wide)",
  "nicholas-chrysoberges-of-constantinople": "search: no public-domain icon of him found yet",
  "sergius-ii-of-constantinople": "search: no public-domain icon of him found yet",
  "eustathius-of-constantinople": "search: no public-domain icon of him found yet",
  "constantine-leichoudes-of-constantinople": "search: no public-domain icon of him found yet",
  "john-xiphilinos-of-constantinople": "search: no public-domain icon of him found yet (Commons holds only his lead seal)",
  "cosmas-i-of-constantinople": "search: no public-domain icon of him found yet",
  "leo-styppes-of-constantinople": "search: no public-domain icon of him found yet",
  "arsenius-autoreianos-of-constantinople": "search: no public-domain icon of him found yet",
  "joseph-i-of-constantinople": "search: no public-domain icon of him found yet (Commons holds only his lead seal)",
  "athanasius-i-of-constantinople": "search: no public-domain icon of him alone found yet (the Menaion icon of October is too small to cut)",
  "philotheus-kokkinos-of-constantinople": "search: no public-domain icon of him found yet",
  "dionysius-i-of-constantinople": "search: no public-domain icon of him found yet",
  // The ten great saints (docs/plans/saints/README.md): those whose picture is still looked for.
  "macrina-the-younger": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/patches.md)",
  // Saints of Spain and Portugal (docs/plans/update-notes/saints/hispanic-saints.md): what was looked for stands in the sheet of each.
  "vincent-of-zaragoza": "his word: found, and in his own test build; it waits for one who knows icons (docs/plans/update-notes/saints/icons.md)",
  "fructuosus-of-tarragona": "search: no old icon of him with clear rights found yet",
  "hermenegild": "search: no old icon of him with clear rights found yet",
  "leander-of-seville": "search: no old icon of him with clear rights found yet",
  "eulalia-of-barcelona": "search: no old icon of her with clear rights found yet",
  "pacian-of-barcelona": "search: no old icon of him with clear rights found yet",
  "eulogius-of-cordoba": "search: no old icon of him with clear rights found yet",
  "martin-of-braga": "search: no old icon of him with clear rights found yet",
  "isaac-of-cordoba": "search: no old icon of him with clear rights found yet",
  "melania-the-elder": "search: no old icon of her with clear rights found yet",
  "emilian-of-cogolla": "search: no old icon of him with clear rights found yet",
  "leocadia-of-toledo": "search: no old icon of her with clear rights found yet",
  "acisclus-and-victoria": "search: no old icon of them with clear rights found yet",
  "daniel-dunila": "search: no old icon of him with clear rights found yet",
};

/** The saints whose pages have no picture: no entry of the saint names one (a saint may stand in the registry more than once). */
function withoutPicture(): string[] {
  const has = new Map<string, boolean>();
  for (const s of SAINTS) has.set(s.slug, Boolean(has.get(s.slug)) || Boolean(s.iconUrl));
  return [...has].filter(([, pictured]) => !pictured).map(([slug]) => slug).sort();
}

describe("every saint", () => {
  it("has a picture, but the named few still waiting for one", () => {
    expect(withoutPicture()).toEqual(Object.keys(WAITING).sort());
    for (const [slug, why] of Object.entries(WAITING)) expect(why, slug).toMatch(/^(permission|search|his word): ./);
  });

  it("waits on a permission only where the list for Admin's letters names him", async () => {
    const fs = await import("node:fs");
    const list = fs.readFileSync("docs/1.9-build/ICON-PERMISSIONS.md", "utf8");
    const names = new Map(SAINTS.map((s) => [s.slug, s.name.replace(/^Sts?\. /, "")]));
    for (const [slug, why] of Object.entries(WAITING)) {
      if (!why.startsWith("permission:")) continue;
      expect(list, slug).toContain(`## St ${names.get(slug)}`);
    }
  });
});
