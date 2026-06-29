import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await puppeteer.launch({ executablePath: CHROME, headless: false, args: ["--no-sandbox", "--disable-dev-shm-usage"], defaultViewport: { width: 1512, height: 900 } });
const page = await browser.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 60000 });
await page.waitForSelector('html[data-entered="true"]', { timeout: 45000 });
await new Promise((r) => setTimeout(r, 8000));

async function measure(label, flags) {
  await page.evaluate((f) => { Object.assign(window, f); window.__lenis.scrollTo(0, { immediate: true, force: true }); }, flags);
  await new Promise((r) => setTimeout(r, 700));
  await page.evaluate(() => {
    window.__samples = []; window.__sampling = true; let last = performance.now();
    const tick = (t) => { if (!window.__sampling) return; window.__samples.push(t - last); last = t; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  for (let i = 0; i < 55; i++) { await page.mouse.wheel({ deltaY: 80 }); await new Promise((r) => setTimeout(r, 16)); }
  await new Promise((r) => setTimeout(r, 500));
  const s = await page.evaluate(() => {
    window.__sampling = false;
    const dts = window.__samples.slice(8).filter((d) => d > 0 && d < 3000).sort((a, b) => a - b);
    const avg = dts.reduce((a, b) => a + b, 0) / dts.length;
    return { fps: (1000 / avg).toFixed(1), p50: dts[Math.floor(dts.length * 0.5)].toFixed(1), p95: dts[Math.floor(dts.length * 0.95)].toFixed(1), worst: dts[dts.length - 1].toFixed(1), long: dts.filter((d) => d > 20).length };
  });
  console.log(label.padEnd(28), JSON.stringify(s));
}

await measure("HERO overlay ON", { __noOverlay: false, __noBright: false });
await measure("HERO overlay OFF", { __noOverlay: true });
await measure("HERO bright OFF only", { __noOverlay: false, __noBright: true });
await browser.close();
