// mock.mjs <port> <path> <width> [language]   checkMock with pixels on the seven palettes, every picture brought near first
import { ROOT, start, visit, wake } from "./page.mjs";

const { checkMock, printMockCheck } = await import(`${ROOT}/scripts/mock-check.mjs`);
const [port, path, width, lang = "en"] = process.argv.slice(2);
const b = await start();
const { page } = await visit(b, port, path, { w: +width, lang, wait: 1200 });
await wake(page);
const says = await page.evaluate(() => `${document.documentElement.lang} ${document.documentElement.dir}, ${document.documentElement.scrollWidth} wide`);
const ok = printMockCheck(await checkMock(page, "main", { pixels: true }), `${path} ${width} ${lang}`);
console.log(`== ${path} ${width} ${lang} (${says}): ${ok ? "PASS" : "FAIL"}`);
await b.close();
process.exitCode = ok ? 0 : 1;
