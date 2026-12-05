"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { getPhoto } from "@/data/photos";
import { tickerLines } from "@/data/captions";
import { sectionSongs } from "@/data/songs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { cameraFlash, goldBurst, scrollToId } from "@/lib/effects";
import { playDhol } from "@/lib/sfx";
import Dhol from "./Dhol";
import Particles from "./Particles";
import { GoldButton, SafeImage } from "./ui";

const INTRO = "ONE YEAR AGO, TWO PEOPLE MADE A VERY IMPORTANT DECISION.".split(" ");
const bg = getPhoto("fireworks") ?? getPhoto("blue-entry");

export default function HeroSection() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<0 | 1>(0);
  const audio = useAudioPlayer();

  useEffect(() => {
    if (reduce) {
      setPhase(1);
      return;
    }
    const t = window.setTimeout(() => {
      setPhase(1);
      cameraFlash();
    }, 3800);
    return () => window.clearTimeout(t);
  }, [reduce]);

  const start = () => {
    goldBurst({ x: 0.5, y: 0.7 });
    playDhol();
    if (audio.enabled && !audio.isPlaying) audio.playSong(audio.current?.id ?? sectionSongs.hero);
    window.setTimeout(() => scrollToId("memories"), 900);
  };

  return (
    <section id="home" className="snap-page relative flex h-[100svh] flex-col overflow-hidden bg-ink" onClick={() => phase === 0 && setPhase(1)}>
      {/* Background photo */}
      {bg && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.25 }}
          animate={phase === 1 ? { opacity: 1, scale: 1.05 } : { opacity: 0, scale: 1.25 }}
          transition={{ duration: 2.4, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <SafeImage src={bg.src} alt={bg.alt} fill priority sizes="100vw" quality={75} className="object-cover" style={{ objectPosition: "50% 75%" }} />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/40 to-ink" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#080808_85%)]" />
        </motion.div>
      )}

      <Particles count={70} />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <span className="streak left-0 top-[22%]" style={{ animationDelay: "0.5s" }} />
        <span className="streak left-0 top-[58%]" style={{ animationDelay: "2.2s" }} />
        <span className="streak left-0 top-[80%]" style={{ animationDelay: "3.6s" }} />
      </div>

      {/* Dhols */}
      <Dhol className="dhol-beat absolute -left-6 bottom-28 w-24 opacity-30 sm:left-6 sm:w-32" />
      <Dhol className="dhol-beat absolute -right-6 top-24 w-20 -scale-x-100 opacity-25 sm:right-10 sm:w-28" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-36 pt-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="breaking mb-6 inline-flex items-center gap-2 bg-[#e00] px-3 py-1.5 font-display text-sm uppercase tracking-[0.25em] text-white"
        >
          🚨 Breaking News
        </motion.div>

        <AnimatePresence mode="wait">
          {phase === 0 ? (
            <motion.h1
              key="intro"
              exit={{ opacity: 0, scale: 1.3, filter: "blur(12px)" }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl font-display text-[clamp(2rem,9vw,4.5rem)] uppercase leading-[1.02]"
            >
              {INTRO.map((w, i) => (
                <motion.span
                  key={i}
                  className={`mr-[0.25em] inline-block ${w.startsWith("IMPORTANT") ? "text-gold-gradient" : ""}`}
                  initial={{ opacity: 0, y: 40, rotateX: -80 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: 0.4 + i * 0.18, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {w}
                </motion.span>
              ))}
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ delay: 2.8 }} className="mt-6 font-sans text-xs normal-case tracking-widest text-muted">
                tap to skip
              </motion.p>
            </motion.h1>
          ) : (
            <motion.div key="title" className="flex flex-col items-center">
              <motion.h1
                initial={{ opacity: 0, scale: 0.6, letterSpacing: "0.5em" }}
                animate={{ opacity: 1, scale: 1, letterSpacing: "0em" }}
                transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
                className="font-display text-[clamp(3.6rem,19vw,11rem)] uppercase leading-[0.85]"
              >
                <span className="text-gold-gradient block">Anand</span>
                <span className="block text-[0.45em] text-pink drop-shadow-[0_0_20px_#ff2d75]">×</span>
                <span className="text-gold-gradient block">Jhanvi</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="mt-5 font-display text-[clamp(1.4rem,6vw,2.6rem)] uppercase tracking-[0.12em] text-cream"
              >
                The Shaadi Afterparty
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.1, duration: 0.6 }}
                className="mt-2 font-serif text-lg italic text-cream/80 sm:text-2xl"
              >
                365 days of surviving each other.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, type: "spring" }} className="mt-9">
                <GoldButton onClick={start}>Let&apos;s get this party started 🥁</GoldButton>
              </motion.div>
              <motion.button
                onClick={() => scrollToId("memories")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7, y: [0, 8, 0] }}
                transition={{ delay: 2.2, y: { repeat: Infinity, duration: 1.6 } }}
                className="mt-8 flex flex-col items-center text-[10px] uppercase tracking-[0.3em] text-muted"
                aria-label="Scroll to memories"
              >
                scroll
                <ChevronDown className="h-4 w-4" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* News ticker */}
      <div className="absolute inset-x-0 bottom-[calc(var(--safe-bottom)+84px)] z-10 flex items-stretch overflow-hidden border-y border-gold/30 bg-black/70 backdrop-blur">
        <span className="z-10 shrink-0 bg-gold-bright px-3 py-2 font-display text-sm uppercase tracking-widest text-ink">Live</span>
        <div className="relative flex-1 overflow-hidden py-2">
          <div className="marquee">
            {[0, 1].map((k) => (
              <span key={k} className="flex shrink-0">
                {tickerLines.map((l) => (
                  <span key={l + k} className="mx-5 whitespace-nowrap font-display text-sm uppercase tracking-widest text-cream/90">
                    {l} <span className="ml-5 text-gold">✦</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
