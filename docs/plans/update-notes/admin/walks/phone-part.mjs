// The notifications' part of a phone, stood in for: what Google's and Apple's own code answers in the app. It says yes or no
// when the app asks, gives a made-up address or none, and keeps its answer. Nothing leaves the page, and no notice is sent.
//
//   await withThePhone(ctx, { says: "granted" })      before the page opens, in a context made with checks/lib.mjs (asReader)
//
//   says      what the reader answers when the phone asks: "granted" or "denied"
//   already   what the phone said before the app was opened: "prompt" (never asked), "granted" or "denied"
//   address   false for a phone that Google gives no address
//   shut      true for a phone whose reader shut "Feasts and fasts" in its own settings
//
// In the page afterwards: window.__phone = { says, asked, settings, laid }, the answer now, how often it asked, how often the
// phone's own settings were opened, and the notices the phone will say by itself, as Android keeps them (Feasts and fasts).
// It also gives a default, for `scripts/slow-phone.mjs --with` (allowed, one prayer on).

function stand({ says, already, address, shut }) {
  const o = window.Capacitor;
  if (!o || o.__part) return;
  o.__part = 1;
  const KEY = "walk:says";
  const LAID = "walk:laid";
  const at = (window.__phone = { says: localStorage.getItem(KEY) ?? already, asked: 0, settings: 0, subs: [], laid: JSON.parse(localStorage.getItem(LAID) ?? "[]") });
  const lay = (all) => {
    at.laid = all;
    localStorage.setItem(LAID, JSON.stringify(all));
  };
  const promise = (names) => names.map((name) => ({ name, rtype: "promise" }));
  o.PluginHeaders = [
    ...(o.PluginHeaders ?? []),
    { name: "PushNotifications", methods: [{ name: "addListener" }, ...promise(["removeListener", "checkPermissions", "requestPermissions", "register", "unregister", "getDeliveredNotifications", "removeAllDeliveredNotifications", "createChannel", "listChannels"])] },
    { name: "LocalNotifications", methods: [{ name: "addListener" }, ...promise(["removeListener", "checkPermissions", "requestPermissions", "getPending", "schedule", "cancel", "listChannels"])] },
    { name: "WidgetBridge", methods: promise(["update", "notificationsEnabled", "openNotificationSettings"]) },
  ];
  o.nativeCallback = (plugin, method, options, cb) => {
    const id = `l${at.subs.length}`;
    if (plugin === "PushNotifications" || plugin === "LocalNotifications") at.subs.push({ event: options?.eventName, cb });
    return id;
  };
  o.nativePromise = async (plugin, method, options) => {
    if (plugin === "WidgetBridge") {
      if (method === "openNotificationSettings") at.settings += 1;
      return method === "notificationsEnabled" ? { enabled: at.says !== "denied" } : {};
    }
    if (plugin !== "PushNotifications" && plugin !== "LocalNotifications") throw new Error("not stood in for");
    // One answer for every notice of the app, whichever of the two asks.
    const answer = (word) => (plugin === "PushNotifications" ? { receive: word } : { display: word });
    if (method === "checkPermissions") return answer(at.says);
    if (method === "requestPermissions") {
      // Allowed in the phone's settings meanwhile: it does not ask again.
      if (at.says === "granted") return answer("granted");
      at.asked += 1;
      at.says = says;
      localStorage.setItem(KEY, says);
      return answer(says);
    }
    if (plugin === "LocalNotifications") {
      // As they cross to Android: a date becomes its text on the way.
      const given = JSON.parse(JSON.stringify(options ?? {})).notifications ?? [];
      if (method === "getPending") return { notifications: at.laid };
      if (method === "listChannels") return { channels: [{ id: "default", importance: shut ? 0 : 3 }] };
      const named = new Set(given.map((n) => n.id));
      if (method === "cancel") lay(at.laid.filter((n) => !named.has(n.id)));
      if (method === "schedule") lay([...at.laid.filter((n) => !named.has(n.id)), ...given]);
      return {};
    }
    if (method === "register" && address) setTimeout(() => at.subs.filter((s) => s.event === "registration").forEach((s) => s.cb({ value: "made-up-address-of-this-phone" })), 250);
    if (method === "getDeliveredNotifications") return { notifications: [] };
    if (method === "listChannels") return { channels: [] };
    return {};
  };
}

export const withThePhone = (ctx, { says = "granted", already = "prompt", address = true, shut = false } = {}) => ctx.addInitScript(stand, { says, already, address, shut });

/** What a phone keeps whose prayers were on when it was last open, each at its time or null. */
export const remindersOn = (morning, evening) => ({ "purify:push.native-on": "1", "purify:push.native-times": JSON.stringify({ morning, evening }) });

/** A made-up reader's page of notifications, whole: the three alerts and the five lists. `settings`: what of it is otherwise. */
export const notificationAnswers = (settings = {}) => {
  const plain = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
  const profile = {
    handle: "catherine", name: "Catherine", avatar: null, verified: false, tier: "plus", joinedAt: "2026-03-02T00:00:00Z", bio: null, status: null, patronSaint: null, favoriteVerse: null,
    cosmetics: plain, badges: [], posts: [], parish: null, private: false, postsHidden: false, nameDay: null, nowReading: null, clergy: null, links: [], saved: plain, subscribed: true,
    handleChangedAt: null, nextNameDay: null, allBadges: [], hiddenBadges: [], socialLinks: [], clergyRequest: { status: "none", rank: null, jurisdiction: null, parish: null, note: null },
    settings: { parish: null, private: false, hidePosts: false, hideJoined: false, showNowReading: false, showStreak: false, calendar: "new", pushCommunity: true, pushShop: false, pushUpdates: true, ...settings },
  };
  return {
    "/api/profile/me": { state: "ok", ok: true, profile },
    "/api/push/device": { ok: true },
    "/api/email/preferences": { productUpdates: true, monthlyNote: false, communityDigest: false, shopOffers: false, releaseNews: true },
  };
};

/** For the script of an older phone: the made-up reader, a phone that has allowed it, and the evening on. */
export default async function prepare(ctx) {
  const { asReader } = await import("../../system/checks/lib.mjs");
  await asReader(ctx, Date.now(), { look: process.env.LOOK ?? null, store: remindersOn(null, "21:00"), answers: notificationAnswers() });
  await withThePhone(ctx, { already: "granted" });
}
