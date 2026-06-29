"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import CartierLogo from "./CartierLogo";
import styles from "./Preloader.module.css";

const MIN_DISPLAY = 1500; // ms — never flash by too fast
const READY_AT = 0.62; // allow entry once early/most hero frames are decoded

export default function Preloader({ progress = 0, onDone }) {
  const rootRef = useRef(null);
  const logoRef = useRef(null);
  const barRef = useRef(null);
  const tagRef = useRef(null);
  const mountedAt = useRef(Date.now());
  const exiting = useRef(false);

  const [shown, setShown] = useState(Math.round(progress * 100));
  const [ready, setReady] = useState(false);

  // intro
  useEffect(() => {
    const tl = gsap.timeline();
    tl.to(logoRef.current, {
      clipPath: "inset(0 0% 0 0)",
      duration: 1.4,
      ease: "power3.inOut",
    }).to(tagRef.current, { opacity: 1, duration: 1, ease: "power2.out" }, "-=0.7");
    return () => tl.kill();
  }, []);

  // animate counter toward real progress
  useEffect(() => {
    const target = Math.min(100, Math.round(progress * 100));
    const obj = { v: shown };
    const t = gsap.to(obj, {
      v: target,
      duration: 0.6,
      ease: "power1.out",
      onUpdate: () => setShown(Math.round(obj.v)),
    });
    gsap.to(barRef.current, {
      scaleX: Math.min(1, progress),
      duration: 0.6,
      ease: "power2.out",
    });
    return () => t.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  useEffect(() => {
    if (progress >= READY_AT) setReady(true);
  }, [progress]);

  // auto-enter once ready + min display elapsed
  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, MIN_DISPLAY - (Date.now() - mountedAt.current));
    const id = setTimeout(exit, wait + 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  function exit() {
    if (exiting.current) return;
    exiting.current = true;
    const tl = gsap.timeline({ onComplete: () => onDone && onDone() });
    tl.to([logoRef.current, tagRef.current, barRef.current], {
      opacity: 0,
      y: -14,
      duration: 0.6,
      ease: "power2.in",
      stagger: 0.04,
    }).to(
      rootRef.current,
      {
        yPercent: -100,
        duration: 1.15,
        ease: "expo.inOut",
      },
      "-=0.2"
    );
  }

  return (
    <div className={styles.root} ref={rootRef}>
      <div className={styles.inner}>
        <div className={styles.logoWrap} ref={logoRef}>
          <CartierLogo className={styles.logo} />
        </div>

        <div className={styles.tagline} ref={tagRef}>
          Maison Cartier — Dubai
        </div>

        <div className={styles.meta}>
          <div className={styles.track}>
            <span className={styles.bar} ref={barRef} />
          </div>
          <div className={styles.row}>
            <span>Preparing the experience</span>
            <span className={styles.count}>{String(shown).padStart(3, "0")}</span>
          </div>
          <button
            className={`${styles.enter} ${ready ? styles.show : ""}`}
            onClick={exit}
            aria-hidden={!ready}
          >
            <span className={styles.dot} />
            Enter
          </button>
        </div>
      </div>
    </div>
  );
}
