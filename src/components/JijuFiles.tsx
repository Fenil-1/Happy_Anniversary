"use client";

import { motion } from "framer-motion";
import { Music2, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getPhoto } from "@/data/photos";
import { getSong } from "@/data/songs";
import { funnyVideos } from "@/data/videos";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { cameraFlash } from "@/lib/effects";
import { playShutter } from "@/lib/sfx";
import type { FunnyVideo, Photo } from "@/types";
import { useLightbox } from "./Lightbox";
import { SafeImage } from "./ui";

interface Exhibit {
  photoId: string;
  code: string;
  title: string;
  charge: string;
  verdict: string;
  /** Songs the visitor can choose to play — nothing autoplays here. */
  songIds?: string[];
}

/** Edit these to change the roasts. */
const exhibits: Exhibit[] = [
  {
    photoId: "the-squat",
    code: "Exhibit A",
    title: "The Signature Position",
    charge: "Found at a family birthday in his favourite sitting position — the one that makes everyone wonder if he's waiting for the cake or for the bathroom.",
    verdict: "Guilty of maximum comfort. Knees of steel.",
  },
  {
    photoId: "the-lift",
    code: "Exhibit B",
    title: "The Heavy Lifting",
    charge: "Lifted Didi for the photoshoot and smiled like it was nothing. We know it's tough for you, Jiju — the smile is doing 90% of the work.",
    verdict: "Respect. Also, physio appointment booked.",
    songIds: ["lover"],
  },
  {
    photoId: "red-shorts",
    code: "Exhibit C",
    title: "Red Alert 🚨",
    charge: "Seen on a beach in red shorts brighter than the lifeguard flags. The beach umbrellas felt underdressed.",
    verdict: "Fashion crime — but make it iconic.",
  },
  {
    photoId: "blue-entry",
    code: "Exhibit D",
    title: "The Blue Squad",
    charge: "Two suspects in matching blue, sunglasses on, dancing like the DJ owed them money. Bass heard three streets away.",
    verdict: "Too cool. Excuses not accepted.",
    songIds: ["excuses", "goat"],
  },
];

