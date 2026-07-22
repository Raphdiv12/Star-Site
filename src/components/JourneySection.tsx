"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";

// ─── Constellation SVG Lines ─────────────────────────────────────────────────
// Connects EXPLORE → OBSERVE → TRANSCEND with animated draw paths
function ConstellationLines({ inView }: { inView: boolean }) {
  // Positions are approximate % of the 80vh container
  // EXPLORE: top:16% left:5% → centre ≈ (12%, 18%)
  // OBSERVE:  top:44% left:36% → centre ≈ (55%, 46%)
  // TRANSCEND: bottom:14% right:4% → centre ≈ (88%, 82%)
  // These are drawn in a 100×100 viewBox that fills the container

  return (
    <svg
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        overflow: "visible",
      }}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {/* EXPLORE → OBSERVE */}
      <motion.line
        x1="14" y1="22"
        x2="52" y2="46"
        stroke="rgba(80,200,240,0.12)"
        strokeWidth="0.12"
        strokeDasharray="1 0.5"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={inView ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 2, ease: [0.19, 1, 0.22, 1], delay: 0.6 }}
      />
      {/* OBSERVE → TRANSCEND */}
      <motion.line
        x1="52" y1="46"
        x2="86" y2="80"
        stroke="rgba(80,200,240,0.1)"
        strokeWidth="0.12"
        strokeDasharray="1 0.5"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={inView ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 2, ease: [0.19, 1, 0.22, 1], delay: 1.0 }}
      />
      {/* Node dots at word positions */}
      {[
        { cx: 14, cy: 22, delay: 0.5 },
        { cx: 52, cy: 46, delay: 0.9 },
        { cx: 86, cy: 80, delay: 1.3 },
      ].map(({ cx, cy, delay }) => (
        <motion.circle
          key={`${cx}-${cy}`}
          cx={cx} cy={cy} r={0.4}
          fill="rgba(80,200,240,0.5)"
          initial={{ scale: 0, opacity: 0 }}
          animate={inView ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1], delay }}
        />
      ))}
    </svg>
  );
}

// ─── Gravity Letter ──────────────────────────────────────────────────────────
interface GravityLetterProps {
  char: string;
  index: number;
  totalInView: boolean;
  delay: number;
  fontSize: string;
  baseColor: string;
}

function GravityLetter({
  char,
  index,
  totalInView,
  delay,
  fontSize,
  baseColor,
}: GravityLetterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 16, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 180, damping: 16, mass: 0.4 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = 120;
      if (dist < maxDist) {
        const force = (1 - dist / maxDist) * 7;
        x.set((dx / dist) * force);
        y.set((dy / dist) * force);
      } else {
        x.set(0);
        y.set(0);
      }
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [x, y]);

  return (
    <motion.span
      ref={ref}
      style={{
        x: springX,
        y: springY,
        display: "inline-block",
        fontFamily: "var(--font-display)",
        fontWeight: 200,
        fontSize,
        letterSpacing: "0.12em",
        lineHeight: 1,
        // Outlined-to-fill on parent hover (handled by CSS)
        WebkitTextStroke: `1px ${baseColor}`,
        color: "transparent",
        transition: "color 0.5s cubic-bezier(0.32,0.72,0,1), -webkit-text-stroke-color 0.5s cubic-bezier(0.32,0.72,0,1)",
        willChange: "transform",
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={totalInView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 1.2,
        ease: [0.19, 1, 0.22, 1],
        delay: delay + index * 0.04,
      }}
      className="gravity-letter"
    >
      {char}
    </motion.span>
  );
}

// ─── Theme Word ──────────────────────────────────────────────────────────────
interface ThemeWordProps {
  word: string;
  size: string;
  coord: string;
  delay: number;
  lineDelay: number;
  inView: boolean;
}

