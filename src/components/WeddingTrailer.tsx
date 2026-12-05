"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FastForward, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getPhoto } from "@/data/photos";
import { sectionSongs } from "@/data/songs";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { goldBurst } from "@/lib/effects";
import type { Photo } from "@/types";
import { SafeImage } from "./ui";

type Kb = "kenburns-in" | "kenburns-left" | "kenburns-up";
interface Scene {
  kind: "text" | "photo" | "montage" | "black" | "title";
  dur: number;
  text?: string;
  sub?: string;
  photos?: string[];
  kb?: Kb;
  /** Where the caption sits on photo scenes */
  textPos?: "top" | "bottom";
}

/** Edit the trailer script here. Photo ids come from src/data/photos.ts. */
const SCRIPT: Scene[] = [
  { kind: "text", dur: 4200, text: "In a world where family functions never end…" },
  { kind: "photo", dur: 4000, text: "Two people met.", photos: ["solar-couple"], kb: "kenburns-in" },
  { kind: "photo", dur: 4000, text: "One legendary wedding.", photos: ["fireworks"], kb: "kenburns-in", textPos: "top" },
  { kind: "montage", dur: 4800, text: "Countless memories.", photos: ["blue-dance", "pink-walk-wide", "horse-duo", "cake-feeding", "garba-night", "wedding-collage"] },
  { kind: "montage", dur: 4800, text: "365 days of chaos.", photos: ["red-shorts", "the-squat", "horse-pose", "dj-night", "blue-laugh", "the-lift"] },
  { kind: "black", dur: 900 },
  { kind: "title", dur: 6500, text: "ANAND × JHANVI", sub: "The story continues…", photos: ["jhanvi-anand-portrait"], kb: "kenburns-in" },
];
const MONTAGE_STEP = 800;
const KBS: Kb[] = ["kenburns-in", "kenburns-left", "kenburns-up"];

type Status = "idle" | "playing" | "paused" | "ended";

