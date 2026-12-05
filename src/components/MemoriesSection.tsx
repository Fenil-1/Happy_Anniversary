"use client";

import { motion } from "framer-motion";
import { ChevronDown, Music2, Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { categories, photosByCategory } from "@/data/photos";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { songForCategory } from "@/lib/music-utils";
import type { CategoryInfo, PhotoCategory } from "@/types";
import { PhotoPage } from "./PhotoTimeline";
import { SafeImage } from "./ui";

/**
 * Every element with [data-episode] is a page. When a page of a new episode
 * fills the screen, that episode's song starts automatically.
 * data-episode="" marks pages outside any episode (resets the tracker).
 */
function useEpisodeAutoplay() {
  const audio = useAudioPlayer();
  const latest = useRef(audio);
  latest.current = audio;
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.getAttribute("data-episode"));
        });
      },
      { threshold: 0.6 },
    );
    document.querySelectorAll("[data-episode]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    const { enabled, playSong } = latest.current;
    const song = songForCategory(active as PhotoCategory);
    if (enabled && song) playSong(song.id);
  }, [active]);
}

function SoundtrackChip({ cat }: { cat: CategoryInfo }) {
  const audio = useAudioPlayer();
  const song = songForCategory(cat.id);
  if (!song) return null;
  const playing = audio.current?.id === song.id && audio.isPlaying;
  return (
    <button
      onClick={() => (playing ? audio.pause() : audio.playSong(song.id))}
      disabled={!audio.enabled}
      className={`mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-widest transition-colors disabled:opacity-40 ${
        playing ? "border-gold-bright bg-gold-bright text-ink" : "border-gold/50 text-gold"
      }`}
    >
      {playing ? <Pause className="h-3.5 w-3.5" /> : <Music2 className="h-3.5 w-3.5" />}
      {playing ? "Now playing" : "Play"}: {song.title}
    </button>
  );
}

function EpisodeCover({ cat, n, count, leadSrc }: { cat: CategoryInfo; n: number; count: number; leadSrc?: string }) {
  return (
    <div data-episode={cat.id} className="snap-page flex h-[100svh] items-center justify-center overflow-hidden bg-ink">
      {leadSrc && (
        <div className="absolute inset-0 opacity-30" aria-hidden>
          <SafeImage src={leadSrc} alt="" fill sizes="100vw" quality={60} className="object-cover blur-sm" />
        </div>
      )}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,8,8,0.55),#080808_80%)]" aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.6 }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        className="page-pad relative px-6 text-center"
      >
        <p className="font-display text-base uppercase tracking-[0.4em] text-pink">Episode 0{n}</p>
        <h3 className="mt-3 font-display text-[clamp(3rem,15vw,7rem)] uppercase leading-[0.9]">
          <span className="text-gold-gradient">{cat.title.replace(/^The /, "")}</span>
        </h3>
        <p className="mt-3 text-5xl">{cat.emoji}</p>
        <p className="mx-auto mt-4 max-w-md font-serif text-lg italic text-cream/80 sm:text-xl">{cat.subtitle}</p>
        <SoundtrackChip cat={cat} />
        <p className="mt-8 flex flex-col items-center text-[10px] uppercase tracking-[0.3em] text-muted">
          {count} photo{count === 1 ? "" : "s"} · scroll down
          <ChevronDown className="mt-1 h-4 w-4 animate-bounce" />
        </p>
      </motion.div>
    </div>
  );
}

export default function MemoriesSection() {
  useEpisodeAutoplay();
  const episodes = categories.map((c) => ({ cat: c, photos: photosByCategory(c.id) })).filter((e) => e.photos.length);

  return (
    <section id="memories" className="relative bg-ink">
      {/* Intro page */}
      <div data-episode="" className="snap-page flex h-[100svh] items-center justify-center overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.18),transparent_70%)]" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ amount: 0.6 }}
          transition={{ duration: 0.7 }}
          className="page-pad relative mx-auto max-w-3xl px-6 text-center"
        >
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.35em] text-gold">The One Year Recap</p>
          <h2 className="font-display text-[clamp(2.8rem,12vw,6rem)] uppercase leading-[0.92]">
            365 days. <span className="text-gold-gradient">Countless memories.</span> Zero chill.
          </h2>
          <p className="mt-5 font-serif text-lg italic text-muted sm:text-xl">{episodes.length} episodes. Each one plays its own soundtrack.</p>
          <ol className="mx-auto mt-8 max-w-xs space-y-2 text-left">
            {episodes.map(({ cat }, i) => (
              <li key={cat.id} className="flex items-baseline gap-3 border-b border-white/10 pb-2">
                <span className="font-display text-sm text-pink">0{i + 1}</span>
                <span className="font-display text-lg uppercase tracking-wide text-cream/90">{cat.title.replace(/^The /, "")}</span>
                <span className="ml-auto">{cat.emoji}</span>
              </li>
            ))}
          </ol>
          <p className="mt-8 flex flex-col items-center text-[10px] uppercase tracking-[0.3em] text-muted">
            scroll down
            <ChevronDown className="mt-1 h-4 w-4 animate-bounce" />
          </p>
        </motion.div>
      </div>

      {episodes.map(({ cat, photos }, i) => (
        <div key={cat.id} id={`chapter-${cat.id}`}>
          <EpisodeCover cat={cat} n={i + 1} count={photos.length} leadSrc={photos[0]?.src} />
          {photos.map((p, j) => (
            <PhotoPage key={p.id} photo={p} episode={cat.id} label={`EP 0${i + 1} · ${cat.title.replace(/^The /, "")}`} index={j} total={photos.length} />
          ))}
        </div>
      ))}
    </section>
  );
}
