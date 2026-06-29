"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JEWELRY_EDITORIAL } from "@/lib/data";
import styles from "./RevealedManifesto.module.css";

const LINE_ONE = ["Jewels", "are", "not", "made."];
const LINE_TWO = ["They", "are", "revealed."];

/**
 * A manifesto, literalised. The sentence does not simply appear — it is
 * *revealed*: a stone sleeps in darkness, a sweep of light passes across it,
 * and word by word the truth surfaces, the final verb igniting in gold.
 */
export default function RevealedManifesto() {
  const rootRef = useRef(null);
  const depthRef = useRef(null);
  const sweepRef = useRef(null);
  const keyRef = useRef(null);
  const wordsRef = useRef([]);
  wordsRef.current = [];
  const addWord = (el) => el && wordsRef.current.push(el);

  useEffect(() => {
    const root = rootRef.current;
    const depth = depthRef.current;
    const sweep = sweepRef.current;
    const key = keyRef.current;
    const words = wordsRef.current;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=2200",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // the stone wakes from darkness as light arrives
      tl.fromTo(
        depth,
        { filter: "brightness(0.1) blur(16px)", scale: 1.28, autoAlpha: 0.5 },
        { filter: "brightness(1) blur(0px)", scale: 1.04, autoAlpha: 1, duration: 3.6, ease: "power2.out" },
        0
      );

      // a blade of light sweeps across the scene
      tl.fromTo(
        sweep,
        { xPercent: -130, opacity: 0 },
        { xPercent: 130, keyframes: { opacity: [0, 0.7, 0.7, 0] }, duration: 3.8 },
        0.2
      );

      // the sentence surfaces, word by word, as the light touches it
      tl.from(
        words,
        {
          autoAlpha: 0,
          filter: "blur(12px)",
          yPercent: 90,
          duration: 1.7,
          stagger: 0.42,
          ease: "power3.out",
        },
        0.7
      );

      // the verb ignites in gold, then settles to a quiet glow
      tl.fromTo(
        key,
        { color: "#f5f1ea", textShadow: "0 0 0 rgba(184,151,102,0)" },
        {
          color: "#e8cfa0",
          textShadow: "0 0 48px rgba(184,151,102,0.85), 0 0 96px rgba(184,151,102,0.4)",
          duration: 1.2,
          ease: "power2.out",
        },
        3.7
      ).to(
        key,
        { color: "#f5f1ea", textShadow: "0 0 22px rgba(184,151,102,0.45)", duration: 1.3 },
        5.0
      );
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(depth, { autoAlpha: 1, scale: 1, filter: "brightness(1)" });
      gsap.set(words, { autoAlpha: 1 });
      gsap.set(key, { color: "#e8cfa0", textShadow: "0 0 22px rgba(184,151,102,0.45)" });
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return (
    <section
      className={styles.manifesto}
      ref={rootRef}
      data-htheme="dark"
      id="revealed"
    >
      <div className={styles.depth} ref={depthRef}>
        <img
          src={JEWELRY_EDITORIAL[2] || JEWELRY_EDITORIAL[0]}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <span className={styles.depthScrim} aria-hidden />
      </div>

      <span className={styles.sweep} ref={sweepRef} aria-hidden />

      <blockquote className={styles.quote}>
        <span className={styles.line}>
          {LINE_ONE.map((w, i) => (
            <span className={styles.word} key={`a${i}`} ref={addWord}>
              {w}
              {i < LINE_ONE.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
        <span className={styles.line}>
          {LINE_TWO.map((w, i) => {
            const isKey = i === LINE_TWO.length - 1;
            return (
              <span
                className={`${styles.word} ${isKey ? styles.key : ""}`}
                key={`b${i}`}
                ref={(el) => {
                  addWord(el);
                  if (isKey) keyRef.current = el;
                }}
              >
                {w}
                {i < LINE_TWO.length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      </blockquote>
    </section>
  );
}
