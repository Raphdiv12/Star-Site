"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

export function ExhibitionNav() {
  const { scrollY } = useScroll();
  const [heroHeight, setHeroHeight] = useState(800);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (hero) setHeroHeight(hero.offsetHeight);
  }, []);

  // Appear only after scrolling 70% through the hero
  const rawOpacity = useTransform(scrollY, [heroHeight * 0.6, heroHeight * 0.9], [0, 1]);
  const rawY = useTransform(scrollY, [heroHeight * 0.6, heroHeight * 0.9], [-20, 0]);
  const opacity = useSpring(rawOpacity, { stiffness: 120, damping: 20 });
  const y = useSpring(rawY, { stiffness: 120, damping: 20 });

  return (
    <motion.nav
      aria-label="Exhibition navigation"
      style={{
        opacity,
        y,
        position: "fixed",
        top: "1.5rem",
        left: "50%",
        translateX: "-50%",
        zIndex: "var(--z-nav)" as unknown as number,
        display: "flex",
        alignItems: "center",
        gap: "2.5rem",
        padding: "0.6rem 1.75rem",
        borderRadius: "9999px",
        background: "rgba(5, 5, 12, 0.65)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: "1px solid rgba(255, 255, 255, 0.07)",
        boxShadow:
          "0 0 0 0.5px rgba(255,255,255,0.04) inset, 0 8px 32px rgba(0,0,0,0.5)",
        whiteSpace: "nowrap",
        pointerEvents: "auto",
      }}
    >
      {/* Wordmark */}
      <motion.span
        whileHover={{ color: "rgba(80, 200, 240, 0.9)" }}
        transition={{ duration: 0.3 }}
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 300,
          fontSize: "clamp(0.55rem, 0.9vw, 0.7rem)",
          letterSpacing: "0.55em",
          color: "rgba(255,255,255,0.55)",
          textTransform: "uppercase",
          userSelect: "none",
          transition: "color 0.3s ease",
        }}
      >
        INSTER
      </motion.span>

      {/* Divider */}
      <span
        aria-hidden="true"
        style={{
          display: "block",
          width: 1,
          height: "0.85rem",
          background: "rgba(255,255,255,0.1)",
          flexShrink: 0,
        }}
      />

      {/* Exhibition label */}
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 300,
          fontSize: "clamp(0.45rem, 0.75vw, 0.58rem)",
          letterSpacing: "0.4em",
          color: "rgba(255,255,255,0.22)",
          textTransform: "uppercase",
          userSelect: "none",
        }}
      >
        EXHIBITION 01
      </span>
    </motion.nav>
  );
}
