import puppeteer from "puppeteer-core";
const OUT = "C:/Users/Ruba/AppData/Local/Temp/claude/c--Users-Ruba-Desktop-cartier/3ba3a126-0094-451e-ae1f-939c30f4cd11/scratchpad";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"], defaultViewport: { width: 1512, height: 900 } });
const page = await browser.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push("CONSOLE: " + m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERR: " + e.message));
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 60000 });
await page.waitForSelector('html[data-entered="true"]', { timeout: 45000 });
await new Promise((r) => setTimeout(r, 1200));

const total = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
console.log("total scroll px:", total);

// hero mid + jewelry: confirm canvas paints (non-blank center pixel)
async function checkCanvas(label, y, canvasIdx) {
  await page.evaluate((y) => window.__lenis.scrollTo(y, { immediate: true, force: true }), y);
  await new Promise((r) => setTimeout(r, 600));
  const px = await page.evaluate((ci) => {
    const c = document.querySelectorAll("canvas")[ci];
    if (!c) return "no-canvas";
    const x = c.getContext("2d");
    const d = x.getImageData(c.width >> 1, c.height >> 1, 1, 1).data;
    return [...d];
  }, canvasIdx);
  console.log(label, "@", y, "centerPx", JSON.stringify(px));
}

// hero pin = 720*7 = 5040
await checkCanvas("hero", 1800, 0);
// reach jewelry: scroll near, allow lazy-load, then into it
await page.evaluate(() => { const el = document.querySelector("#jewelry"); window.__lenis.scrollTo(window.scrollY + el.getBoundingClientRect().top - 1200, { immediate: true, force: true }); });
await new Promise((r) => setTimeout(r, 1800));
await page.evaluate(() => { const el = document.querySelector("#jewelry"); window.__lenis.scrollTo(window.scrollY + el.getBoundingClientRect().top + 700, { immediate: true, force: true }); });
await new Promise((r) => setTimeout(r, 1200));
const jpx = await page.evaluate(() => { const cs = document.querySelectorAll("canvas"); const c = cs[cs.length - 1]; const x = c.getContext("2d"); const d = x.getImageData(c.width >> 1, c.height >> 1, 1, 1).data; return [...d]; });
console.log("jewelry centerPx", JSON.stringify(jpx));

console.log("ERRORS:", errors.length ? "\n" + errors.join("\n") : "none");
await browser.close();
