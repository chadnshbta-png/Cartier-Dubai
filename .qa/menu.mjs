import puppeteer from "puppeteer-core";
import fs from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.QA_URL || "http://localhost:3100/";
const OUT = `C:/Users/Ruba/AppData/Local/Temp/claude/c--Users-Ruba-Desktop-cartier/ea676ffc-ff48-44d0-ba9b-7660ba932e53/scratchpad/shots`;
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push("PAGEERR: " + e.message));
await page.goto(BASE, { waitUntil: "load", timeout: 90000 });
try {
  await page.waitForSelector('html[data-entered="true"]', { timeout: 60000 });
} catch {
  await page.evaluate(() => document.documentElement.setAttribute("data-entered", "true"));
}
await new Promise((r) => setTimeout(r, 2000));

// open the menu (the burger is the last button in the header)
await page.evaluate(() => {
  const b = document.querySelector("header button[aria-label]");
  if (b) b.click();
});
await new Promise((r) => setTimeout(r, 1400));
await page.screenshot({ path: `${OUT}/after-mobile-menu.png` });

// also capture the menu opened while over a LIGHT section (scroll first, then open)
await page.evaluate(() => {
  const b = document.querySelector("header button[aria-label]");
  if (b) b.click();
});
await new Promise((r) => setTimeout(r, 500));
await page.evaluate(() => {
  const el = document.querySelector("#bags");
  if (window.__lenis && el) window.__lenis.scrollTo(window.scrollY + el.getBoundingClientRect().top + 300, { immediate: true, force: true });
});
await new Promise((r) => setTimeout(r, 700));
await page.evaluate(() => {
  const b = document.querySelector("header button[aria-label]");
  if (b) b.click();
});
await new Promise((r) => setTimeout(r, 1400));
await page.screenshot({ path: `${OUT}/after-mobile-menu-light.png` });

console.log("menu shots done. errors:", errors.length ? "\n" + errors.join("\n") : "none");
await browser.close();
