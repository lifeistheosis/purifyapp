// The project's Playwright with the browser this machine has.
import { createRequire } from "node:module"; const pw = createRequire("/home/user/purifyapp/package.json")("playwright"); const l = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = (o = {}) => l({ executablePath: "/opt/pw-browsers/chromium", ...o, args: ["--no-sandbox", ...(o.args ?? [])] });
