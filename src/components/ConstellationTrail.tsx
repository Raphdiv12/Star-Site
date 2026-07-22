"use client";

import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;       // 0 → 1
  maxLife: number;
  size: number;
  brightness: number;
  trail: boolean;     // whether to draw a line to prev particle
}

export function ConstellationTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const mouse = useRef({ x: -999, y: -999, px: -999, py: -999 });
  const raf = useRef<number>(0);
  const lastEmit = useRef(0);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (min-width: 768px)");
    setEnabled(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      mouse.current.px = mouse.current.x;
      mouse.current.py = mouse.current.y;
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const emit = (x: number, y: number) => {
      // Main trail particle
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.08 + Math.random() * 0.18;
      particles.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.04,
        life: 0,
        maxLife: 90 + Math.random() * 60,
        size: 0.8 + Math.random() * 1.4,
        brightness: 0.6 + Math.random() * 0.4,
        trail: Math.random() > 0.55,
      });

      // Occasional "star flare" — bigger, faster fade
      if (Math.random() < 0.18) {
        particles.current.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4 - 0.1,
          life: 0,
          maxLife: 40 + Math.random() * 30,
          size: 1.8 + Math.random() * 2,
          brightness: 1,
          trail: false,
        });
      }
    };

    const draw = (now: number) => {
      raf.current = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Emit new particles from cursor movement
      const dx = mouse.current.x - mouse.current.px;
      const dy = mouse.current.y - mouse.current.py;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 2 && now - lastEmit.current > 16) {
        // Emit along the movement path
        const steps = Math.min(Math.floor(dist / 4), 4);
        for (let s = 0; s <= steps; s++) {
          const t = steps === 0 ? 1 : s / steps;
          emit(
            mouse.current.px + dx * t,
            mouse.current.py + dy * t
          );
        }
        lastEmit.current = now;
      }

      // Cap particle count
      if (particles.current.length > 220) {
        particles.current.splice(0, particles.current.length - 220);
      }

      // Draw particles
      const alive: Particle[] = [];
      for (let i = 0; i < particles.current.length; i++) {
        const p = particles.current[i];
        p.life++;
        if (p.life >= p.maxLife) continue;
        alive.push(p);

        const progress = p.life / p.maxLife;
        // Ease in then ease out
        const alpha =
          progress < 0.15
            ? (progress / 0.15) * p.brightness
            : p.brightness * (1 - (progress - 0.15) / 0.85);

        // Move (very slight drift)
        p.x += p.vx;
        p.y += p.vy;

        // Draw the dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(80, 200, 240, ${alpha * 0.9})`;
        ctx.fill();

        // Cross/sparkle on larger particles
        if (p.size > 1.6 && progress < 0.4) {
          const armLen = p.size * 2.5;
          ctx.strokeStyle = `rgba(80, 200, 240, ${alpha * 0.35})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(p.x - armLen, p.y);
          ctx.lineTo(p.x + armLen, p.y);
          ctx.moveTo(p.x, p.y - armLen);
          ctx.lineTo(p.x, p.y + armLen);
          ctx.stroke();
        }

        // Constellation line to next nearby particle
        if (p.trail && i < particles.current.length - 1) {
          const next = particles.current[i + 1];
          if (!next || next.life >= next.maxLife) continue;
          const ddx = next.x - p.x;
          const ddy = next.y - p.y;
          const d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d < 55) {
            const lineAlpha = alpha * (1 - d / 55) * 0.22;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(next.x, next.y);
            ctx.strokeStyle = `rgba(80, 200, 240, ${lineAlpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      particles.current = alive;
    };

    raf.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-cursor)" as unknown as number,
        pointerEvents: "none",
        opacity: 0.85,
      }}
    />
  );
}
