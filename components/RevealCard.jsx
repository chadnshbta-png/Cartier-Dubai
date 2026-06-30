"use client";

import { useEffect, useRef } from "react";
import styles from "./RevealCard.module.css";

export default function RevealCard({ item, index }) {
  const cardRef = useRef(null);

  // Touch devices have no hover, so the cinematic lifestyle reveal would never
  // play. On those devices only, drive the same reveal from scroll: a card
  // "wears" its lifestyle shot as it passes through the centre of the viewport.
  // Desktop (hover-capable) is never touched — it keeps its hover interaction.
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof window === "undefined") return;
    if (!window.matchMedia("(hover: none)").matches) return;

    const io = new IntersectionObserver(
      ([entry]) => el.classList.toggle(styles.inView, entry.isIntersecting),
      { rootMargin: "-38% 0px -38% 0px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <article className={styles.card} data-reveal ref={cardRef}>
      <div className={styles.frame}>
        <div className={styles.reveal}>
          <img src={item.reveal} alt="" loading="lazy" decoding="async" />
        </div>
        <div className={styles.front}>
          <img
            src={item.front}
            alt={item.name}
            loading="lazy"
            decoding="async"
          />
        </div>
        <span className={styles.seam} aria-hidden />
        <span className={styles.tag}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className={styles.view}>
          <span className={styles.dot} />
          View
        </span>
      </div>

      <div className={styles.caption}>
        <div>
          <h3 className={styles.name}>{item.name}</h3>
          <p className={styles.material}>{item.material}</p>
          <span className={styles.underline} />
        </div>
        <span className={styles.price}>{item.price}</span>
      </div>
    </article>
  );
}