function SongChips({ ids }: { ids: string[] }) {
  const audio = useAudioPlayer();
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {ids.map((id) => {
        const s = getSong(id);
        if (!s) return null;
        const on = audio.current?.id === id && audio.isPlaying;
        return (
          <button
            key={id}
            disabled={!audio.enabled}
            onClick={() => (on ? audio.pause() : audio.playSong(id))}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition disabled:opacity-40 ${
              on ? "bg-pink text-white shadow-[0_0_20px_#ff2d75]" : "border border-pink/60 text-pink hover:bg-pink/10"
            }`}
          >
            {on ? <Pause className="h-3.5 w-3.5" /> : <Music2 className="h-3.5 w-3.5" />}
            {on ? "Playing" : "Play"} {s.title}
          </button>
        );
      })}
    </div>
  );
}

function ExhibitPage({ ex, photo, i, ids }: { ex: Exhibit; photo: Photo; i: number; ids: string[] }) {
  const { open } = useLightbox();
  return (
    <div className="snap-page flex h-[100svh] flex-col overflow-hidden">
      <div className="page-pad flex min-h-0 flex-1 flex-col px-4">
        <motion.article
          initial={{ opacity: 0, y: 40, rotate: i % 2 ? 1.5 : -1.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-2 md:flex-row"
        >
          <button
            type="button"
            onClick={() => {
              playShutter();
              cameraFlash();
              open(ids, i);
            }}
            className="group relative min-h-0 w-full flex-1 overflow-hidden md:w-1/2 md:flex-none"
            aria-label={`Open ${ex.title}`}
          >
            <SafeImage src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 95vw, 50vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" style={{ objectPosition: photo.focus ?? "50% 50%" }} />
            <span className="absolute left-3 top-3 -rotate-6 border-2 border-[#e33] px-2 py-0.5 font-display text-base uppercase tracking-widest text-[#e33]">Classified</span>
          </button>
          <div className="shrink-0 p-5 sm:p-8 md:flex md:w-1/2 md:flex-col md:justify-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">
              {ex.code} · Case #{2025 + i}
            </p>
            <h3 className="mt-1 font-display text-[clamp(1.8rem,7vw,3rem)] uppercase leading-none">{ex.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-cream/85 sm:text-base">
              <span className="font-semibold text-pink">Charge: </span>
              {ex.charge}
            </p>
            <p className="mt-3 border-l-2 border-gold pl-3 font-serif text-base italic text-gold-bright sm:text-lg">Verdict: {ex.verdict}</p>
            {ex.songIds && <SongChips ids={ex.songIds} />}
          </div>
        </motion.article>
      </div>
    </div>
  );
}

function VideoPage({ v }: { v: FunnyVideo }) {
  const ref = useRef<HTMLVideoElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const resume = useRef<(() => void) | null>(null);
  const retried = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [hint, setHint] = useState<string>();
  const [failed, setFailed] = useState(false);
  const { duckForVideo } = useAudioPlayer();

  // Pause only when the page has fully left the screen (not on tiny snap nudges).
  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) ref.current?.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPlay = () => {
    setPlaying(true);
    setStarted(true);
    setHint(undefined);
    if (v.hasOwnAudio && !resume.current) resume.current = duckForVideo();
  };
  const onStop = () => {
    setPlaying(false);
    resume.current?.();
    resume.current = null;
  };

  const start = () => {
    const el = ref.current;
    if (!el) return;
    setFailed(false);
    setHint(undefined);
    const p = el.play();
    if (!p) return;
    p.catch((e: DOMException) => {
      // A refused/interrupted play() is not a broken file — let the user tap again.
      if (e?.name === "NotAllowedError") setHint("Tap once more to play 🔊");
      else if (e?.name !== "AbortError") setHint("Tap to try again");
    });
  };

  // Real media errors only. Retry the network load once before giving up.
  const onError = () => {
    const el = ref.current;
    if (el && !retried.current) {
      retried.current = true;
      el.load();
      return;
    }
    setFailed(true);
  };

  return (
    <div ref={pageRef} className="snap-page flex h-[100svh] flex-col overflow-hidden">
      <motion.figure
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.5, once: true }}
        transition={{ duration: 0.6 }}
        className="page-pad flex min-h-0 flex-1 flex-col items-center px-4"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-pink">Exhibit E · Video Evidence</p>
        <div className="relative mt-3 aspect-[9/16] min-h-0 max-w-full flex-1 overflow-hidden rounded-[1.75rem] border-4 border-ink-3 bg-black ring-1 ring-gold/30">
          <video
            ref={ref}
            poster={v.poster}
            playsInline
            controls={started}
            preload="metadata"
            className="h-full w-full object-cover"
            onPlay={onPlay}
            onPause={onStop}
            onEnded={onStop}
            onError={onError}
          >
            <source src={v.src} type="video/mp4" onError={onError} />
          </video>

          {failed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 p-6 text-center text-sm text-cream/80">
              <p>The video is being shy. Check your connection and try again.</p>
              <button
                onClick={() => {
                  retried.current = false;
                  setFailed(false);
                  ref.current?.load();
                  start();
                }}
                className="rounded-full bg-gold-bright px-5 py-2.5 font-display uppercase tracking-wider text-ink"
              >
                Retry
              </button>
              <a href={v.src} target="_blank" rel="noreferrer" className="text-xs uppercase tracking-widest text-gold underline">
                Open the video directly
              </a>
            </div>
          )}

          {!started && !failed && (
            <button onClick={start} className="absolute inset-0 grid place-items-center bg-black/30" aria-label={`Play ${v.title}`}>
              <span className="grid h-20 w-20 place-items-center rounded-full bg-gold-bright text-ink shadow-[0_0_40px_#ffd700]">
                <Play className="ml-1 h-8 w-8" fill="currentColor" />
              </span>
              <span className="absolute left-4 top-4 rounded-full bg-[#e00] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">● Rec</span>
              <span className="absolute bottom-4 left-0 right-0 text-center text-[11px] uppercase tracking-widest text-cream/80">{hint ?? "Sound on 🔊"}</span>
            </button>
          )}
        </div>
        <figcaption className="mt-3 max-w-md shrink-0 text-center">
          <p className="font-display text-2xl uppercase text-gold-gradient">{v.title}</p>
          <p className="mt-1 font-serif text-[15px] italic leading-snug text-cream/80">{v.caption}</p>
        </figcaption>
      </motion.figure>
    </div>
  );
}

export default function JijuFiles() {
  const list = exhibits.map((ex) => ({ ex, photo: getPhoto(ex.photoId) })).filter((x): x is { ex: Exhibit; photo: Photo } => !!x.photo);
  const ids = list.map((x) => x.photo.id);

  return (
    <section id="jiju-files" className="relative bg-[#0b0b0b]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:repeating-linear-gradient(0deg,#fff_0,#fff_1px,transparent_1px,transparent_28px)]" />
      {/* data-episode="" tells the Memories autoplay we've left the episodes */}
      <div data-episode="" className="snap-page flex h-[100svh] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ amount: 0.6 }}
          transition={{ duration: 0.7 }}
          className="page-pad px-6 text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-gold">Top Secret · Family Eyes Only</p>
          <h2 className="mt-4 font-display text-[clamp(3.2rem,16vw,8rem)] uppercase leading-[0.9]">
            The <span className="text-gold-gradient">Jiju</span>
            <br />
            Files 🕵️
          </h2>
          <p className="mx-auto mt-5 max-w-md font-serif text-lg italic text-muted">
            An official investigation into one man&apos;s year of being Jiju. All evidence submitted lovingly by the brother.
          </p>
          <p className="mt-6 inline-block -rotate-3 border-2 border-[#e33] px-4 py-1 font-display text-xl uppercase tracking-widest text-[#e33]">
            {list.length + funnyVideos.length} exhibits
          </p>
        </motion.div>
      </div>

      {list.map(({ ex, photo }, i) => (
        <ExhibitPage key={ex.code} ex={ex} photo={photo} i={i} ids={ids} />
      ))}
      {funnyVideos.map((v) => (
        <VideoPage key={v.id} v={v} />
      ))}
    </section>
  );
}
