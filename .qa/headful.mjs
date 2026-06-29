import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: false, // real GPU compositing — representative of the user
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--start-maximized"],
  defaultViewport: { width: 1512, height: 900 },
});
const page = await browser.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 60000 });
await page.waitForSelector('html[data-entered="true"]', { timeout: 45000 });
await new Promise((r) => setTimeout(r, 8000));

async function measure(label, startSel, startOffset) {
  await page.evaluate(({ sel, off }) => {
    let y = 0;
    if (sel) { const el = document.querySelector(sel); y = window.scrollY + el.getBoundingClientRect().top + off; }
    window.__lenis.scrollTo(y, { immediate: true, force: true });
  }, { sel: startSel, off: startOffset || 0 });
  await new Promise((r) => setTimeout(r, 700));
  await page.evaluate(() => {
    window.__samples = []; window.__sampling = true; let last = performance.now();
    const tick = (t) => { if (!window.__sampling) return; window.__samples.push(t - last); last = t; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  for (let i = 0; i < 55; i++) { await page.mouse.wheel({ deltaY: 80 }); await new Promise((r) => setTimeout(r, 16)); }
  await new Promise((r) => setTimeout(r, 500));
  const stats = await page.evaluate(() => {
    window.__sampling = false;
    const dts = window.__samples.slice(8).filter((d) => d > 0 && d < 3000).sort((a, b) => a - b);
    const avg = dts.reduce((a, b) => a + b, 0) / dts.length;
    return { fps: (1000 / avg).toFixed(1), p50: dts[Math.floor(dts.length * 0.5)].toFixed(1), p95: dts[Math.floor(dts.length * 0.95)].toFixed(1), worst: dts[dts.length - 1].toFixed(1), long: dts.filter((d) => d > 20).length, n: dts.length };
  });
  console.log(label, JSON.stringify(stats));
}

await measure("HERO (headful/GPU)", null, 0);
await measure("JEWELRY (headful/GPU)", "#jewelry", 50);
await browser.close();
