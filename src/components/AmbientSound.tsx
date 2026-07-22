"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Web Audio Synthesis Engine ─────────────────────────────────────────────
// All sounds are generated procedurally — no audio files needed.
// 4 layered sound design:
//   1. Sub-bass void drone   — 38 Hz sine, the physical "weight of space"
//   2. Deep carrier drone    — 55 Hz sine, slow LFO-modulated vibrato
//   3. Cosmic wind           — filtered white noise, sweeping bandpass
//   4. Stellar shimmer       — very high sine tones, barely perceptible

function createNoise(ctx: AudioContext, durationSecs: number): AudioBuffer {
  const samples = ctx.sampleRate * durationSecs;
  const buffer = ctx.createBuffer(1, samples, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < samples; i++) {
    data[i] = (Math.random() * 2 - 1);
  }
  return buffer;
}

interface SoundEngine {
  masterGain: GainNode;
  ctx: AudioContext;
  nodes: AudioNode[];
  sources: (OscillatorNode | AudioBufferSourceNode)[];
}

function buildEngine(): SoundEngine {
  const ctx = new AudioContext();

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  masterGain.connect(ctx.destination);

  const nodes: AudioNode[] = [masterGain];
  const sources: (OscillatorNode | AudioBufferSourceNode)[] = [];

  // ── Layer 1: Sub-bass void drone (38 Hz) ──────────────────────────────────
  const subOsc = ctx.createOscillator();
  subOsc.type = "sine";
  subOsc.frequency.setValueAtTime(38, ctx.currentTime);

  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.07, ctx.currentTime);

  const subFilter = ctx.createBiquadFilter();
  subFilter.type = "lowpass";
  subFilter.frequency.setValueAtTime(90, ctx.currentTime);
  subFilter.Q.setValueAtTime(0.7, ctx.currentTime);

  subOsc.connect(subFilter);
  subFilter.connect(subGain);
  subGain.connect(masterGain);
  subOsc.start();
  sources.push(subOsc);
  nodes.push(subGain, subFilter);

  // ── Layer 2: Deep carrier drone (55 Hz) with slow vibrato ─────────────────
  const droneOsc = ctx.createOscillator();
  droneOsc.type = "sine";
  droneOsc.frequency.setValueAtTime(55.0, ctx.currentTime);

  // Slow LFO → modulates frequency slightly (±0.6 Hz over 18s)
  const vibratoLfo = ctx.createOscillator();
  vibratoLfo.type = "sine";
  vibratoLfo.frequency.setValueAtTime(1 / 18, ctx.currentTime);
  const vibratoDepth = ctx.createGain();
  vibratoDepth.gain.setValueAtTime(0.6, ctx.currentTime);
  vibratoLfo.connect(vibratoDepth);
  vibratoDepth.connect(droneOsc.frequency);
  vibratoLfo.start();

  const droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0.055, ctx.currentTime);

  const droneFilter = ctx.createBiquadFilter();
  droneFilter.type = "lowpass";
  droneFilter.frequency.setValueAtTime(140, ctx.currentTime);

  droneOsc.connect(droneFilter);
  droneFilter.connect(droneGain);
  droneGain.connect(masterGain);
  droneOsc.start();
  sources.push(droneOsc, vibratoLfo);
  nodes.push(droneGain, droneFilter, vibratoDepth);

  // ── Layer 3: Cosmic wind (filtered white noise) ───────────────────────────
  const noiseBuffer = createNoise(ctx, 4);
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  // Bandpass sweeps slowly between 300–900 Hz
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = "bandpass";
  windFilter.frequency.setValueAtTime(600, ctx.currentTime);
  windFilter.Q.setValueAtTime(0.5, ctx.currentTime);

  // Slow LFO for the sweep (period ≈ 22s)
  const windLfo = ctx.createOscillator();
  windLfo.type = "sine";
  windLfo.frequency.setValueAtTime(1 / 22, ctx.currentTime);
  const windLfoDepth = ctx.createGain();
  windLfoDepth.gain.setValueAtTime(300, ctx.currentTime); // ±300 Hz sweep
  windLfo.connect(windLfoDepth);
  windLfoDepth.connect(windFilter.frequency);
  windLfo.start();

  // Second bandpass layer for richness
  const windFilter2 = ctx.createBiquadFilter();
  windFilter2.type = "bandpass";
  windFilter2.frequency.setValueAtTime(200, ctx.currentTime);
  windFilter2.Q.setValueAtTime(1.2, ctx.currentTime);

  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.032, ctx.currentTime);

  noiseSource.connect(windFilter);
  windFilter.connect(windGain);
  noiseSource.connect(windFilter2);
  windFilter2.connect(windGain);
  windGain.connect(masterGain);
  noiseSource.start();
  sources.push(noiseSource, windLfo);
  nodes.push(windFilter, windFilter2, windGain, windLfoDepth);

  // ── Layer 4: Stellar shimmer (2200 Hz barely perceptible overtone) ─────────
  const shimmerOsc = ctx.createOscillator();
  shimmerOsc.type = "sine";
  shimmerOsc.frequency.setValueAtTime(2200, ctx.currentTime);

  // Slow tremolo (period ≈ 14s) — the "pulse of stars"
  const shimmerTremolo = ctx.createOscillator();
  shimmerTremolo.type = "sine";
  shimmerTremolo.frequency.setValueAtTime(1 / 14, ctx.currentTime);
  const shimmerTremoloDepth = ctx.createGain();
  shimmerTremoloDepth.gain.setValueAtTime(0.006, ctx.currentTime);
  shimmerTremolo.connect(shimmerTremoloDepth);
  shimmerTremoloDepth.connect(shimmerOsc.frequency);
  shimmerTremolo.start();

  const shimmerGain = ctx.createGain();
  shimmerGain.gain.setValueAtTime(0.009, ctx.currentTime);

  shimmerOsc.connect(shimmerGain);
  shimmerGain.connect(masterGain);
  shimmerOsc.start();
  sources.push(shimmerOsc, shimmerTremolo);
  nodes.push(shimmerGain, shimmerTremoloDepth);

  return { masterGain, ctx, nodes, sources };
}

