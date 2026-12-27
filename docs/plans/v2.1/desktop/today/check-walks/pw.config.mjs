/* eslint-disable -- a walk kept as it ran */
import base from "/home/user/check/r3d/playwright.config.ts";
const { webServer, ...rest } = base; export default { ...rest, testDir: "/home/user/check/r3d/tests/smoke", outputDir: "/home/user/check/mine/out/pw", use: { ...rest.use, baseURL: "http://localhost:3100", trace: "off", launchOptions: { executablePath: "/opt/pw-browsers/chromium" } } };
