import { MobileTopBar } from "@/components/nav/MobileTopBar";
import { StartHere } from "@/components/start/StartHere";
import { StartWall } from "@/components/start/questions/StartWall";
import { TEST_BUILD } from "@/lib/build/testBuild";

export const metadata = {
  title: "Start here",
  description: TEST_BUILD
    ? "New to the Orthodox Church? Seven questions with short answers: who Jesus Christ is, what the Orthodox Church is, what it believes, icons and saints, prayer, a Sunday, and a church near you. And a guide for your first Divine Liturgy."
    : "New to Orthodoxy? Seven small steps, in order: a first prayer, the Sign of the Cross, a simple morning rule, a Gospel, the faith a little each day, the Church's day, and a parish. And a guide for your first Divine Liturgy.",
};

// Start here: seven questions, each with a short answer and a page of its own (2.1, N31; components/start/questions/). Their
// words wait for the priest, so they stand in a test build alone; until then a reader has the seven steps of 1.6
// (lib/start/steps.ts) and the door to the guide for a first Liturgy. The page's own bar names it once its heading has
// scrolled away, and its way back leads to Discover when there is nothing behind. It reads no cookie and no session, so it
// prerenders as it stands for the website and for the apps' static export.
export default function StartPage() {
  return (
    <>
      <MobileTopBar titleKey="nav.discoverMenu.start" back backFallback="/discover" revealTitleOn="start-title" />
      {TEST_BUILD ? <StartWall /> : <StartHere />}
    </>
  );
}
