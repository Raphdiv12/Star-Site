"use client";

import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";

const sections = [
  {
    id: "hero",
    label: "VOID ENTRY",
    ra: "00h 00m 00s",
    dec: "+00°00′00″",
    alt: "0.00 AU",
    index: "01",
  },
  {
    id: "vision",
    label: "DEEP FIELD",
    ra: "05h 34m 32s",
    dec: "+22°00′52″",
    alt: "432.81 LY",
    index: "02",
  },
  {
    id: "journey",
    label: "STELLAR DRIFT",
    ra: "17h 45m 40s",
    dec: "−29°00′28″",
    alt: "26,000 LY",
    index: "03",
  },
  {
    id: "reflection",
    label: "EVENT HORIZON",
    ra: "12h 30m 49s",
    dec: "+12°23′28″",
    alt: "53.5 MLY",
    index: "04",
  },
  {
    id: "final",
    label: "OPEN VOID",
    ra: "00h 42m 44s",
    dec: "+41°16′09″",
    alt: "2.537 MLY",
    index: "05",
  },
];

function BlinkingDot() {
  return (
    <motion.span
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
      style={{
        display: "inline-block",
        width: 4,
        height: 4,
        borderRadius: "50%",
        background: "rgba(80, 200, 240, 0.9)",
        boxShadow: "0 0 6px rgba(80, 200, 240, 0.7)",
        flexShrink: 0,
      }}
    />
  );
}

export function CoordinatesHUD() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  const observerRefs = useRef<IntersectionObserver[]>([]);

  // Show HUD only after scrolling slightly away from very top
  const { scrollY } = useScroll() as { scrollY: { get: () => number; onChange: (cb: (v: number) => void) => () => void } };

  useEffect(() => {
    const unsub = scrollY.onChange((v: number) => {
      setVisible(v > 80);
    });
    return unsub;
  }, [scrollY]);

  // Track which section is active via IntersectionObserver
  useEffect(() => {
    const observers = sections.map((sec, i) => {
      const el = document.getElementById(sec.id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(i);
        },
        { threshold: 0.4 }
      );
      obs.observe(el);
      return obs;
    }).filter(Boolean) as IntersectionObserver[];

    observerRefs.current = observers;
    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  const current = sections[active];

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}
          aria-label="Space navigation coordinates"
          className="hidden lg:flex"
          style={{
            position: "fixed",
            right: "1.75rem",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: "var(--z-nav)" as unknown as number,
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "0.75rem",
            pointerEvents: "none",
          }}
        >
          {/* Section index dots */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", alignItems: "flex-end", marginBottom: "0.5rem" }}>
            {sections.map((sec, i) => (
              <motion.div
                key={sec.id}
                animate={{
                  width: i === active ? 20 : 6,
                  opacity: i === active ? 1 : 0.25,
                  background: i === active ? "rgba(80,200,240,0.9)" : "rgba(255,255,255,0.4)",
                }}
                transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                style={{
                  height: 1,
                  borderRadius: 2,
                }}
              />
            ))}
          </div>

          {/* Live coordinate readout */}
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: "0.3rem",
              }}
            >
              {/* Blinking status + label */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 300,
                    fontSize: "0.45rem",
                    letterSpacing: "0.4em",
                    color: "rgba(80,200,240,0.6)",
                    textTransform: "uppercase",
                  }}
                >
                  {current.index} · {current.label}
                </span>
                <BlinkingDot />
              </div>

              {/* RA */}
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 300,
                  fontSize: "0.42rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.2)",
                  textTransform: "uppercase",
                }}
              >
                RA {current.ra}
              </span>

              {/* DEC */}
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 300,
                  fontSize: "0.42rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.2)",
                  textTransform: "uppercase",
                }}
              >
                DEC {current.dec}
              </span>

              {/* ALT (distance) */}
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 300,
                  fontSize: "0.42rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.12)",
                  textTransform: "uppercase",
                }}
              >
                {current.alt}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Vertical scan line */}
          <div
            style={{
              width: 1,
              height: 48,
              background:
                "linear-gradient(to bottom, rgba(80,200,240,0.3), transparent)",
              marginTop: "0.25rem",
            }}
          />
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
