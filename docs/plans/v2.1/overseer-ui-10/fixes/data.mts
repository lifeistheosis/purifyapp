// The answers the live admin gives where they come from the site's own files (no database): every saint (with no
// views, which the database holds), the store ratings and reviews as committed, and the clergy review queue as
// lib/admin/reviewQueue.ts reads it. Written to the file named on the command line, for draw.mjs to serve.
//   npx tsx docs/plans/v2.1/overseer-ui-10/fixes/data.mts <out.json>
import fs from "node:fs";
import { SAINTS } from "../../../../../lib/saints/saints";
import { STORE_RATINGS_DEFAULT, APP_REVIEWS_DEFAULT, STORE_LINKS } from "../../../../../lib/marketing/storeRatings";
import { readReviewQueue } from "../../../../../lib/admin/reviewQueue";
const content = {
  topBumps: [], totalBumps: 0, topSaintsByViews: [], topCouncils: [], topBibleBooks: [], topTopics: [],
  topPages: [],
  saintGrid: SAINTS.map((s) => ({ slug: s.slug, name: s.name, worksCount: s.works?.length ?? 0, bumps: 0, views30d: 0, complete: Boolean(s.complete), overridden: false, icon: s.iconUrl ?? null })),
  viewsUnavailable: false, partial: null, generatedAt: new Date().toISOString(),
};
const ratings = {
  present: true, readOk: true,
  appStore: { live: null, shown: STORE_RATINGS_DEFAULT.appStore, listing: STORE_LINKS.appStore, lookup: "" },
  googlePlay: { saved: null, shown: STORE_RATINGS_DEFAULT.googlePlay, listing: STORE_LINKS.googlePlay },
  reviews: APP_REVIEWS_DEFAULT, reviewsFromDefault: true, updated: null,
};
const review = await readReviewQueue(process.cwd());
fs.writeFileSync(process.argv[2]!, JSON.stringify({ content, ratings, review }));
console.log("saints", content.saintGrid.length, "| reviews", ratings.reviews.length, "| review items", review.total);
