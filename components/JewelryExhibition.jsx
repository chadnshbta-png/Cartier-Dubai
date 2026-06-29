"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JEWELRY } from "@/lib/data";
import styles from "./JewelryExhibition.module.css";

// Per-object depth: how far each piece drifts against the scroll (px).
// Nearer (larger) pieces travel more — a quiet parallax that reads as depth.
const PARALLAX = [70, 30, 48, 22, 34, 72, 26, 44];

export default function JewelryExhibition() {
  const rootRef = useRef(null);
  const cellsRef = useRef([]);
  cellsRef.current = [];
  const addCell = (el) => el && cellsRef.current.push(el);

  useEffect(() => {
    const root = rootRef.current;
    const cells = cellsRef.current;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      cells.forEach((cell, i) => {
        const floatEl = cell.querySelector(`.${styles.float}`);
        const par = PARALLAX[i % PARALLAX.length];

        // depth parallax — directly attached to scroll
        gsap.fromTo(
          floatEl,
          { y: par },
          {
            y: -par,
            ease: "none",
            scrollTrigger: {
              trigger: cell,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );

        // organic reveal — pieces resolve out of a soft haze as they arrive
        gsap.from(floatEl, {
          autoAlpha: 0,
          filter: "blur(16px)",
          duration: 1.3,
          ease: "power2.out",
          scrollTrigger: { trigger: cell, start: "top 85%", once: true },
        });
      });
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return (
    <section
      className={styles.section}
      ref={rootRef}
      data-htheme="light"
      id="exhibition"
    >
      <span className={styles.glow} aria-hidden />
      <div className="wrap">
        <header className={styles.head}>
          <span className={styles.eyebrow} data-reveal>
            The Exhibition
          </span>
          <h2 className={styles.title} data-reveal data-reveal-delay="1">
            Maison Jewelry
          </h2>
          <p className={styles.intro} data-reveal data-reveal-delay="2">
            No vitrines, no rows. Each creation is suspended in its own pool of
            light — to be approached, circled, and discovered as the singular
            object it is.
          </p>
        </header>

        <div className={styles.field}>
          {JEWELRY.map((j, i) => (
            <figure className={styles.cell} key={j.id} ref={addCell}>
              <div className={styles.float}>
                <div className={styles.bob}>
                  <div className={styles.object}>
                    <span className={styles.pool} aria-hidden />
                    <img
                      src={j.image}
                      alt={`${j.name}, ${j.model}`}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
                <figcaption className={styles.label}>
                  <span className={styles.no}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.lname}>{j.name}</span>
                  <span className={styles.lcoll}>{j.collection}</span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
