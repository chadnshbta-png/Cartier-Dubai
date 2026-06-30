"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import CartierLogo from "./CartierLogo";
import { NAV } from "@/lib/data";
import { useLenis } from "./SmoothScroll";
import styles from "./Header.module.css";

export default function Header({ entered }) {
  const logoRef = useRef(null);
  const [theme, setTheme] = useState("dark");
  const [condensed, setCondensed] = useState(false);
  const [menu, setMenu] = useState(false);
  const lenis = useLenis();

  // logo clip-path reveal once the experience is entered
  useEffect(() => {
    if (!entered) return;
    gsap.to(logoRef.current, {
      clipPath: "inset(0 0% 0 0)",
      duration: 1.2,
      ease: "power3.inOut",
      delay: 0.15,
    });
  }, [entered]);

  // mobile menu: lock the page beneath the overlay (stop Lenis + body), and
  // allow Escape to close. Touch-only concern — desktop never opens the menu.
  useEffect(() => {
    if (menu) {
      if (lenis) lenis.stop();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      if (lenis && document.documentElement.getAttribute("data-entered") === "true") {
        lenis.start();
      }
    }
    const onKey = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menu, lenis]);

  // condensed (glass) state + per-section theme switching.
  // Deterministic probe: read whichever [data-htheme] section sits under the
  // header band each frame — immune to ScrollTrigger toggle ordering / pins.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("[data-htheme]"));
    const PROBE = 72;
    let raf = 0;
    const compute = () => {
      raf = 0;
      let cur = "dark";
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= PROBE && r.bottom > PROBE) cur = s.dataset.htheme;
      }
      setTheme((p) => (p === cur ? p : cur));
      setCondensed(window.scrollY > 40);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    if (lenis) lenis.on("scroll", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      if (lenis) lenis.off("scroll", onScroll);
    };
  }, [lenis]);

  function go(e, href) {
    e.preventDefault();
    setMenu(false);
    // the menu-open lock stops Lenis; resume it now so the smooth scroll below
    // actually runs (Lenis ignores scrollTo while stopped). Idempotent on desktop.
    if (lenis) lenis.start();
    if (href === "#top") {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.querySelector(href);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <header
        className={`${styles.header} ${styles[theme]} ${
          condensed ? styles.condensed : ""
        } ${menu ? styles.menuOpen : ""}`}
      >
        <span className={styles.glass} aria-hidden />

        <a
          href="#top"
          className={styles.logoLink}
          ref={logoRef}
          onClick={(e) => go(e, "#top")}
          aria-label="Cartier — home"
        >
          <CartierLogo className={styles.logo} />
        </a>

        <nav className={styles.nav}>
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className={styles.navItem}
              onClick={(e) => go(e, n.href)}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className={styles.right}>
          <a
            href="#appointment"
            className={styles.appt}
            onClick={(e) => go(e, "#appointment")}
          >
            Book Appointment
          </a>
          <button
            className={`${styles.burger} ${menu ? styles.open : ""}`}
            onClick={() => setMenu((m) => !m)}
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        className={`${styles.overlay} ${menu ? styles.shown : ""}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!menu}
      >
        <span className={styles.overlayK}>Maison Cartier — Dubai</span>

        <nav className={styles.overlayNav}>
          {NAV.map((n, i) => (
            <a
              key={n.href}
              href={n.href}
              className={styles.overlayItem}
              style={{ "--i": i }}
              onClick={(e) => go(e, n.href)}
              tabIndex={menu ? 0 : -1}
            >
              <span className={styles.overlayNo}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.overlayLabel}>{n.label}</span>
            </a>
          ))}
        </nav>

        <div className={styles.overlayFoot} style={{ "--i": NAV.length }}>
          <button
            className="btn-ghost"
            onClick={(e) => go(e, "#appointment")}
            tabIndex={menu ? 0 : -1}
          >
            <span>Book an Appointment</span>
          </button>
          <span className={styles.overlayContact}>
            The Dubai Mall — Fashion Avenue
          </span>
        </div>
      </div>
    </>
  );
}
