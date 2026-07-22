"use client";

import React, { useEffect, useState } from "react";
import { SpaceCanvas } from "@/components/SpaceCanvas";
import { ExhibitionNav } from "@/components/ExhibitionNav";
import { ExhibitionCursor } from "@/components/ExhibitionCursor";
import { AmbientSound } from "@/components/AmbientSound";
import { ConstellationTrail } from "@/components/ConstellationTrail";
import { CoordinatesHUD } from "@/components/CoordinatesHUD";
import { ArtworkHero } from "@/components/ArtworkHero";
import { VisionSection } from "@/components/VisionSection";
import { JourneySection } from "@/components/JourneySection";
import { ReflectionSection } from "@/components/ReflectionSection";
import { FinalSection } from "@/components/FinalSection";
import { SmoothScroll } from "@/components/SmoothScroll";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fade out load overlay
    const timer = setTimeout(() => {
      setLoading(false);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SmoothScroll>
      {/* Intro sequence black overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 99999,
              background: "#030304",
            }}
          />
        )}
      </AnimatePresence>

      {/* Navigation Layer */}
      <ExhibitionNav />

      {/* Interactive 3D Cursor (Desktops only) */}
      <ExhibitionCursor />

      {/* Constellation star trail behind cursor */}
      <ConstellationTrail />

      {/* Mission Control coordinates HUD */}
      <CoordinatesHUD />

      {/* Ambient sound engine + toggle button */}
      <AmbientSound />

      {/* WebGL Atmosphere Background */}
      <SpaceCanvas />

      {/* Narrative Scroll Flow */}
      <main className="relative z-10 flex flex-col">
        {/* Hero Landing */}
        <ArtworkHero />

        {/* Vision Editorial */}
        <VisionSection />

        {/* Asymmetric Themes */}
        <JourneySection />

        {/* Focused Quotation */}
        <ReflectionSection />

        {/* Minimal End CTA */}
        <FinalSection />
      </main>
    </SmoothScroll>
  );
}
