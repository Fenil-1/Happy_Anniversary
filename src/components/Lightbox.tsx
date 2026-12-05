"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Music2, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getPhoto } from "@/data/photos";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { songForPhoto } from "@/lib/music-utils";
import { SafeImage } from "./ui";

interface LightboxApi {
  open: (ids: string[], index: number) => void;
}
const Ctx = createContext<LightboxApi | null>(null);

export function useLightbox() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLightbox must be inside <LightboxProvider>");
  return c;
}

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ ids: string[]; index: number } | null>(null);
  const [dir, setDir] = useState(0);
  const audio = useAudioPlayer();
  const { playSong } = audio;

  const open = useCallback((ids: string[], index: number) => setState({ ids, index }), []);
  const close = useCallback(() => setState(null), []);
  const go = useCallback((d: number) => {
    setDir(d);
    setState((s) => (s ? { ...s, index: (s.index + d + s.ids.length) % s.ids.length } : s));
  }, []);

  const photo = state ? getPhoto(state.ids[state.index]) : undefined;
  const song = songForPhoto(photo);

  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [state, close, go]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
    else if (info.offset.y > 120) close();
  };

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {state && photo && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            className="fixed inset-0 z-[70] flex flex-col bg-black/95 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <div className="flex items-center justify-between px-4 pt-[calc(var(--safe-top)+12px)] text-sm text-muted">
              <span className="font-display tracking-widest text-gold">
                {state.index + 1} / {state.ids.length}
              </span>
              <button aria-label="Close" onClick={close} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex-1" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={photo.id}
                  custom={dir}
                  className="absolute inset-0 touch-pan-y"
                  initial={{ opacity: 0, x: dir * 80, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: dir * -80, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                  drag
                  dragSnapToOrigin
                  dragElastic={0.4}
                  onDragEnd={onDragEnd}
                >
                  <SafeImage src={photo.src} alt={photo.alt} fill sizes="100vw" quality={85} className="pointer-events-none object-contain" />
                </motion.div>
              </AnimatePresence>
              {state.ids.length > 1 && (
                <>
                  <button aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white">
                    <ChevronLeft />
                  </button>
                  <button aria-label="Next photo" onClick={() => go(1)} className="absolute right-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white">
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 pb-[calc(var(--safe-bottom)+var(--player-h)+20px)] pt-4 text-center" onClick={(e) => e.stopPropagation()}>
              <p className="font-serif text-lg italic leading-snug text-cream sm:text-2xl">“{photo.caption}”</p>
              {song && (
                <button
                  onClick={() => playSong(song.id)}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-xs uppercase tracking-widest text-gold"
                >
                  <Music2 className="h-3.5 w-3.5" />
                  {audio.current?.id === song.id && audio.isPlaying ? "Now playing" : "Play"}: {song.title}
                </button>
              )}
              <p className="mt-2 text-[11px] text-muted">Swipe to browse · swipe down to close</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
