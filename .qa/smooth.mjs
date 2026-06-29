import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--enable-gpu"],
  defaultViewport: { width: 1512, height: 900 },
});
const page = await browser.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 60000 });
await page.waitForSelector('html[data-entered="true"]', { timeout: 45000 });

// Wait for the hero sequence to FULLY decode (steady state — no bg decode jank).
await new Promise((r) => setTimeout(r, 8000));
await page.evaluate(() => window.__lenis.scrollTo(0, { immediate: true, force: true }));
await new Promise((r) => setTimeout(r, 600));

async function run(label) {
  await page.evaluate(() => window.__lenis.scrollTo(0, { immediate: true, force: true }));
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => {
    window.__samples = [];
    window.__sampling = true;
    let last = performance.now();
    const tick = (t) => {
      if (!window.__sampling) return;
      window.__samples.push({ t, dt: t - last, f: window.__seqFrame ?? -1 });
      last = t;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  // warm up 5 ticks, then continuous wheel
  for (let i = 0; i < 50; i++) {
    await page.mouse.wheel({ deltaY: 80 });
    await new Promise((r) => setTimeout(r, 16));
  }
  await new Promise((r) => setTimeout(r, 500));
  const stats = await page.evaluate(() => {
    window.__sampling = false;
    const s = window.__samples.slice(6).filter((x) => x.dt > 0 && x.dt < 2000); // drop warmup
    const dts = s.map((x) => x.dt).sort((a, b) => a - b);
    const avg = dts.reduce((a, b) => a + b, 0) / dts.length;
    const p50 = dts[Math.floor(dts.length * 0.5)];
    const p95 = dts[Math.floor(dts.length * 0.95)];
    const p99 = dts[Math.floor(dts.length * 0.99)];
    return {
      fps: (1000 / avg).toFixed(1),
      p50ms: p50.toFixed(1),
      p95ms: p95.toFixed(1),
      p99ms: p99.toFixed(1),
      worstMs: dts[dts.length - 1].toFixed(1),
      longFrames_gt22: dts.filter((d) => d > 22).length,
      samples: s.length,
      frameSpan: [s[0]?.f, s[s.length - 1]?.f],
    };
  });
  console.log(label, JSON.stringify(stats));
}

await run("HERO steady-state");

// Now jewelry: load it fully, then measure
await page.evaluate(() => { const el = document.querySelector("#jewelry"); window.__lenis.scrollTo(window.scrollY + el.getBoundingClientRect().top - 1000, { immediate: true, force: true }); });
await new Promise((r) => setTimeout(r, 6000)); // let jewelry fully decode
await page.evaluate(() => { const el = document.querySelector("#jewelry"); window.__lenis.scrollTo(window.scrollY + el.getBoundingClientRect().top, { immediate: true, force: true }); });
await new Promise((r) => setTimeout(r, 500));
await page.evaluate(() => {
  window.__samples = []; window.__sampling = true; let last = performance.now();
  const tick = (t) => { if (!window.__sampling) return; window.__samples.push({ t, dt: t - last, f: window.__seqFrame ?? -1 }); last = t; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});
for (let i = 0; i < 30; i++) { await page.mouse.wheel({ deltaY: 80 }); await new Promise((r) => setTimeout(r, 16)); }
await new Promise((r) => setTimeout(r, 400));
const jstats = await page.evaluate(() => {
  window.__sampling = false;
  const s = window.__samples.slice(6).filter((x) => x.dt > 0 && x.dt < 2000);
  const dts = s.map((x) => x.dt).sort((a, b) => a - b);
  const avg = dts.reduce((a, b) => a + b, 0) / dts.length;
  return { fps: (1000 / avg).toFixed(1), p95ms: dts[Math.floor(dts.length * 0.95)].toFixed(1), worstMs: dts[dts.length - 1].toFixed(1), longFrames_gt22: dts.filter((d) => d > 22).length, samples: s.length };
});
console.log("JEWELRY steady-state", JSON.stringify(jstats));
await browser.close();
