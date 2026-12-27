import { describe, expect, it } from "vitest";

import { GET } from "@/app/go/[[...path]]/route";
import { APP_GO_PAGES, goHref, goPage } from "@/lib/links/go";
import { goLinkTarget } from "@/lib/native/appLinks";
import { SITE_URL } from "@/lib/site";

const SITE = "https://purifyapp.net";
const TAG = "email-release-2.1";

describe("the page a /go/ address names", () => {
  it("is the rest of the address, the home page for none", () => {
    expect(goPage("/go/whats-new")).toBe("/whats-new");
    expect(goPage("/go/whats-new/")).toBe("/whats-new");
    expect(goPage("/go/saints/nino")).toBe("/saints/nino");
    expect(goPage("/go/")).toBe("/");
    expect(goPage("/go")).toBe("/");
  });

  it("is the home page for anything that is not a page of ours, and nothing for an address that is not /go/", () => {
    for (const odd of ["/go//elsewhere.example", "/go/api/track", "/go/go/whats-new", "/go/a/../admin", "/go/a\\b"]) {
      expect(goPage(odd)).toBe("/");
    }
    expect(goPage("/gone")).toBeNull();
    expect(goPage("/whats-new")).toBeNull();
  });
});

describe("an email's link through /go/", () => {
  it("goes through /go/ for a page the app shows, the slash kept on the home page", () => {
    expect(APP_GO_PAGES).toEqual(["/", "/whats-new", "/account/profile"]);
    expect(goHref(`${SITE}/whats-new?via=${TAG}`, SITE)).toBe(`${SITE}/go/whats-new?via=${TAG}`);
    expect(goHref(`${SITE}/whats-new/?via=${TAG}#top`, SITE)).toBe(`${SITE}/go/whats-new?via=${TAG}#top`);
    expect(goHref(`${SITE}/?via=${TAG}`, SITE)).toBe(`${SITE}/go/?via=${TAG}`);
  });

  it("stays a plain link for any other page, another site, or one already through /go/", () => {
    expect(goHref(`${SITE}/saints/nino?via=${TAG}`, SITE)).toBe(`${SITE}/saints/nino?via=${TAG}`);
    expect(goHref(`https://play.google.com/store?via=${TAG}`, SITE)).toBe(`https://play.google.com/store?via=${TAG}`);
    expect(goHref(`${SITE}/go/whats-new?via=${TAG}`, SITE)).toBe(`${SITE}/go/whats-new?via=${TAG}`);
  });
});

describe("the website's /go/ route", () => {
  it("sends the reader on to the page with the tag, never anywhere else", async () => {
    const on = (path: string) => GET(new Request(`${SITE}${path}`)).headers.get("location");
    expect(on(`/go/whats-new?via=${TAG}`)).toBe(new URL(`/whats-new?via=${TAG}`, SITE_URL).toString());
    expect(on(`/go/?via=${TAG}`)).toBe(new URL(`/?via=${TAG}`, SITE_URL).toString());
    expect(on("/go//elsewhere.example/x")).toBe(new URL("/", SITE_URL).toString());
    expect(GET(new Request(`${SITE}/go/whats-new`)).status).toBe(302);
  });
});

describe("an email's /go/ link in the app (from 2.1)", () => {
  it("opens a page the app shows, with the tag alone", () => {
    expect(goLinkTarget(`${SITE}/go/whats-new?via=${TAG}&utm_source=x`)).toEqual({ screen: `/whats-new?via=${TAG}` });
    expect(goLinkTarget(`${SITE}/go/?via=${TAG}`)).toEqual({ screen: `/?via=${TAG}` });
    expect(goLinkTarget(`${SITE}/go/whats-new`)).toEqual({ screen: "/whats-new" });
  });

  it("opens the website in the browser for a page the app does not show, never a blank screen", () => {
    expect(goLinkTarget(`${SITE}/go/shop/seller?via=${TAG}`)).toEqual({ browser: `${SITE}/shop/seller?via=${TAG}` });
  });

  it("answers for nothing else", () => {
    for (const other of [`${SITE}/whats-new`, `${SITE}/gift`, "http://purifyapp.net/go/whats-new", "https://elsewhere.example/go/whats-new", "purify://open", 5]) {
      expect(goLinkTarget(other)).toBeNull();
    }
  });
});
