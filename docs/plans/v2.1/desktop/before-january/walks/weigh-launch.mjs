import { createRequire } from "node:module"; const { chromium } = createRequire(`${process.env.APP_TREE ?? "/home/user/checker/john"}/package.json`)("playwright");
// Nothing but this machine can be reached.
export const launch = () => chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--proxy-server=http://127.0.0.1:9", "--proxy-bypass-list=localhost;127.0.0.1", "--disable-quic"] });
