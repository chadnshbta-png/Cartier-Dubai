"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BOUTIQUE } from "@/lib/data";
import styles from "./MaisonSection.module.css";

const WIDE = BOUTIQUE[5]; // Cartier Dubai

/**
 * The Boutique — a single, continuous cinematic transition.
 *
 *   1. only the title shows: "The Boutique / Cartier Dubai", centred, minimal
 *   2. on scroll the title scales up and becomes the focus
 *   3. while it is still large, the boutique image is revealed behind it
 *   4. once revealed, the image settles down into its final framed composition
 *   5. the next chapter — "The Collection / LOVE" — begins to emerge,
 *      handing off seamlessly to the LOVE feature below.
 *
 * Driven by a single pinned, scrubbed GSAP timeline so it is directly attached
 * to the scroll — the same cinematic language as the Hero / Jewelry sequences.
 */
export default function MaisonSection() {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);
  const scrimRef = useRef(null);
  const titleRef = useRef(null);
  const captionRef = useRef(null);
  const nextRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const media = mediaRef.current;
    const scrim = scrimRef.current;
    const title = titleRef.current;
    const caption = captionRef.current;
    const next = nextRef.current;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // initial state — only the title, dark ink on cream
      gsap.set(media, {
        autoAlpha: 0,
        scale: 1.2,
        clipPath: "inset(46% 32% 46% 32%)",
      });
      gsap.set(scrim, { autoAlpha: 0 });
      // the title is shown from the very first frame — it IS the initial state
      gsap.set(title, { autoAlpha: 1, scale: 1, yPercent: 0, color: "#1d1c1c" });
      gsap.set(caption, { autoAlpha: 0, yPercent: 14 });
      gsap.set(next, { autoAlpha: 0, yPercent: 22 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=2700",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // hand the header its theme: light while the cream/title lives,
          // dark once we transition toward the LOVE chapter
          onUpdate: (self) => {
            const t = self.progress > 0.74 ? "dark" : "light";
            if (root.dataset.htheme !== t) root.dataset.htheme = t;
          },
        },
      });

      // 1 → 2 · the title slowly scales up to become the focus
      tl.to(title, { scale: 1.32, duration: 1.5 }, 0.2)

        // 3 · the boutique image is revealed behind the (still large) title
        .to(media, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1.07, ease: "power2.inOut", duration: 1.4 }, 1.0)
        .to(scrim, { autoAlpha: 1, duration: 1.0 }, 1.15)
        .to(title, { color: "#f5f1ea", duration: 0.7 }, 1.25)

        // 4 · image settles down into its final framed composition,
        //     the large title recedes upward and dissolves
        .to(media, { clipPath: "inset(8% 11% 13% 11%)", scale: 1.0, ease: "power3.inOut", duration: 1.5 }, 2.5)
        .to(title, { scale: 0.74, yPercent: -26, autoAlpha: 0, duration: 1.0 }, 2.5)
        .to(caption, { autoAlpha: 1, yPercent: 0, ease: "power2.out", duration: 1.0 }, 3.0)

        // 5 · hand off to "The Collection / LOVE"
        .to(root, { backgroundColor: "#0e0d0d", duration: 1.2 }, 3.9)
        .to([media, caption], { autoAlpha: 0, yPercent: -10, duration: 1.0 }, 4.0)
        .to(next, { autoAlpha: 1, yPercent: 0, ease: "power2.out", duration: 1.2 }, 4.3);

      return () => {
        root.dataset.htheme = "light";
      };
    });

    // reduced motion — present the settled composition, statically
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(media, { autoAlpha: 1, scale: 1, clipPath: "inset(8% 11% 13% 11%)" });
      gsap.set([scrim, caption], { autoAlpha: 1 });
      gsap.set(title, { autoAlpha: 1, scale: 1, color: "#f5f1ea" });
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return (
    <section
      id="maison"
      className={styles.section}
      ref={rootRef}
      data-htheme="light"
    >
      <figure className={styles.media} ref={mediaRef}>
        <img src={WIDE.src} alt={WIDE.label} loading="lazy" decoding="async" />
        <span className={styles.mediaScrim} aria-hidden ref={scrimRef} />
      </figure>

      <div className={styles.title} ref={titleRef}>
        <span className={styles.eyebrow}>The Boutique</span>
        <h2 className={styles.headline}>Cartier Dubai</h2>
      </div>

      <div className={styles.caption} ref={captionRef}>
        <span className={styles.capK}>Maison Cartier — Dubai</span>
        <p className={styles.capBody}>
          An address of rare craftsmanship, where time is kept, gemstones are
          read like poetry, and every creation carries the quiet certainty of a
          house that has shaped desire for over a century.
        </p>
      </div>

      <div className={styles.next} ref={nextRef} aria-hidden>
        <span className={styles.nextK}>The Collection</span>
        <span className={styles.nextT}>LOVE</span>
      </div>
    </section>
  );
}
