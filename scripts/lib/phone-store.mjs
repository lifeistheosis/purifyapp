// The phone's store, stood in for: RevenueCat's plugin answering with sample plans, so the page of Purify Plus can be drawn as a
// reader meets it, with its plans and its button. Without it the plugin is not there and the page can only say that Plus cannot
// be bought right now. Nothing is bought and nobody is asked: every answer is made here.
//
//   openApp(b, "/pricing/", { plus: false, before: phoneStore() })                 the plans, and seven days free on the yearly one
//   openApp(b, "/pricing/", { plus: false, before: phoneStore({ trial: false }) }) no trial for this reader
//   openApp(b, "/pricing/", { before: phoneStore({ has: "plus" }) })               a member of Plus ("pro": of Pro)
//   phoneStore({ buy: "cancel" })                                                  the reader changes their mind in the store's sheet
//
// The prices are samples, shaped as a store writes them.
export const phoneStore = ({ has = null, trial = true, buy = "yes", plans = ["monthly", "annual"], wait = 0, ends = null } = {}) => (ctx) =>
  ctx.addInitScript(
    (o) => {
      const plan = (id, price, string, month, free) => ({
        identifier: id, packageType: "CUSTOM", offeringIdentifier: "sample",
        product: { identifier: id, price, priceString: string, pricePerMonthString: month, defaultOption: free ? { freePhase: { billingPeriod: { unit: "DAY", value: 7, iso8601: "P7D" } } } : null },
      });
      const sell = (pro) => ({
        monthly: o.plans.includes("monthly") ? plan("sample_month", pro ? 29.99 : 9.99, pro ? "$29.99" : "$9.99", null, false) : null,
        annual: o.plans.includes("annual") ? plan("sample_year", pro ? 249.99 : 71.99, pro ? "$249.99" : "$71.99", pro ? "$20.83" : "$6.00", o.trial && !pro) : null,
      });
      let has = o.has;
      const info = () => {
        const one = { isActive: true, willRenew: o.ends === null, expirationDate: o.ends };
        return { customerInfo: { entitlements: { active: { ...(has ? { plus: one } : {}), ...(has === "pro" ? { pro: one } : {}) } } } };
      };
      const answers = {
        setLogLevel: () => undefined, configure: () => undefined, logIn: () => ({ ...info(), created: false }), logOut: () => info(),
        getCustomerInfo: info, restorePurchases: info,
        getOfferings: () => ({ current: sell(false), all: { pro: sell(true) } }),
        checkTrialOrIntroductoryPriceEligibility: () => ({}),
        purchasePackage: () => {
          if (o.buy === "cancel") throw Object.assign(new Error("cancelled"), { userCancelled: true });
          if (o.buy === "fail") throw new Error("failed");
          has = "plus";
          return info();
        },
      };
      const native = { PluginHeaders: [{ name: "Purchases", methods: Object.keys(answers).map((name) => ({ name, rtype: "promise" })) }] };
      native.nativePromise = async (plugin, method) => {
        if (o.wait) await new Promise((r) => setTimeout(r, o.wait));
        if (plugin !== "Purchases" || !answers[method]) throw new Error(`${plugin}.${method} is not stood in for`);
        return answers[method]();
      };
      // The app asks the store of the phone it stands on: an Android, where nothing has said so yet (scripts/export-walk.mjs).
      window.androidBridge ??= { postMessage() {} };
      window.Capacitor = Object.assign({ getPlatform: () => "android", isNativePlatform: () => true }, window.Capacitor, native);
    },
    { has, trial, buy, plans, wait, ends },
  );
