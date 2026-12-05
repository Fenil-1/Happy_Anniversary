"use client";

import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { getSong, sectionSongs } from "@/data/songs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { neonBurst, partyShake } from "@/lib/effects";
import { playDhol } from "@/lib/sfx";
import type { Song } from "@/types";
import Dhol from "./Dhol";
import Particles from "./Particles";

const NEON = ["#FF2D75", "#A855F7", "#22D3EE", "#FFD700"];
const BARS = 28;

export default function DanceBreak() {
  const audio = useAudioPlayer();
  const tracks = useMemo(() => sectionSongs.dance.map((id) => getSong(id)).filter((s): s is Song => !!s), []);
  const [pick, setPick] = useState(tracks[0]?.id);
  const active = tracks.some((t) => t.id === audio.current?.id) && audio.isPlaying;
  const canPlay = tracks.length > 0 && audio.enabled;

  const heights = useMemo(() => Array.from({ length: BARS }, (_, i) => Math.round(35 + 65 * Math.abs(Math.sin(i * 1.7)))), []);

  const start = () => {
    if (!pick) return;
    if (active) {
      audio.pause();
      return;
    }
    audio.playSong(pick, { restart: audio.current?.id !== pick });
    playDhol();
    neonBurst();
    partyShake();
  };

  return (
    <section id="dance" className="snap-page flex h-[100svh] flex-col overflow-hidden" style={{ background: "radial-gradient(ellipse at 50% 0%, #3b0a4f 0%, #120016 45%, #080808 100%)" }}>
      {/* disco beams */}
      <div className={`pointer-events-none absolute inset-0 ${active ? "" : "paused opacity-40"}`} aria-hidden>
        <span className="beam left-[5%] bg-gradient-to-b from-pink/70 to-transparent" style={{ animationDelay: "0s" }} />
        <span className="beam left-[40%] bg-gradient-to-b from-purple/70 to-transparent" style={{ animationDelay: "-1.3s", animationDuration: "3.2s" }} />
        <span className="beam left-[70%] bg-gradient-to-b from-cyan-400/60 to-transparent" style={{ animationDelay: "-2.4s", animationDuration: "4.6s" }} />
      </div>
      <Particles count={50} colors={NEON} />

      <div className="page-pad relative mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 text-center">
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="font-display text-sm uppercase tracking-[0.4em] text-pink">
          ⚠️ Interruption ⚠️
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, scale: 0.7, rotate: -4 }}
          whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 10 }}
          className="mt-3 font-display text-[clamp(2.4rem,11vw,6rem)] uppercase leading-[0.88]"
        >
          Enough emotions.
          <br />
          <span className="text-neon-gradient">Time to bhaangra.</span>
        </motion.h2>
        <p className="mt-3 font-serif text-lg italic text-cream/85 sm:text-xl">Release the inner Bhangra King. 👑</p>

        {/* equalizer */}
        <div className={`mx-auto mt-6 flex h-20 w-full max-w-xl items-end justify-center gap-[3px] sm:h-36 sm:gap-1 ${active ? "" : "paused"}`} aria-hidden>
          {heights.map((h, i) => (
            <span
              key={i}
              className="eq-bar block flex-1 rounded-t-sm"
              style={{
                height: `${h}%`,
                background: `linear-gradient(to top, ${NEON[i % 4]}, ${NEON[(i + 1) % 4]})`,
                boxShadow: `0 0 12px ${NEON[i % 4]}`,
                animationDuration: `${45 + (i % 5) * 12}0ms`,
                animationDelay: `-${(i % 7) * 13}0ms`,
                transform: active ? undefined : "scaleY(0.12)",
              }}
            />
          ))}
        </div>

        {/* big play */}
        <div className="relative mt-6 flex w-full flex-col items-center">
          <Dhol className={`absolute left-0 top-3 w-16 opacity-70 sm:left-16 sm:w-28 ${active ? "dhol-beat" : ""}`} />
          <Dhol className={`absolute right-0 top-3 w-16 -scale-x-100 opacity-70 sm:right-16 sm:w-28 ${active ? "dhol-beat" : ""}`} />
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.06 }}
            onClick={start}
            disabled={!canPlay}
            aria-label={active ? "Pause dance party" : "Start the dance party"}
            className="relative grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-pink via-purple to-pink text-white shadow-[0_0_60px_#ff2d75] disabled:opacity-40"
          >
            {active && <span className="absolute inset-0 animate-ping rounded-full bg-pink/40" />}
            {active ? <Pause className="h-10 w-10" fill="currentColor" /> : <Play className="ml-1.5 h-10 w-10" fill="currentColor" />}
          </motion.button>
          <button onClick={start} disabled={!canPlay} className="mt-4 font-display text-xl uppercase tracking-wider text-cream disabled:opacity-40 sm:text-2xl">
            {active ? "Okay okay, pause 🛑" : "Start the dance party 🕺"}
          </button>
        </div>

        {/* track picker */}
        {tracks.length > 0 ? (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {tracks.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setPick(t.id);
                  const danceOn = tracks.some((x) => x.id === audio.current?.id) && (audio.isPlaying || audio.isLoading);
                  if (danceOn) audio.playSong(t.id, { restart: true });
                }}
                className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${pick === t.id ? "bg-cream text-ink" : "border border-white/20 text-cream/80 hover:border-pink"}`}
              >
                {t.title}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-8 text-sm text-muted">No party tracks found. Add MP3s to /songs, run npm run sync-assets, and list their ids in sectionSongs.dance.</p>
        )}
        {!audio.enabled && <p className="mt-4 text-sm text-pink">Music is switched off — turn it on from the player below.</p>}
      </div>
    </section>
  );
}
