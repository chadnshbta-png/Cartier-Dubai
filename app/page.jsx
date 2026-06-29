"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import SmoothScroll, { useLenis } from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import MaisonSection from "@/components/MaisonSection";
import LoveFeature from "@/components/LoveFeature";
import ProductGallery from "@/components/ProductGallery";
import JewelryPortal from "@/components/JewelryPortal";
import JewelryIntro from "@/components/JewelryIntro";
import JewelryExhibition from "@/components/JewelryExhibition";
import RevealedManifesto from "@/components/RevealedManifesto";
import SummerEditorial from "@/components/SummerEditorial";
import ArtOfTime from "@/components/ArtOfTime";
import Footer from "@/components/Footer";
import { BAGS, GLASSES } from "@/lib/data";

const HeroMemo = memo(Hero);

export default function Page() {
  return (
    <SmoothScroll>
      <Experience />
    </SmoothScroll>
  );
}

function Experience() {
  const lenis = useLenis();
  const [progress, setProgress] = useState(0);
  const [entered, setEntered] = useState(false);
  const [showPreloader, setShowPreloader] = useState(true);
  const progressRef = useRef(0);

  // Hero reports decode progress; keep it stable so Hero never re-renders.
  const onProgress = useCallback((p) => {
    // only bump state when it changes by ~1% to limit re-renders
    if (p - progressRef.current >= 0.01 || p >= 1) {
      progressRef.current = p;
      setProgress(p);
    }
  }, []);

  // lock the page until the experience is entered
  useEffect(() => {
    if (!lenis) return;
    if (entered) {
      lenis.start();
      document.body.style.overflow = "";
      document.documentElement.setAttribute("data-entered", "true");
    } else {
      lenis.stop();
      window.scrollTo(0, 0);
      document.body.style.overflow = "hidden";
    }
  }, [entered, lenis]);

  return (
    <>
      {showPreloader && (
        <Preloader
          progress={progress}
          onDone={() => {
            setEntered(true);
            setShowPreloader(false);
          }}
        />
      )}

      <Header entered={entered} />

      <main id="top">
        <HeroMemo onProgress={onProgress} />
        <MaisonSection />
        <LoveFeature />
        <ProductGallery
          id="bags"
          index="Cartier Leather Goods"
          title="Leather Goods"
          intro="Through these creations, Cartier celebrates the elegance and the precious nature of details. Hover to see each piece worn."
          items={BAGS}
          cta="Discover the collection"
        />
        <ProductGallery
          id="glasses"
          index="Eyewear"
          title="Sunglasses"
          intro="These collections reflect the spirit of a Maison that reinterprets its vocabulary and design codes with perpetual relevance."
          items={GLASSES}
          cta="Discover the collection"
        />
        <JewelryPortal />
        <JewelryIntro />
        <JewelryExhibition />
        <RevealedManifesto />
        <SummerEditorial />
        <ArtOfTime />
        <Footer />
      </main>
    </>
  );
}
