"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export function ArtworkHero() {
  const [inView, setInView] = useState(false);
  const [aberrating, setAberrating] = useState(false);

  // Raw mouse position (normalized -1 to 1)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Springified — floaty, not snappy
  const springX = useSpring(mouseX, { stiffness: 35, damping: 18, mass: 1.4 });
  const springY = useSpring(mouseY, { stiffness: 35, damping: 18, mass: 1.4 });

  // Map to subtle rotation (max ±5° each axis)
  const rotateY = useTransform(springX, [-1, 1], [-5, 5]);
  const rotateX = useTransform(springY, [-1, 1], [4, -4]);

  // Breathing animation
  const [breathe, setBreathe] = useState(1);
  useEffect(() => {
    let frame: number;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setBreathe(1 + Math.sin(t * ((Math.PI * 2) / 8)) * 0.006);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const cx = (e.clientX / window.innerWidth - 0.5) * 2;
      const cy = (e.clientY / window.innerHeight - 0.5) * 2;
      mouseX.set(cx);
      mouseY.set(cy);
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    const timer = setTimeout(() => setInView(true), 900);
    return () => clearTimeout(timer);
  }, []);

  const headlineWords = ["BEYOND", "THE", "KNOWN"];

  return (
    <section
      id="hero"
      className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden"
      style={{ perspective: "1400px" }}
    >
      {/* Ambient radial glow behind artwork */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 60% 50% at 50% 55%, rgba(60,180,230,0.05) 0%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Stacked headline — mask reveal */}
      <div
        className="relative z-10 w-full text-center pointer-events-none"
        style={{ padding: "0 clamp(1.5rem, 6vw, 8rem)" }}
      >
        <div className="overflow-hidden mb-2">
          {headlineWords.map((word, i) => (
            <motion.span
              key={word}
              initial={{ y: "100%", opacity: 0 }}
              animate={inView ? { y: "0%", opacity: i === 0 ? 0.9 : i === 1 ? 0.4 : 0.85 } : {}}
              transition={{
                duration: 1.6,
                ease: [0.19, 1, 0.22, 1],
                delay: 0.1 + i * 0.12,
              }}
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 200,
                fontSize:
                  i === 1
                    ? "clamp(1.5rem, 3vw, 3rem)"
                    : "clamp(3.5rem, 7vw, 7rem)",
                letterSpacing: i === 1 ? "0.55em" : "0.22em",
                color: "rgba(255,255,255,1)",
                display: "block",
                lineHeight: i === 1 ? 2.2 : 0.95,
                textTransform: "uppercase",
              }}
            >
              {word}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Artwork — Double-Bezel floating in 3D space */}
      <motion.div
        initial={{ opacity: 0, y: 48 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 2.4, ease: [0.19, 1, 0.22, 1], delay: 0.5 }}
        style={{
          rotateY,
          rotateX,
          scale: breathe,
          transformStyle: "preserve-3d",
          position: "relative",
          zIndex: 5,
          width: "100%",
          maxWidth: "52rem",
          padding: "0 1rem",
          marginTop: "clamp(2rem, 4vh, 4rem)",
        }}
      >
        {/* Outer shell — bezel */}
        <div
          style={{
            borderRadius: "1.5rem",
            padding: "0.375rem",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            boxShadow:
              "0 0 0 0.5px rgba(255,255,255,0.03) inset, 0 24px 80px rgba(5,5,20,0.7), 0 0 80px rgba(60,180,230,0.06)",
          }}
        >
          {/* Inner core */}
          <div
            style={{
              borderRadius: "calc(1.5rem - 0.375rem)",
              overflow: "hidden",
              position: "relative",
              aspectRatio: "1024 / 576",
              background: "#020308",
              boxShadow: "inset 0 1px 1px rgba(255,255,255,0.06)",
            }}
            onMouseEnter={() => setAberrating(true)}
            onMouseLeave={() => setAberrating(false)}
          >
            <Image
              src="/starsite.jpeg"
              alt="Astronaut drifting in deep space — INSTER STALL exhibition artwork"
              fill
              priority
              quality={95}
              style={{
                objectFit: "cover",
                objectPosition: "center",
                userSelect: "none",
                transition: "filter 0.3s ease",
                filter: aberrating ? "saturate(1.15) contrast(1.08)" : "none",
              } as React.CSSProperties}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 60vw"
            />
            {/* Chromatic aberration — red channel */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: "url('/starsite.jpeg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                mixBlendMode: "screen",
                opacity: aberrating ? 0.12 : 0,
                transform: aberrating ? "translateX(-3px)" : "translateX(0)",
                transition: "opacity 0.25s ease, transform 0.25s ease",
                filter: "url(#redChannel)",
                pointerEvents: "none",
              }}
            />
            {/* Chromatic aberration — blue channel */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: "url('/starsite.jpeg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                mixBlendMode: "screen",
                opacity: aberrating ? 0.1 : 0,
                transform: aberrating ? "translateX(3px)" : "translateX(0)",
                transition: "opacity 0.25s ease, transform 0.25s ease",
                filter: "hue-rotate(180deg) saturate(2)",
                pointerEvents: "none",
              }}
            />
            {/* Scanline flash on hover entry */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, y: "-100%" }}
              animate={aberrating ? { opacity: [0, 0.08, 0], y: "100%" } : { opacity: 0 }}
              transition={{ duration: 0.7, ease: "linear" }}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                height: "40%",
                background:
                  "linear-gradient(to bottom, transparent, rgba(80,200,240,0.06), transparent)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>
      </motion.div>

      {/* Exhibition label beneath artwork */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 2, delay: 1.6 }}
        className="relative z-10 mt-8 text-center"
      >
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 300,
            fontSize: "0.6rem",
            letterSpacing: "0.38em",
            color: "rgba(255,255,255,0.22)",
            textTransform: "uppercase",
          }}
        >
          EXHIBITION 01&nbsp;·&nbsp;INSTER STALL
        </p>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 2, delay: 2.4 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3"
      >
        <span
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 300,
            fontSize: "0.45rem",
            letterSpacing: "0.45em",
            color: "rgba(255,255,255,0.18)",
            textTransform: "uppercase",
          }}
        >
          SCROLL
        </span>
        {/* Particle dot */}
        <motion.div
          animate={{ y: [0, 10, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
          style={{
            width: 3,
            height: 3,
            borderRadius: "50%",
            background: "rgba(80, 200, 240, 0.7)",
            boxShadow: "0 0 6px rgba(80, 200, 240, 0.5)",
          }}
        />
        <div
          style={{
            width: 1,
            height: 32,
            background: "linear-gradient(to bottom, rgba(80,200,240,0.2), transparent)",
          }}
        />
      </motion.div>
    </section>
  );
}
