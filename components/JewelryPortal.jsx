"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JEWELRY_EDITORIAL } from "@/lib/data";
import styles from "./JewelryPortal.module.css";

/**
 * The threshold into the High Jewelry gallery.
 *
 * A layered parallax dissolve: the bright world we came from blurs and scales
 * away while a sequence of luminous thresholds rushes toward us out of depth,
 * and a jewel emerges from the vanishing point. The scene settles into pure
 * black — seamlessly continuous with the pinned jewelry image-sequence below.
 *
 * Pure CSS-perspective + a scrubbed timeline. It does NOT touch the protected
 * jewelry sequence; it simply prepares the eye to enter it.
 */
export default function JewelryPortal() {
  const rootRef = useRef(null);
  const brightRef = useRef(null);
  const depthRef = useRef(null);
  const textRef = useRef(null);
  const ringsRef = useRef([]);
  ringsRef.current = [];
  const addRing = (el) => el && ringsRef.current.push(el);

  useEffect(() => {
    const root = rootRef.current;
    const bright = brightRef.current;
    const depth = depthRef.current;
    const text = textRef.current;
    const rings = ringsRef.current;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(rings, { z: -2000, opacity: 0 });
      gsap.set(depth, { scale: 0.5, autoAlpha: 0, filter: "blur(28px)" });
      gsap.set(text, { z: -1300, autoAlpha: 0, filter: "blur(14px)" });
      gsap.set(bright, { autoAlpha: 1, scale: 1, filter: "blur(0px)" });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=1900",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            // bright veil present at the very start → light header, else dark
            const t = self.progress < 0.12 ? "light" : "dark";
            if (root.dataset.htheme !== t) root.dataset.htheme = t;
          },
        },
      });

      // the bright world we leave behind dissolves into depth
      tl.to(bright, { autoAlpha: 0, scale: 1.7, filter: "blur(34px)", duration: 1.4 }, 0);

      // luminous thresholds rush toward the viewer, one after another
      rings.forEach((r, i) => {
        tl.fromTo(
          r,
          { z: -2000, opacity: 0 },
          { z: 760, opacity: 0, keyframes: { opacity: [0, 0.45, 0.45, 0] }, duration: 3.4 },
          i * 0.7
        );
      });

      // a jewel emerges from the vanishing point, sharpening as it nears
      tl.to(depth, { autoAlpha: 1, scale: 1.06, filter: "blur(0px)", duration: 2.4 }, 0.9)
        .to(depth, { autoAlpha: 0, scale: 1.2, filter: "blur(10px)", duration: 1.2 }, 3.6);

      // a single quiet line travels out of depth, then recedes upward
      tl.to(text, { autoAlpha: 1, z: 160, filter: "blur(0px)", duration: 1.6 }, 1.1)
        .to(text, { autoAlpha: 0, yPercent: -120, duration: 1.2 }, 3.3);

      return () => {
        root.dataset.htheme = "dark";
      };
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(bright, { autoAlpha: 0 });
      gsap.set(depth, { autoAlpha: 0.4, scale: 1, filter: "blur(0px)" });
      gsap.set(text, { autoAlpha: 1, z: 0, filter: "blur(0px)" });
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return (
    <section
      id="jewelry-portal"
      className={styles.portal}
      ref={rootRef}
      data-htheme="dark"
      aria-hidden
    >
      <div className={styles.scene}>
        <div className={styles.depth} ref={depthRef}>
          <img
            src={JEWELRY_EDITORIAL[1] || JEWELRY_EDITORIAL[0]}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <span className={styles.depthScrim} aria-hidden />
        </div>

        <span className={styles.ring} ref={addRing} />
        <span className={styles.ring} ref={addRing} />
        <span className={styles.ring} ref={addRing} />
        <span className={styles.ring} ref={addRing} />

        <span className={styles.text} ref={textRef}>
          Beyond, the High Jewelry gallery
        </span>

        <span className={styles.bright} ref={brightRef} aria-hidden />
        <span className={styles.vignette} aria-hidden />
      </div>
    </section>
  );
}
