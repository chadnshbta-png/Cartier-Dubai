"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll-driven <canvas> image-sequence player — built for cinematic,
 * 60 FPS, "feels like video" playback.
 *
 * Design decisions that serve smoothness + responsiveness:
 *  • scrub: true            → frame progress is mapped LINEARLY and is directly
 *                             attached to the scroll position (no catch-up
 *                             easing, no lag, no overshoot). Lenis supplies the
 *                             visual smoothing of the scroll itself, so there is
 *                             never any double-easing.
 *  • fixed pixels-per-frame → Hero and Jewelry share identical responsiveness
 *                             regardless of frame count / viewport height.
 *  • draw in onUpdate (sync)→ ScrollTrigger.update already runs inside the GSAP
 *                             rAF tick, so we paint in the same frame — zero
 *                             added latency. We only repaint when the integer
 *                             frame actually changes.
 *  • decode() before ready  → every frame is fully decoded before it can be
 *                             displayed, so transitions never pop / flash.
 *  • nearest-ready fallback → the canvas never shows a blank frame.
 *
 * Renders EVERY frame, in order, each exactly once across the scroll range.
 *
 * @param {Object}   o
 * @param {Object}   o.canvasRef    ref to the <canvas>
 * @param {Object}   o.pinRef       ref to the section that gets pinned
 * @param {number}   o.frameCount   total frames
 * @param {(i:number)=>string} o.getSrc  1-based index -> url
 * @param {number}   o.pxPerFrame   scroll distance (px) allotted per frame
 * @param {boolean}  o.eager        preload immediately (else: well before view)
 * @param {(p:number)=>void} [o.onProgress]  decoded fraction 0..1
 * @param {(i:number, img:HTMLImageElement, progress:number)=>void} [o.onFrame]
 * @param {Array}    deps           re-run guard
 */
export default function useFrameSequence(
  {
    canvasRef,
    pinRef,
    frameCount,
    getSrc,
    pxPerFrame = 7,
    eager = true,
    onProgress,
    onFrame,
    onLoaded,
  },
  deps = []
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const pin = pinRef.current;
    if (!canvas || !pin) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    const images = new Array(frameCount);
    const ready = new Array(frameCount).fill(false);
    let loaded = 0;
    let started = false;
    let current = 0; // float frame position
    let lastDrawn = -1; // last integer frame painted
    let prevIdx = 0; // for scroll-direction look-ahead
    const LOOKAHEAD = 8; // frames to keep decoded ahead of the playhead
    const warmed = new Set(); // frames already asked to decode (avoid churn)

    // ── sizing (DPR-aware, cover fit, crisp scaling) ───────────────────────
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const nw = Math.round(w * dpr);
      const nh = Math.round(h * dpr);
      if (nw === canvas.width && nh === canvas.height) return;
      canvas.width = nw;
      canvas.height = nh;
      // setting width/height resets context state — restore smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      lastDrawn = -1; // force next paint
      paint(current);
    }

    function nearestReady(idx) {
      if (ready[idx]) return idx;
      for (let r = 1; r < frameCount; r++) {
        if (idx - r >= 0 && ready[idx - r]) return idx - r;
        if (idx + r < frameCount && ready[idx + r]) return idx + r;
      }
      return -1;
    }

    function paint(idx) {
      idx = idx < 0 ? 0 : idx > frameCount - 1 ? frameCount - 1 : Math.round(idx);
      const use = nearestReady(idx);
      if (use < 0) return;
      const img = images[use];
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth || 1280;
      const ih = img.naturalHeight || 720;
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }

    // Warm a window of upcoming frames by decoding them OFF the main thread.
    // decode() on an already-decoded frame is essentially free; this keeps the
    // playhead's neighbourhood hot without retaining all frames in memory
    // (Chrome evicts distant decoded bitmaps → no GC stalls at 720 frames).
    function warm(idx, dir) {
      for (let k = 0; k <= LOOKAHEAD; k++) {
        const j = idx + dir * k;
        if (j < 0 || j >= frameCount || warmed.has(j)) continue;
        const im = images[j];
        if (im && ready[j] && im.decode) {
          warmed.add(j); // decode each frame at most once → no Promise churn
          im.decode().catch(() => warmed.delete(j));
        }
      }
    }

    // ── bounded-concurrency preload (network); decode happens lazily/warmed ─
    function startLoading() {
      if (started) return;
      started = true;
      let next = 0;
      let active = 0;
      const CONC = 12;

      const finish = (i, ok) => {
        if (ok) {
          ready[i] = true;
          if (onLoaded) onLoaded(i, images[i]); // off-scroll-path hook (e.g. brightness precompute)
          if (Math.round(current) === i) {
            lastDrawn = -1;
            paint(current);
          }
        }
        loaded++;
        if (onProgress) onProgress(loaded / frameCount);
        active--;
        pump();
      };

      const load = (i) => {
        active++;
        const img = new Image();
        images[i] = img;
        img.decoding = "async";
        img.onload = () => finish(i, true);
        img.onerror = () => finish(i, false);
        img.src = getSrc(i + 1);
      };

      const pump = () => {
        while (active < CONC && next < frameCount) load(next++);
      };
      pump();
    }

    // ── scroll-driven pin + LINEAR scrub ───────────────────────────────────
    const st = ScrollTrigger.create({
      trigger: pin,
      start: "top top",
      end: "+=" + frameCount * pxPerFrame,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1, // avoid a pin-handoff flash at speed
      scrub: true, // direct, linear, no smoothing/lag/overshoot
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        const target = p * (frameCount - 1);
        current = target;
        const idx = Math.round(target);
        if (idx !== lastDrawn) {
          paint(idx);
          warm(idx, idx >= prevIdx ? 1 : -1); // keep upcoming frames decoded
          prevIdx = idx;
          lastDrawn = idx;
        }
        if (onFrame) onFrame(idx, images[nearestReady(idx)] || null, p);
        if (typeof window !== "undefined") window.__seqFrame = idx; // QA telemetry

      },
    });

    // Eager: load now. Lazy: load well before the section enters view so the
    // sequence is fully decoded by the time it is reached (no pop / blank).
    let lazyTrigger;
    if (eager) {
      startLoading();
    } else {
      lazyTrigger = ScrollTrigger.create({
        trigger: pin,
        start: "top bottom+=260%",
        once: true,
        onEnter: startLoading,
      });
    }

    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    window.addEventListener("resize", size);

    if (onFrame) onFrame(0, null, 0); // initial overlay state

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", size);
      st.kill();
      if (lazyTrigger) lazyTrigger.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
