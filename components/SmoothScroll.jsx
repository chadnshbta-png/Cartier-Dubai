"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const LenisContext = createContext(null);
export const useLenis = () => useContext(LenisContext);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function SmoothScroll({ children }) {
  const [lenis, setLenis] = useState(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // lerp-only smoothing: a responsive glide (no heavy inertia) that pairs
    // with ScrollTrigger scrub:true so frame playback feels directly attached.
    const instance = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      // honour reduced-motion: instant, no inertia
      ...(reduced.current ? { lerp: 1, smoothWheel: false } : {}),
    });

    instance.on("scroll", ScrollTrigger.update);

    const raf = (time) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    setLenis(instance);
    window.__lenis = instance;

    // ── Global scroll-reveal: fade/translate any [data-reveal] into view ──
    const revealEls = gsap.utils.toArray("[data-reveal]");
    const batch = ScrollTrigger.batch(revealEls, {
      start: "top 88%",
      once: true,
      onEnter: (els) =>
        els.forEach((el, i) =>
          setTimeout(() => el.classList.add("is-in"), i * 70)
        ),
    });

    const rules = gsap.utils.toArray(".rule");
    const ruleTriggers = rules.map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: "top 92%",
        once: true,
        onEnter: () => el.classList.add("is-in"),
      })
    );

    // Refresh once everything (fonts, first images) settles to fix start positions
    const refresh = () => ScrollTrigger.refresh();
    const t1 = setTimeout(refresh, 350);
    window.addEventListener("load", refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

    return () => {
      clearTimeout(t1);
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(raf);
      batch.forEach((b) => b.kill());
      ruleTriggers.forEach((t) => t.kill());
      instance.destroy();
      window.__lenis = null;
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
