"use client";

import { useEffect, useRef } from "react";
import useFrameSequence from "@/hooks/useFrameSequence";
import { HERO_STORIES } from "@/lib/data";
import styles from "./Hero.module.css";

const FRAME_COUNT = 720;
const heroSrc = (i) => `/frame/${encodeURIComponent(`frame (${i}).webp`)}`;

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export default function Hero({ onProgress }) {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const scrollHintRef = useRef(null);

  // line element refs, grouped by story
  const lineRefs = useRef(HERO_STORIES.map((s) => s.lines.map(() => null)));

  // Auto-contrast: a frame's text colour is PRECOMPUTED off the scroll path
  // (when the frame loads) and merely looked up at runtime. No getImageData is
  // ever called while scrolling — that readback was the single biggest source
  // of jank, so this keeps the sequence at 60fps.
  const sampleRef = useRef(null);
  const colorRef = useRef("#f5f1ea");
  const colorByFrame = useRef({});

  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 27;
    sampleRef.current = c.getContext("2d", { willReadFrequently: true });
  }, []);

  // Compute ink/ivory for one frame by sampling the band where its copy sits.
  function colorForFrame(i, img) {
    const sc = sampleRef.current;
    if (!sc || !img) return null;
    const SW = 48;
    const SH = 27;
    const iw = img.naturalWidth || 1280;
    const ih = img.naturalHeight || 720;
    const scale = Math.max(SW / iw, SH / ih);
    sc.drawImage(img, (SW - iw * scale) / 2, (SH - ih * scale) / 2, iw * scale, ih * scale);
    const bottom =
      i >= HERO_STORIES[2].range[0] - 20 && i <= HERO_STORIES[2].range[1] + 20;
    const y0 = Math.floor(SH * (bottom ? 0.74 : 0.4));
    const y1 = Math.floor(SH * (bottom ? 0.95 : 0.62));
    try {
      const data = sc.getImageData(0, y0, SW, y1 - y0).data;
      let sum = 0;
      let count = 0;
      for (let p = 0; p < data.length; p += 16) {
        sum += 0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2];
        count++;
      }
      return sum / count < 145 ? "#f5f1ea" : "#1d1c1c";
    } catch (_) {
      return null;
    }
  }

  // Runs on image load (background) — only for story-relevant frames.
  function onFrameLoaded(i, img) {
    if (colorByFrame.current[i] !== undefined) return;
    const relevant = HERO_STORIES.some((s) => {
      const [A, B] = s.range;
      const pad = (B - A) * 0.5 + 8;
      return i >= A - pad && i <= B + pad;
    });
    if (!relevant) return;
    const c = colorForFrame(i, img);
    if (c) colorByFrame.current[i] = c;
  }

  function updateOverlays(frame, img, progress) {
    // ── per-line opacity / transform from the current frame ──────────────
    HERO_STORIES.forEach((story, si) => {
      const [A, B] = story.range;
      const n = story.lines.length;
      const seg = (B - A) / n;

      story.lines.forEach((_, li) => {
        const el = lineRefs.current[si][li];
        if (!el) return;

        if (story.mode === "doorway") {
          const fade = (B - A) * 0.42;
          const p = clamp01((frame - A) / (B - A));
          const op = clamp01(
            Math.min(smooth((frame - A) / fade), smooth((B - frame) / fade))
          );
          const scale = 0.66 + smooth(p) * 0.46; // grows toward the viewer
          const ty = (0.5 - p) * 26;
          const blur = (1 - op) * 5;
          el.style.opacity = op;
          el.style.transform = `translateY(${ty}px) scale(${scale.toFixed(3)})`;
          el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
          return;
        }

        const s = A + li * seg;
        const e = s + seg;
        const fade = Math.min(seg * 0.5, 8);
        const opIn =
          story.mode === "center" && li === 0
            ? 1
            : smooth((frame - s) / fade);
        const opOut = smooth((e - frame) / fade);
        const op = clamp01(Math.min(opIn, opOut));

        const center = (s + e) / 2;
        const offset = story.mode === "bottom" ? 30 : 18;
        let ty;
        if (frame < center) ty = (1 - opIn) * offset;
        else ty = -(1 - opOut) * offset;

        el.style.opacity = op;
        el.style.transform = `translateY(${ty.toFixed(1)}px)`;
      });
    });

    // ── scroll hint fades out as we move in ──────────────────────────────
    if (scrollHintRef.current) {
      scrollHintRef.current.style.opacity = clamp01(1 - progress * 26);
    }

    // ── auto brightness → choose ink or ivory text ───────────────────────
    const anyVisible = HERO_STORIES.some((s) => {
      const [A, B] = s.range;
      const pad = (B - A) * 0.5 + 6;
      return frame >= A - pad && frame <= B + pad;
    });
    if (!anyVisible) return;

    // pure lookup of the precomputed colour (nearest cached neighbour)
    let c = colorByFrame.current[frame];
    for (let r = 1; r <= 12 && c === undefined; r++) {
      c = colorByFrame.current[frame - r];
      if (c === undefined) c = colorByFrame.current[frame + r];
    }
    if (c && c !== colorRef.current) {
      colorRef.current = c;
      heroRef.current.style.setProperty("--story-color", c);
    }
  }

  useFrameSequence(
    {
      canvasRef,
      pinRef: heroRef,
      frameCount: FRAME_COUNT,
      getSrc: heroSrc,
      pxPerFrame: 7, // identical responsiveness to the Jewelry sequence
      eager: true,
      onProgress,
      onFrame: updateOverlays,
      onLoaded: onFrameLoaded,
    },
    []
  );

  return (
    <section
      id="hero"
      className={styles.hero}
      ref={heroRef}
      data-htheme="dark"
      style={{ "--story-color": "#f5f1ea" }}
    >
      <canvas className={styles.canvas} ref={canvasRef} />
      <div className={styles.vignette} aria-hidden />

      <div className={styles.stories} aria-hidden>
        {HERO_STORIES.map((story, si) => (
          <div key={story.id} className={`${styles.story} ${styles[story.mode]}`}>
            <span className={styles.lines}>
              {story.lines.map((line, li) => (
                <span
                  key={li}
                  className={styles.line}
                  ref={(el) => (lineRefs.current[si][li] = el)}
                >
                  {line}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>

      {/* accessible copy for screen readers / SEO */}
      <h1 className="sr-only">
        Cartier Dubai — Experience timeless elegance, crafted beyond luxury.
      </h1>

      <div className={styles.scrollHint} ref={scrollHintRef}>
        <span>Scroll</span>
        <span className={styles.scrollLine} />
      </div>
    </section>
  );
}