// ─── AmbientSound Component ─────────────────────────────────────────────────
export function AmbientSound() {
  const [playing, setPlaying] = useState(false);
  const [initiated, setInitiated] = useState(false);
  const engineRef = useRef<SoundEngine | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const eng = engineRef.current;
      if (!eng) return;
      eng.sources.forEach((s) => { try { s.stop(); } catch {} });
      eng.ctx.close();
    };
  }, []);

  const toggle = useCallback(() => {
    if (!initiated) {
      // First interaction — build the engine and start playing
      const eng = buildEngine();
      engineRef.current = eng;
      setInitiated(true);
      setPlaying(true);
      // Fade in over 2.5s
      eng.masterGain.gain.linearRampToValueAtTime(1, eng.ctx.currentTime + 2.5);
      return;
    }

    const eng = engineRef.current;
    if (!eng) return;

    if (playing) {
      // Fade out then suspend
      eng.masterGain.gain.linearRampToValueAtTime(0, eng.ctx.currentTime + 1.8);
      setTimeout(() => eng.ctx.suspend(), 1850);
      setPlaying(false);
    } else {
      // Resume and fade in
      eng.ctx.resume().then(() => {
        eng.masterGain.gain.linearRampToValueAtTime(1, eng.ctx.currentTime + 1.8);
      });
      setPlaying(true);
    }
  }, [initiated, playing]);

  return (
    <motion.button
      onClick={toggle}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.8, delay: 3.2, ease: [0.19, 1, 0.22, 1] }}
      whileHover="hovered"
      whileTap={{ scale: 0.94 }}
      aria-label={playing ? "Mute ambient sound" : "Play ambient sound"}
      data-cursor-hover
      style={{
        position: "fixed",
        bottom: "2rem",
        right: "2rem",
        zIndex: "var(--z-nav)" as unknown as number,
        display: "flex",
        alignItems: "center",
        gap: "0.6rem",
        padding: "0.5rem 1rem 0.5rem 0.75rem",
        borderRadius: "9999px",
        background: "rgba(5, 5, 12, 0.55)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: "1px solid rgba(255, 255, 255, 0.07)",
        boxShadow:
          "0 0 0 0.5px rgba(255,255,255,0.03) inset, 0 8px 32px rgba(0,0,0,0.35)",
        cursor: "none",
      }}
    >
      {/* Waveform / muted icon */}
      <div
        style={{
          width: 20,
          height: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          flexShrink: 0,
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {playing ? (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              style={{ display: "flex", alignItems: "center", gap: 2 }}
            >
              {[10, 14, 8, 12, 6].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ scaleY: [1, 0.4, 1.2, 0.6, 1] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.18,
                    ease: "easeInOut",
                  }}
                  style={{
                    display: "block",
                    width: 2,
                    height: h,
                    borderRadius: 2,
                    background: "rgba(80, 200, 240, 0.8)",
                    transformOrigin: "center",
                  }}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="muted"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <svg
                width="16"
                height="12"
                viewBox="0 0 16 12"
                fill="none"
                aria-hidden="true"
              >
                <rect x="0" y="3" width="2" height="6" rx="1" fill="rgba(255,255,255,0.3)" />
                <rect x="3.5" y="1" width="2" height="10" rx="1" fill="rgba(255,255,255,0.3)" />
                <rect x="7" y="4" width="2" height="4" rx="1" fill="rgba(255,255,255,0.3)" />
                <line x1="12" y1="1" x2="16" y2="11" stroke="rgba(255,255,255,0.2)" strokeWidth="1.2" strokeLinecap="round"/>
                <rect x="10.5" y="3" width="2" height="6" rx="1" fill="rgba(255,255,255,0.15)" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Label */}
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 300,
          fontSize: "0.5rem",
          letterSpacing: "0.35em",
          color: playing ? "rgba(80,200,240,0.7)" : "rgba(255,255,255,0.28)",
          textTransform: "uppercase",
          transition: "color 0.4s ease",
          whiteSpace: "nowrap",
        }}
      >
        {initiated ? (playing ? "AMBIENT" : "MUTED") : "SOUND"}
      </span>
    </motion.button>
  );
}
