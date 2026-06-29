"use client";

import RevealCard from "./RevealCard";
import styles from "./ProductGallery.module.css";

export default function ProductGallery({
  id,
  index,
  title,
  intro,
  items,
  cta = "Discover the collection",
  htheme = "light",
}) {
  return (
    <section id={id} className={styles.section} data-htheme={htheme}>
      <div className="wrap">
        <header className={styles.head}>
          <div data-reveal>
            <span className={styles.index}>{index}</span>
            <h2 className={styles.title}>{title}</h2>
          </div>
          <p className={styles.intro} data-reveal data-reveal-delay="1">
            {intro}
          </p>
        </header>

        <div className={styles.grid}>
          {items.map((item, i) => (
            <RevealCard key={item.id} item={item} index={i} />
          ))}
        </div>

        <div className={styles.footerLine}>
          <span className={styles.count} data-reveal>
            {String(items.length).padStart(2, "0")} creations
          </span>
          <button className="line-link" data-reveal data-reveal-delay="1">
            {cta}
            <span className="arrow" />
          </button>
        </div>
      </div>
    </section>
  );
}
