"use client";

import { useRef } from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";

export function FinalSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  // Magnetic hover for the CTA button
  const btnX = useMotionValue(0);
  const btnY = useMotionValue(0);
  const springBtnX = useSpring(btnX, { stiffness: 200, damping: 20, mass: 0.5 });
  const springBtnY = useSpring(btnY, { stiffness: 200, damping: 20, mass: 0.5 });
  const arrowX = useTransform(springBtnX, [-40, 40], [-5, 5]);
  const arrowY = useTransform(springBtnY, [-40, 40], [-3, 3]);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    btnX.set(e.clientX - rect.left - rect.width / 2);
    btnY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    btnX.set(0);
    btnY.set(0);
  };

  return (
    <section
      ref={ref}
      id="final"
      className="relative min-h-[100dvh] flex flex-col items-center justify-center text-center overflow-hidden"
      style={{ padding: "clamp(4rem, 10vh, 10rem) clamp(2rem, 10vw, 14rem)" }}
    >
      {/* Ambient glow — slightly different hue from reflection */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 50% 40% at 50% 60%, rgba(60,120,200,0.05) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 2, ease: [0.19, 1, 0.22, 1], delay: 0.2 }}
        className="flex flex-col items-center gap-16"
      >
        {/* Pre-CTA context */}
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 200,
            fontSize: "clamp(1.5rem, 3vw, 2.5rem)",
            letterSpacing: "0.04em",
            color: "rgba(255,255,255,0.3)",
            maxWidth: "38ch",
            lineHeight: 1.4,
            textWrap: "balance",
          } as React.CSSProperties}
        >
          The edge of the known is not an ending.
          <br />
          It is an invitation.
        </p>

        {/* Button-in-Button CTA */}
        <motion.button
          data-cursor-hover
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ x: springBtnX, y: springBtnY }}
          whileHover="hovered"
          whileTap={{ scale: 0.97 }}
          initial="idle"
          aria-label="Begin your space exploration"
          className="group relative flex items-center gap-0 focus-visible:outline-none"
        >
          {/* Outer pill */}
          <motion.div
            variants={{
              idle: {
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "none",
              },
              hovered: {
                background: "rgba(80,200,240,0.06)",
                border: "1px solid rgba(80,200,240,0.2)",
                boxShadow: "0 0 32px rgba(80,200,240,0.08)",
              },
            }}
            transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              padding: "0.85rem 1rem 0.85rem 1.75rem",
              borderRadius: "9999px",
            }}
          >
            {/* Label */}
            <motion.span
              variants={{
                idle: { color: "rgba(255,255,255,0.6)" },
                hovered: { color: "rgba(255,255,255,0.95)" },
              }}
              transition={{ duration: 0.35 }}
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 300,
                fontSize: "clamp(0.7rem, 1.2vw, 0.85rem)",
                letterSpacing: "0.45em",
                textTransform: "uppercase",
              }}
            >
              BEGIN EXPLORATION
            </motion.span>

            {/* Nested arrow circle — Button-in-Button */}
            <motion.div
              variants={{
                idle: {
                  background: "rgba(255,255,255,0.06)",
                  x: 0,
                  y: 0,
                  scale: 1,
                },
                hovered: {
                  background: "rgba(80,200,240,0.15)",
                  x: 2,
                  y: -1,
                  scale: 1.08,
                },
              }}
              transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
              style={{
                x: arrowX,
                y: arrowY,
                width: 34,
                height: 34,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M2 7h10M7 2l5 5-5 5"
                  stroke="rgba(80,200,240,0.8)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  variants={{
                    idle: { stroke: "rgba(255,255,255,0.5)" },
                    hovered: { stroke: "rgba(80,200,240,0.9)" },
                  }}
                  transition={{ duration: 0.35 }}
                />
              </svg>
            </motion.div>
          </motion.div>
        </motion.button>
      </motion.div>

      {/* Bottom credits */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 2, delay: 1.4 }}
        style={{
          position: "absolute",
          bottom: "clamp(2rem, 5vh, 4rem)",
          left: "50%",
          transform: "translateX(-50%)",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 300,
            fontSize: "0.48rem",
            letterSpacing: "0.32em",
            color: "rgba(255,255,255,0.1)",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          INSTER STALL · EXHIBITION 01 · 2026
        </p>
      </motion.footer>
    </section>
  );
}