export default function WeddingTrailer() {
  const audio = useAudioPlayer();
  const [status, setStatus] = useState<Status>("idle");
  const [t, setT] = useState(0);
  const last = useRef(0);
  const startedMusic = useRef(false);

  const starts = useMemo(() => SCRIPT.reduce<number[]>((acc, s, i) => [...acc, i ? acc[i - 1] + SCRIPT[i - 1].dur : 0], []), []);
  const total = starts[starts.length - 1] + SCRIPT[SCRIPT.length - 1].dur;
  const sceneIdx = Math.max(0, starts.findLastIndex((s) => s <= t));
  const scene = SCRIPT[sceneIdx];
  const local = t - starts[sceneIdx];

  // Clock
  useEffect(() => {
    if (status !== "playing") return;
    last.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = now - last.current;
      last.current = now;
      setT((prev) => Math.min(total, prev + dt));
    }, 100);
    return () => window.clearInterval(id);
  }, [status, total]);

  useEffect(() => {
    if (status === "playing" && t >= total) {
      setStatus("ended");
      goldBurst({ x: 0.5, y: 0.5 });
    }
  }, [t, total, status]);

  const play = useCallback(() => {
    if (status === "idle" || status === "ended") {
      setT(0);
      if (audio.enabled) {
        audio.playSong(sectionSongs.trailer, { restart: true });
        startedMusic.current = true;
      }
    } else if (status === "paused" && startedMusic.current && audio.enabled) {
      audio.play();
    }
    setStatus("playing");
  }, [status, audio]);

  const pause = useCallback(() => {
    setStatus("paused");
    if (startedMusic.current) audio.pause();
  }, [audio]);

  const replay = () => {
    setT(0);
    if (audio.enabled) {
      audio.playSong(sectionSongs.trailer, { restart: true });
      startedMusic.current = true;
    }
    setStatus("playing");
  };

  const skip = () => {
    const nextStart = starts[sceneIdx + 1];
    if (nextStart === undefined) {
      setT(total);
      setStatus("ended");
    } else setT(nextStart);
    if (status === "idle") setStatus("playing");
  };

  const skipToEnd = () => {
    setT(starts[starts.length - 1]);
    if (status !== "playing") setStatus("playing");
  };

  const photos = (scene.photos ?? []).map((id) => getPhoto(id)).filter((p): p is Photo => !!p);
  const montageI = scene.kind === "montage" ? Math.floor(local / MONTAGE_STEP) % Math.max(1, photos.length) : 0;
  const shown = photos[montageI];
  const paused = status === "paused" ? "paused" : "";
  const showScreen = status !== "idle";

  return (
    <section id="trailer" className="snap-page flex h-[100svh] flex-col overflow-hidden bg-black">
      <div className="page-pad mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center px-3 sm:px-5">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">Coming soon to a family group near you</p>
        <h2 className="mt-2 shrink-0 text-center font-display text-[clamp(1.6rem,7vw,3rem)] uppercase leading-[0.95]">
          One couple. One shaadi. <span className="text-gold-gradient">One epic year.</span>
        </h2>
        <div className="relative mt-4 aspect-[3/4] min-h-0 max-w-full flex-1 overflow-hidden rounded-2xl bg-black ring-1 ring-gold/30 sm:aspect-video">
          {/* letterbox bars */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[7%] bg-black" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[7%] bg-black" />

          {!showScreen ? (
            <button onClick={play} className="group absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 text-center" aria-label="Play the trailer">
              {getPhoto("fireworks") && (
                <SafeImage src={getPhoto("fireworks")!.src} alt="" fill sizes="(max-width: 640px) 95vw, 1000px" className="object-cover opacity-35 blur-[2px] transition duration-700 group-hover:opacity-50" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/70" />
              <span className="relative rounded border border-gold/50 px-2 py-0.5 text-[10px] uppercase tracking-[0.3em] text-gold">Rated F · For Family</span>
              <span className="relative grid h-24 w-24 place-items-center rounded-full border-2 border-gold-bright bg-black/50 text-gold-bright shadow-[0_0_50px_rgba(255,215,0,0.4)] transition group-hover:scale-110">
                <Play className="ml-1 h-10 w-10" fill="currentColor" />
              </span>
              <span className="relative font-display text-2xl uppercase tracking-widest text-cream">Watch the trailer</span>
              <span className="relative text-xs text-muted">~30 sec · sound on for Goat</span>
            </button>
          ) : (
            <div className={`absolute inset-0 ${paused}`}>
              <AnimatePresence mode="sync">
                {(scene.kind === "photo" || scene.kind === "montage" || scene.kind === "title") && shown && (
                  <motion.div
                    key={`${sceneIdx}-${shown.id}`}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: scene.kind === "montage" ? 0.25 : 0.9 }}
                  >
                    <div className={`absolute inset-0 ${scene.kb ?? KBS[montageI % KBS.length]}`}>
                      <SafeImage src={shown.src} alt={shown.alt} fill sizes="(max-width: 640px) 95vw, 1000px" className="object-cover" style={{ objectPosition: shown.focus ?? "50% 40%" }} />
                    </div>
                    <div className={`absolute inset-0 ${scene.kind === "title" ? "bg-black/65" : "bg-gradient-to-t from-black/90 via-black/20 to-black/40"}`} />
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {scene.text && (
                  <motion.div
                    key={`txt-${sceneIdx}`}
                    className={`absolute inset-0 z-10 flex flex-col items-center px-6 text-center ${scene.kind === "text" || scene.kind === "title" ? "justify-center" : scene.textPos === "top" ? "justify-start pt-[16%]" : "justify-end pb-[16%]"}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.3 } }}
                  >
                    {scene.kind === "text" && (
                      <motion.p initial={{ opacity: 0, letterSpacing: "0.3em" }} animate={{ opacity: 1, letterSpacing: "0.02em" }} transition={{ duration: 2.4 }} className="max-w-2xl font-serif text-[clamp(1.6rem,6vw,3rem)] italic text-cream">
                        {scene.text}
                      </motion.p>
                    )}
                    {(scene.kind === "photo" || scene.kind === "montage") && (
                      <motion.p initial={{ opacity: 0, y: 20, scale: 1.1 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8 }} className="font-display text-[clamp(2.2rem,10vw,5rem)] uppercase leading-none text-gold-gradient drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
                        {scene.text}
                      </motion.p>
                    )}
                    {scene.kind === "title" && (
                      <>
                        <motion.h3 initial={{ opacity: 0, scale: 1.6, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }} className="font-display text-[clamp(3rem,14vw,8rem)] uppercase leading-[0.9] text-gold-gradient">
                          {scene.text}
                        </motion.h3>
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1 }} className="mt-4 font-serif text-xl italic tracking-wide text-cream sm:text-3xl">
                          {scene.sub}
                        </motion.p>
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 2.6 }} className="mt-6 text-[10px] uppercase tracking-[0.4em] text-muted">
                          Season 2 · Streaming in real life
                        </motion.p>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {status === "ended" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black/60">
                  <button onClick={replay} className="inline-flex items-center gap-2 rounded-full bg-gold-bright px-6 py-3 font-display uppercase tracking-wider text-ink">
                    <RotateCcw className="h-5 w-5" /> Watch again
                  </button>
                </motion.div>
              )}
            </div>
          )}

          {/* progress */}
          {showScreen && (
            <div className="absolute inset-x-0 bottom-0 z-30 h-1 bg-white/10">
              <div className="h-full bg-gold-bright transition-[width] duration-100" style={{ width: `${(t / total) * 100}%` }} />
            </div>
          )}
        </div>

        {/* controls */}
        <div className="mt-3 flex shrink-0 flex-wrap items-center justify-center gap-2">
          {status === "playing" ? (
            <CtrlBtn onClick={pause} label="Pause">
              <Pause className="h-4 w-4" /> Pause
            </CtrlBtn>
          ) : (
            <CtrlBtn onClick={play} label="Play" primary>
              <Play className="h-4 w-4" /> {status === "paused" ? "Resume" : "Play"}
            </CtrlBtn>
          )}
          <CtrlBtn onClick={replay} label="Replay">
            <RotateCcw className="h-4 w-4" /> Replay
          </CtrlBtn>
          <CtrlBtn onClick={skip} label="Skip scene" disabled={status === "ended"}>
            <SkipForward className="h-4 w-4" /> Skip
          </CtrlBtn>
          <CtrlBtn onClick={skipToEnd} label="Skip to the end" disabled={status === "ended"}>
            <FastForward className="h-4 w-4" /> End
          </CtrlBtn>
        </div>
      </div>
    </section>
  );
}

function CtrlBtn({ children, onClick, label, primary, disabled }: { children: React.ReactNode; onClick: () => void; label: string; primary?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition disabled:opacity-30 ${
        primary ? "bg-gold-bright text-ink" : "border border-white/15 text-cream/90 hover:border-gold/50 hover:text-gold"
      }`}
    >
      {children}
    </button>
  );
}