function ThemeWord({ word, size, coord, delay, lineDelay, inView }: ThemeWordProps) {
  const strokeColor = "rgba(255,255,255,0.45)";

  return (
    <div
      className="flex flex-col items-start journey-word-group"
      data-cursor-hover
    >
      {/* Vertical accent line */}
      <motion.div
        initial={{ scaleY: 0 }}
        animate={inView ? { scaleY: 1 } : {}}
        transition={{ duration: 0.9, ease: [0.19, 1, 0.22, 1], delay: lineDelay }}
        style={{
          width: 1,
          height: 40,
          background: "rgba(255,255,255,0.16)",
          marginBottom: "0.8rem",
          transformOrigin: "bottom",
        }}
      />

      {/* Word — individual gravity letters */}
      <div className="journey-word flex" style={{ gap: "0.01em" }}>
        {word.split("").map((char, i) => (
          <GravityLetter
            key={`${word}-${i}`}
            char={char}
            index={i}
            totalInView={inView}
            delay={delay}
            fontSize={size}
            baseColor={strokeColor}
          />
        ))}
      </div>

      {/* Coordinate */}
      <motion.span
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 1.5, delay: delay + 0.6 }}
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 300,
          fontSize: "0.46rem",
          letterSpacing: "0.28em",
          color: "rgba(255,255,255,0.13)",
          textTransform: "uppercase",
          marginTop: "0.75rem",
          display: "block",
        }}
      >
        {coord}
      </motion.span>
    </div>
  );
}

const themes = [
  {
    word: "EXPLORE",
    size: "clamp(3rem, 7vw, 6.5rem)",
    position: { top: "16%", left: "5%" },
    coord: "RA 05h 34m · DEC +22°00′",
    delay: 0,
    lineDelay: 0.25,
  },
  {
    word: "OBSERVE",
    size: "clamp(2rem, 4.5vw, 4rem)",
    position: { top: "44%", left: "36%" },
    coord: "RA 17h 45m · DEC −29°00′",
    delay: 0.2,
    lineDelay: 0.45,
  },
  {
    word: "TRANSCEND",
    size: "clamp(2.8rem, 6vw, 5.5rem)",
    position: { bottom: "14%", right: "4%" },
    coord: "RA 12h 30m · DEC +12°23′",
    delay: 0.42,
    lineDelay: 0.65,
  },
];

export function JourneySection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15%" });

  return (
    <section
      ref={ref}
      id="journey"
      className="relative min-h-[100dvh] overflow-hidden"
      style={{ padding: "clamp(4rem, 8vh, 8rem) clamp(2rem, 6vw, 6rem)" }}
    >
      {/* Section eyebrow */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 300,
          fontSize: "0.55rem",
          letterSpacing: "0.42em",
          color: "rgba(80,200,240,0.5)",
          textTransform: "uppercase",
          position: "relative",
          zIndex: 10,
        }}
      >
        JOURNEY — 002
      </motion.p>

      {/* Desktop: absolute positioned with constellation lines */}
      <div
        className="hidden lg:block"
        style={{
          position: "relative",
          height: "80vh",
          marginTop: "2rem",
        }}
      >
        {/* SVG constellation connecting the words */}
        <ConstellationLines inView={inView} />

        {themes.map((theme) => (
          <div
            key={theme.word}
            style={{ position: "absolute", ...theme.position }}
          >
            <ThemeWord {...theme} inView={inView} />
          </div>
        ))}
      </div>

      {/* Mobile: stacked layout */}
      <div className="lg:hidden flex flex-col gap-16 mt-16">
        {themes.map((theme) => (
          <ThemeWord key={theme.word} {...theme} inView={inView} />
        ))}
      </div>

      <style>{`
        .journey-word-group:hover .gravity-letter {
          color: rgba(255, 255, 255, 0.92) !important;
          -webkit-text-stroke-color: transparent !important;
        }
        .journey-word-group:hover .gravity-letter {
          text-shadow: 0 0 35px rgba(80, 200, 240, 0.15);
        }
      `}</style>
    </section>
  );
}
