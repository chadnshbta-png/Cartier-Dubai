"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STORIES } from "@/lib/data";
import styles from "./ArtOfTime.module.css";

/**
 * The Art of Time — an immersive horology sequence.
 *
 * A guilloché dial of light turns beneath the type as you scroll; a reflection
 * travels across its metal; and the watch families surface one by one out of
 * depth, each name resolving from blur into focus before receding again.
 * Pinned + scrubbed, so the viewer is turning the movement themselves.
 */
export default function ArtOfTime() {
  const rootRef = useRef(null);
  const dialRef = useRef(null);
  const sheenRef = useRef(null);
  const introRef = useRef(null);
  const movesRef = useRef([]);
  movesRef.current = [];
  const addMove = (el) => el && movesRef.current.push(el);

  useEffect(() => {
    const root = rootRef.current;
    const dial = dialRef.current;
    const sheen = sheenRef.current;
    const intro = introRef.current;
    const moves = movesRef.current;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(intro, { autoAlpha: 1 });
      gsap.set(moves, { autoAlpha: 0, z: -700, scale: 0.75, filter: "blur(14px)" });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "+=4000",
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // the dial turns through the whole sequence; a reflection drifts across
      tl.to(dial, { rotation: 540, duration: 6, ease: "none" }, 0);
      tl.fromTo(
        sheen,
        { xPercent: -55, yPercent: -28, opacity: 0.5 },
        { xPercent: 55, yPercent: 28, opacity: 0.5, duration: 6 },
        0
      );

      // the title hands off into the first movement
      tl.to(
        intro,
        { autoAlpha: 0, scale: 1.45, z: 360, filter: "blur(12px)", duration: 1.0, ease: "power2.in" },
        0.5
      );

      // each watch family surfaces from depth, holds, then recedes
      moves.forEach((m, i) => {
        const t = 1.1 + i * 1.5;
        tl.to(
          m,
          { autoAlpha: 1, z: 0, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "power2.out" },
          t
        );
        // the last movement stays resolved at the end of the sequence
        if (i < moves.length - 1) {
          tl.to(
            m,
            { autoAlpha: 0, z: 520, scale: 1.14, filter: "blur(12px)", duration: 0.8, ease: "power2.in" },
            t + 1.0
          );
        }
      });

      return () => {};
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(intro, { autoAlpha: 1 });
      gsap.set(moves, { autoAlpha: 1, z: 0, scale: 1, filter: "none" });
    });

    ScrollTrigger.refresh();
    return () => mm.revert();
  }, []);

  return (
    <section className={styles.art} ref={rootRef} data-htheme="dark" id="watches">
      <div className={styles.stage}>
        <div className={styles.dialWrap}>
          <span className={styles.dial} ref={dialRef} aria-hidden />
          <span className={styles.bezel} aria-hidden />
          <span className={styles.sheen} ref={sheenRef} aria-hidden />
        </div>

        <div className={styles.intro} ref={introRef}>
          <span className={styles.eyebrow}>The Art of Time</span>
          <h2 className={styles.bigTitle}>Watchmaking</h2>
        </div>

        <div className={styles.movements}>
          {STORIES.watches.map((w, i) => (
            <article className={styles.movement} key={w.title} ref={addMove}>
              <span className={styles.mIndex}>
                {String(i + 1).padStart(2, "0")} / {String(STORIES.watches.length).padStart(2, "0")}
              </span>
              <h3 className={styles.mName}>{w.title}</h3>
              <p className={styles.mBody}>{w.body}</p>
              <span className={styles.mLink}>
                <button className="line-link">
                  Discover
                  <span className="arrow" />
                </button>
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
