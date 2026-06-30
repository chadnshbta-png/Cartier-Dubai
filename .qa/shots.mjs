import puppeteer from "puppeteer-core";
import fs from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.QA_URL || "http://localhost:3100/";
const TAG = process.env.QA_TAG || "before";
const OUT = `C:/Users/Ruba/AppData/Local/Temp/claude/c--Users-Ruba-Desktop-cartier/ea676ffc-ff48-44d0-ba9b-7660ba932e53/scratchpad/shots`;
fs.mkdirSync(OUT, { recursive: true });

// scroll capture points: [name, selector|null, extraOffsetPx]
// for pinned sections we step a little into their pin range
const POINTS = [
  ["hero", null, 0],
  ["maison", "#maison", 900],
  ["love", "#bags", -1100], // LoveFeature sits just above #bags
  ["bags", "#bags", 200],
  ["glasses", "#glasses", 200],
  ["portal", "#jewelry-portal", 700],
  ["jewelry", "#jewelry", 600],
  ["exhibition", "#exhibition", 300],
  ["revealed", "#revealed", 900],
  ["summer", "#summer", 200],
  ["watches", "#watches", 1600],
  ["appointment", "#appointment", 200],
];

const DEVICES = {
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { width: 1512, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
};

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

for (const [dev, vp] of Object.entries(DEVICES)) {
  const page = await browser.newPage();
  await page.setViewport(vp);
  const errors = [];
  page.on("pageerror", (e) => errors.push("PAGEERR: " + e.message));
  await page.goto(BASE, { waitUntil: "load", timeout: 90000 });
  try {
    await page.waitForSelector('html[data-entered="true"]', { timeout: 60000 });
  } catch {
    // force-enter if preloader stalls (dev decode slow)
    await page.evaluate(() => document.documentElement.setAttribute("data-entered", "true"));
  }
  await new Promise((r) => setTimeout(r, 2500));
  await page.evaluate(() => window.__lenis && window.__lenis.scrollTo(0, { immediate: true, force: true }));
  await new Promise((r) => setTimeout(r, 800));

  for (const [name, sel, off] of POINTS) {
    await page.evaluate(
      ({ sel, off }) => {
        let y = 0;
        if (sel) {
          const el = document.querySelector(sel);
          if (el) y = window.scrollY + el.getBoundingClientRect().top + off;
        } else {
          y = off;
        }
        if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
      },
      { sel, off }
    );
    await new Promise((r) => setTimeout(r, 1100));
    await page.screenshot({ path: `${OUT}/${TAG}-${dev}-${name}.png` });
  }
  console.log(`${dev} [${TAG}] done. errors:`, errors.length ? "\n" + errors.join("\n") : "none");
  await page.close();
}

await browser.close();
console.log("shots →", OUT);
