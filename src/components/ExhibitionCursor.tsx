"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValue, useSpring, motion } from "framer-motion";

export function ExhibitionCursor() {
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressing, setPressing] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);

  // Outer ring — floaty spring
  const ringX = useSpring(rawX, { stiffness: 100, damping: 14, mass: 0.9 });
  const ringY = useSpring(rawY, { stiffness: 100, damping: 14, mass: 0.9 });

  // Core dot — snappier
  const dotX = useSpring(rawX, { stiffness: 500, damping: 32, mass: 0.15 });
  const dotY = useSpring(rawY, { stiffness: 500, damping: 32, mass: 0.15 });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (min-width: 768px)");
    setEnabled(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      setHovering(
        t.tagName === "A" ||
        t.tagName === "BUTTON" ||
        !!t.closest("a") ||
        !!t.closest("button") ||
        t.hasAttribute("data-cursor-hover") ||
        !!t.closest("[data-cursor-hover]")
      );
    };

    const onDown = () => setPressing(true);
    const onUp   = () => setPressing(false);

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup",   onUp,   { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup",   onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled, visible, rawX, rawY]);

  if (!enabled) return null;

  const ringSize = pressing ? 28 : hovering ? 50 : 34;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-cursor)" as unknown as number,
        pointerEvents: "none",
      }}
    >
      {/* Outer glowing ring */}
      <motion.div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          width: ringSize,
          height: ringSize,
          borderRadius: "50%",
          border: hovering
            ? "1px solid rgba(80, 200, 240, 0.45)"
            : "1px solid rgba(255, 255, 255, 0.28)",
          boxShadow: hovering
            ? "0 0 12px rgba(80, 200, 240, 0.14)"
            : "none",
          opacity: visible ? 1 : 0,
          transition:
            "width 0.22s cubic-bezier(0.32,0.72,0,1), height 0.22s cubic-bezier(0.32,0.72,0,1), border-color 0.28s ease, box-shadow 0.28s ease, opacity 0.28s ease",
        }}
      />

      {/* Cyan core dot */}
      <motion.div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          x: dotX,
          y: dotY,
          translateX: "-50%",
          translateY: "-50%",
          width: pressing ? 3 : hovering ? 6 : 4,
          height: pressing ? 3 : hovering ? 6 : 4,
          borderRadius: "50%",
          background: "rgba(80, 200, 240, 0.88)",
          boxShadow: "0 0 7px rgba(80, 200, 240, 0.65)",
          opacity: visible ? (hovering ? 0.65 : 1) : 0,
          transition:
            "width 0.22s cubic-bezier(0.32,0.72,0,1), height 0.22s cubic-bezier(0.32,0.72,0,1), opacity 0.28s ease",
        }}
      />
    </div>
  );
}
