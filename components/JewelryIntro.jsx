"use client";

import { useRef } from "react";
import useFrameSequence from "@/hooks/useFrameSequence";
import styles from "./JewelryIntro.module.css";

const FRAME_COUNT = 240;
const jewelSrc = (i) =>
  `/jewelry/jewelry-framr/First-${String(i).padStart(4, "0")}.webp`;

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// fade-in then fade-out across a [start,end] progress window
function band(p, start, end, fade = 0.12) {
  return clamp01(
    Math.min(smooth((p - start) / fade), smooth((end - p) / fade))
  );
}

export default function JewelryIntro() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const eyebrowRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);

  function onFrame(_idx, _img, p) {
    const a = band(p, 0.06, 0.5, 0.14);
    const b = band(p, 0.1, 0.52, 0.14);
    const c = band(p, 0.5, 0.92, 0.14);
    if (eyebrowRef.current) {
      eyebrowRef.current.style.opacity = a;
      eyebrowRef.current.style.transform = `translateY(${(1 - a) * 14}px)`;
    }
    if (titleRef.current) {
      titleRef.current.style.opacity = b;
      titleRef.current.style.transform = `translateY(${(1 - b) * 22}px)`;
    }
    if (subRef.current) {
      subRef.current.style.opacity = c;
      subRef.current.style.transform = `translateY(${(1 - c) * 18}px)`;
    }
  }

  useFrameSequence(
    {
      canvasRef,
      pinRef: sectionRef,
      frameCount: FRAME_COUNT,
      getSrc: jewelSrc,
      pxPerFrame: 7, // identical cinematic language to the Hero
      eager: false,
      onFrame,
    },
    []
  );

  return (
    <section
      id="jewelry"
      className={styles.intro}
      ref={sectionRef}
      data-htheme="dark"
    >
      <canvas className={styles.canvas} ref={canvasRef} />
      <div className={styles.shade} aria-hidden />
      <div className={styles.overlay}>
        <span className={styles.eyebrow} ref={eyebrowRef}>
          Le Chœur des Pierres — High Jewelry
        </span>
        <span className={styles.title} ref={titleRef}>
          The Art of Cartier
        </span>
        <span className={styles.sub} ref={subRef}>
          Discover how, at Cartier, gemstones guide the creation of every piece.
        </span>
      </div>
    </section>
  );
}
