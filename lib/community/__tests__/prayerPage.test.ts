import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TickLines } from "@/components/campaigns/TickLines";
import { PrayerPage } from "@/components/community/pray/PrayerPage";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { forgetAnswers } from "@/lib/campaigns/answers";
import { publicCampaign } from "@/lib/campaigns/model";
import { resetInPageMoveForTests } from "@/lib/ui/inPageMove";
import { resetRouteMotionForTests } from "@/lib/ui/routeMotion";

import { en, ME } from "./drawn";
import { say } from "./screen";
import { closePage, control, give, here, openPage, put, settle, shows, tap } from "./standIn";

/**
 * One person's page on Pray together, and the lines one chooses among (2.1, N46), used as a reader uses them. What would go
 * wrong if this broke: a reader whose own words may mean that they are in danger taps Amen and the line with the numbers is
 * gone; or a keyboard can never reach the third line of a choice, since the second one closed it.
 */

const ID = "91a2d1e5-0000-4000-8000-000000000112";
const ROUTER = Object.fromEntries(["back", "forward", "push", "replace", "refresh", "prefetch"].map((goes) => [goes, () => {}])) as unknown as NonNullable<Parameters<typeof AppRouterContext.Provider>[0]["value"]>;
const draw = (node: ReturnType<typeof createElement>) =>
  put(createElement(AppRouterContext.Provider, { value: ROUTER }, createElement(MessagesProvider, { locale: "en" } as Parameters<typeof MessagesProvider>[0], node)));

/** The page of one of the reader's own, as the server has it; what else is asked of the server is refused. */
async function opened(over: object) {
  const campaign = { ...publicCampaign({ id: ID, title: "For Daniel", subject_name: "Daniel", intention: "healing", for_whom: "living", status: "held", days: 7, ends_on: "2099-12-31" }), mine: true, ...over };
  openPage(`/campaigns/detail/?id=${ID}`);
  here.win.localStorage.setItem("sb-made-up-auth-token", JSON.stringify({ user: { id: ME.id, user_metadata: {} } }));
  vi.stubGlobal("fetch", async (path: string, init: { method?: string } = {}) => (path === `/api/campaigns/${ID}` && !init.method ? say({ campaign })() : say({}, 500)()));
  await draw(createElement(PrayerPage, { bar: null, plainBar: null }));
  await settle(50);
}

beforeEach(forgetAnswers);
afterEach(async () => {
  await closePage();
  resetInPageMoveForTests();
  resetRouteMotionForTests();
});

describe("Amen", () => {
  it("is answered, and leaves the line for a writer in danger where it can be read", async () => {
    await opened({ safety: true });
    const line = () => shows(here.page.querySelector('[data-campaign-safety="first"]')!);
    expect(line()).toContain("call your local emergency number");
    await tap(control(en["community.respond.amen"]));
    await settle(600);
    expect(shows()).toContain(en["prayers.rope.glory"]);
    expect(line()).toContain("call your local emergency number");
  });

  it("shows that line to nobody else", async () => {
    await opened({ safety: false });
    expect(here.page.querySelector("[data-campaign-safety]")).toBeNull();
  });
});

describe("one choice among a few", () => {
  it("is made by a tap, or by Enter on the line: the arrows only go from one to the next, since a choice may close its sheet", async () => {
    openPage("/campaigns/new/");
    const chosen = vi.fn();
    const options = ["a", "b", "c"].map((id) => ({ id, label: `The ${id}` }));
    await draw(createElement("div", null, createElement(TickLines, { value: "a", options, onChange: chosen, labelledBy: "x" })));
    const lines = here.page.querySelectorAll('[role="radio"]');
    lines[0].focus();
    for (const [key, at] of [["ArrowDown", 1], ["ArrowDown", 2], ["ArrowDown", 0], ["ArrowUp", 2]] as const) {
      const pressed = give(here.doc.activeElement!, "keydown", { key });
      expect([pressed.defaultPrevented, here.doc.activeElement === lines[at]], `${key} to ${at}`).toEqual([true, true]);
    }
    expect(chosen).not.toHaveBeenCalled();
    await tap(lines[2]);
    expect(chosen).toHaveBeenCalledWith("c");
  });
});
