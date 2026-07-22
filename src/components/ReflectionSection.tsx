"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const quoteWords = [
  "The", "universe", "is", "under", "no", "obligation",
  "to", "make", "sense", "to", "you."
];

export function ReflectionSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section
      ref={ref}
      id="reflection"
      className="relative min-h-[100dvh] flex flex-col items-center justify-center text-center overflow-hidden"
      style={{ padding: "clamp(6rem, 12vh, 12rem) clamp(2rem, 10vw, 14rem)" }}
    >
      {/* Horizontal hairline above — visual break from Journey */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ duration: 2, ease: [0.19, 1, 0.22, 1] }}
        style={{
          position: "absolute",
          top: 0,
          left: "clamp(2rem, 10vw, 14rem)",
          right: "clamp(2rem, 10vw, 14rem)",
          height: "1px",
          background:
            "linear-gradient(to right, transparent, rgba(255,255,255,0.06), transparent)",
          transformOrigin: "center",
        }}
      />

      {/* Ambient glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(60,180,230,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div className="relative max-w-4xl mx-auto">
        {/* Character-by-character word reveal */}
        <motion.blockquote
          aria-label="The universe is under no obligation to make sense to you."
          className="relative z-10"
        >
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 200,
              fontSize: "clamp(2rem, 4.5vw, 4rem)",
              lineHeight: 1.22,
              letterSpacing: "0.025em",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "0 0.32em",
            }}
          >
            {quoteWords.map((word, i) => (
              <motion.span
                key={`${word}-${i}`}
                initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
                animate={
                  inView
                    ? { opacity: i < 6 ? 0.88 : 0.38, y: 0, filter: "blur(0px)" }
                    : {}
                }
                transition={{
                  duration: 0.9,
                  ease: [0.19, 1, 0.22, 1],
                  delay: 0.3 + i * 0.07,
                }}
                style={{
                  display: "inline-block",
                  color: "inherit",
                }}
              >
                {word}
              </motion.span>
            ))}
          </p>
        </motion.blockquote>

        {/* Attribution */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.6, ease: [0.19, 1, 0.22, 1], delay: 1.4 }}
          style={{ marginTop: "3.5rem" }}
        >
          {/* Thin horizontal rule */}
          <div
            style={{
              width: "1.5rem",
              height: 1,
              background: "rgba(255,255,255,0.15)",
              margin: "0 auto 1.25rem",
            }}
          />
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 300,
              fontStyle: "italic",
              fontSize: "0.6rem",
              letterSpacing: "0.3em",
              color: "rgba(255,255,255,0.22)",
              textTransform: "uppercase",
            }}
          >
            Neil deGrasse Tyson
          </p>
        </motion.div>
      </div>
    </section>
  );
}
