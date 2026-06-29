"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STORIES } from "@/lib/data";
import styles from "./LoveFeature.module.css";

export default function LoveFeature() {
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        `.${styles.bg} img`,
        { yPercent: -6, scale: 1.05 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, rootRef);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  const s = STORIES.love;

  return (
    <section className={styles.feature} ref={rootRef} data-htheme="dark">
      <div className={styles.bg}>
        <img src={s.image} alt="Cartier LOVE collection" loading="lazy" decoding="async" />
      </div>
      <div className={styles.scrim} aria-hidden />
      <div className="wrap">
        <div className={styles.inner}>
          <span className={styles.eyebrow} data-reveal>
            {s.eyebrow}
          </span>
          <h2 className={styles.title} data-reveal data-reveal-delay="1">
            {s.title}
          </h2>
          <p className={styles.body} data-reveal data-reveal-delay="2">
            {s.body}
          </p>
          <div className={`${styles.cta}`} data-reveal data-reveal-delay="3">
            <button className="line-link">
              {s.cta}
              <span className="arrow" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
