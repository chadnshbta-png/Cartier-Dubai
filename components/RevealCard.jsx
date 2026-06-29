"use client";

import styles from "./RevealCard.module.css";

export default function RevealCard({ item, index }) {
  return (
    <article className={styles.card} data-reveal>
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
