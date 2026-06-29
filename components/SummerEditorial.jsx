"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STORIES, LOVE_HERO } from "@/lib/data";
import styles from "./SummerEditorial.module.css";

/**
 * A Cartier Summer — an editorial spread, not a centred block.
 * Asymmetric type, an overlapping image, generous air, and quiet parallax
 * that the reader sets in motion as they scroll. A turn toward daylight.
 */
export default function SummerEditorial() {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);
  const driftRef = useRef(null);
  const headRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          mediaRef.current,
          { yPercent: -10 },
          {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
        gsap.fromTo(
          driftRef.current,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
        gsap.fromTo(
          headRef.current,
          { yPercent: 6 },
          {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    }, rootRef);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  const s = STORIES.summer;

  return (
    <section className={styles.summer} ref={rootRef} data-htheme="light" id="summer">
      <span className={styles.drift} ref={driftRef} aria-hidden>
        Été
      </span>

      <div className="wrap">
        <div className={styles.grid}>
          <div className={styles.lead} ref={headRef}>
            <span className={styles.index} data-reveal>
              N°01 — The Season
            </span>
            <h2 className={styles.headline} data-reveal data-reveal-delay="1">
              <span className={styles.h1}>A Cartier</span>
              <em className={styles.h2}>Summer</em>
            </h2>
          </div>

          <figure className={styles.media}>
            <div className={styles.mediaInner}>
              <img
                src={LOVE_HERO}
                alt="Cartier, worn in the light of the season"
                loading="lazy"
                decoding="async"
                ref={mediaRef}
              />
            </div>
            <figcaption className={styles.cap} data-reveal>
              The LOVE collection, in the light of the season
            </figcaption>
          </figure>

          <div className={styles.body}>
            <p className={styles.lede} data-reveal data-reveal-delay="2">
              {s.body}
            </p>
            <div data-reveal data-reveal-delay="3" className={styles.cta}>
              <button className="line-link">
                Explore the season
                <span className="arrow" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
