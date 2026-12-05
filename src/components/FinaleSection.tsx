"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { getPhoto } from "@/data/photos";
import { sectionSongs } from "@/data/songs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { fireworks, goldBurst, scrollToId } from "@/lib/effects";
import { playFireworks } from "@/lib/sfx";
import type { Photo } from "@/types";
import Particles from "./Particles";
import { GoldButton, SafeImage } from "./ui";

const BG = "jhanvi-anand-portrait";
const COLLAGE = ["fireworks", "blue-laugh", "the-lift", "pink-walk", "solar-couple", "horse-duo", "garba-night", "ring-flex", "cake-feeding"];

export default function FinaleSection() {
  const audio = useAudioPlayer();
  const [round, setRound] = useState(0);
  const cancel = useRef<() => void>(() => {});
  const bg = getPhoto(BG);
  const collage = COLLAGE.map((id) => getPhoto(id)).filter((p): p is Photo => !!p);

  useEffect(() => () => cancel.current(), []);

  const celebrate = () => {
    cancel.current();
    goldBurst({ x: 0.5, y: 0.5 });
    cancel.current = fireworks(6000);
    playFireworks(8);
    if (audio.enabled && audio.current?.id !== sectionSongs.finale) audio.playSong(sectionSongs.finale);
    setRound((r) => r + 1);
    window.setTimeout(() => scrollToId("finale-collage"), 1400);
  };

  return (
    <section id="finale" className="relative bg-ink">
      {/* Page 1 — the message */}
      <div className="snap-page flex h-[100svh] flex-col overflow-hidden">
        {bg && (
          <div className="absolute inset-0">
            <SafeImage src={bg.src} alt={bg.alt} fill sizes="100vw" className="object-cover opacity-40" style={{ objectPosition: bg.focus ?? "50% 50%" }} />
            <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/60 to-ink" />
          </div>
        )}
        <Particles count={70} />

        <div className="page-pad relative mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ amount: 0.5 }}
            transition={{ duration: 1 }}
            className="font-display text-[clamp(2.6rem,12vw,6.5rem)] uppercase leading-[0.88]"
          >
            365 days down.
            <br />
            <span className="text-gold-gradient">Forever to go.</span>
          </motion.h2>

          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ amount: 0.5 }} transition={{ delay: 0.5, duration: 1 }} className="mx-auto mt-6 max-w-xl">
            <p className="font-display text-2xl uppercase tracking-wide text-cream sm:text-3xl">Happy First Anniversary, Jiju &amp; Didi! ❤️</p>
            <p className="mt-4 font-serif text-base italic leading-relaxed text-cream/85 sm:text-xl">
              Keep laughing, travelling, eating, dancing and irritating each other. Here&apos;s to many more years of madness, memories and happiness.
            </p>
            <p className="mt-5 text-xs uppercase tracking-[0.3em] text-muted">With love,</p>
            <p className="mt-1 font-display text-2xl uppercase sm:text-3xl">
              <span className="text-gold-gradient">Your favourite brother</span> ❤️
            </p>
          </motion.div>

          <div className="mt-7">
            <GoldButton onClick={celebrate}>{round ? "Again! One more 🎉" : "One last celebration 🎉"}</GoldButton>
          </div>
        </div>
      </div>

      {/* Page 2 — appears after the celebration */}
      {round > 0 && (
        <div id="finale-collage" className="snap-page flex h-[100svh] flex-col overflow-hidden">
          <Particles count={60} />
          <div className="page-pad relative mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4">
            <div className="grid w-full max-w-[min(100%,52svh)] grid-cols-3 gap-2 sm:gap-3">
              {collage.map((p, i) => (
                <motion.div
                  key={`${p.id}-${round}`}
                  initial={{ opacity: 0, scale: 0.3, rotate: (i % 2 ? 1 : -1) * 30, y: 80 }}
                  animate={{ opacity: 1, scale: 1, rotate: [-3, 2, -2, 3][i % 4], y: 0 }}
                  transition={{ delay: 1.4 + 0.12 * i, type: "spring", stiffness: 120, damping: 12 }}
                  className="relative aspect-square overflow-hidden rounded-xl ring-2 ring-gold/60"
                >
                  <SafeImage src={p.src} alt={p.alt} fill sizes="(max-width: 640px) 32vw, 240px" className="object-cover" style={{ objectPosition: p.focus ?? "50% 40%" }} />
                </motion.div>
              ))}
            </div>
            <motion.p
              key={`msg-${round}`}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.4 + 0.12 * collage.length + 0.3, type: "spring" }}
              className="mt-8 text-center font-display text-[clamp(1.9rem,8.5vw,4.5rem)] uppercase leading-[0.95]"
            >
              The originals.
              <br />
              <span className="text-gold-gradient">The Anand &amp; Jhanvi era.</span>
            </motion.p>
            <button onClick={celebrate} className="mt-6 text-xs uppercase tracking-[0.3em] text-gold underline-offset-4 hover:underline">
              Replay the fireworks 🎆
            </button>
            <p className="mt-6 text-center text-[10px] uppercase tracking-[0.3em] text-muted">Year 1 of ∞</p>
          </div>
        </div>
      )}
    </section>
  );
}
