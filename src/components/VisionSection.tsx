"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export function VisionSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20%" });

  return (
    <section
      ref={ref}
      id="vision"
      className="relative min-h-[100dvh] flex items-center overflow-hidden"
      style={{ padding: "clamp(6rem, 12vh, 12rem) clamp(2rem, 8vw, 8rem)" }}
    >
      {/* Ambient radial glow — behind text block */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "50%",
          left: "clamp(2rem, 8vw, 8rem)",
          transform: "translateY(-50%)",
          width: "min(50vw, 40rem)",
          height: "60%",
          background:
            "radial-gradient(ellipse at 20% 50%, rgba(60,180,230,0.06) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />

      {/* Hairline accent */}
      <motion.div
        initial={{ scaleX: 0, originX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 1.8, ease: [0.19, 1, 0.22, 1], delay: 0.1 }}
        style={{
          position: "absolute",
          top: "50%",
          left: "clamp(2rem, 8vw, 8rem)",
          right: "clamp(2rem, 8vw, 8rem)",
          height: "1px",
          background:
            "linear-gradient(to right, rgba(255,255,255,0.05), transparent)",
          transformOrigin: "left",
        }}
      />

      <div className="relative z-10 max-w-3xl">
        {/* Main editorial text */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.8, ease: [0.19, 1, 0.22, 1], delay: 0.1 }}
        >
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 200,
              fontSize: "clamp(2rem, 4vw, 3.5rem)",
              lineHeight: 1.25,
              letterSpacing: "0.02em",
              color: "rgba(255,255,255,0.88)",
              marginBottom: "2rem",
              textWrap: "balance",
            } as React.CSSProperties}
          >
            Humanity has always looked outward.
          </p>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.8, ease: [0.19, 1, 0.22, 1], delay: 0.35 }}
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 200,
              fontSize: "clamp(1.6rem, 3.2vw, 2.8rem)",
              lineHeight: 1.3,
              letterSpacing: "0.02em",
              color: "rgba(255,255,255,0.3)",
              textWrap: "balance",
            } as React.CSSProperties}
          >
            Into darkness. Into silence. Into the infinite unknown where wonder lives.
          </motion.p>
        </motion.div>

        {/* Coordinate label — bottom-left corner, DM Mono */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 2, delay: 1 }}
          style={{ marginTop: "4rem" }}
        >
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 300,
              fontSize: "0.52rem",
              letterSpacing: "0.3em",
              color: "rgba(255,255,255,0.12)",
              textTransform: "uppercase",
              display: "block",
            }}
          >
            48°52&apos;N · 2°21&apos;E · DEEP FIELD
          </span>
        </motion.div>
      </div>
    </section>
  );
}
