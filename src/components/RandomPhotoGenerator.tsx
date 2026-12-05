"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { roastCaptions } from "@/data/captions";
import { photos } from "@/data/photos";
import { cameraFlash } from "@/lib/effects";
import { randomIndex } from "@/lib/photo-utils";
import { playShutter } from "@/lib/sfx";
import { GoldButton, SafeImage } from "./ui";

export default function RandomPhotoGenerator() {
  // Deterministic first render (no hydration mismatch), randomised after mount.
  const [idx, setIdx] = useState(0);
  const [cap, setCap] = useState(0);
  const [count, setCount] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setIdx(randomIndex(photos.length));
    setCap(randomIndex(roastCaptions.length));
  }, []);

  if (!photos.length) {
    return (
      <section id="booth" className="snap-page grid place-items-center bg-ink-2 px-6 text-center text-muted">
        Add photos to /photos and run <code>npm run sync-assets</code> to use the Photo Booth.
      </section>
    );
  }

  const photo = photos[idx];

  const expose = () => {
    if (busy) return;
    setBusy(true);
    playShutter();
    cameraFlash();
    setIdx((i) => randomIndex(photos.length, i));
    setCap((c) => randomIndex(roastCaptions.length, c));
    setCount((n) => n + 1);
    window.setTimeout(() => setBusy(false), 450);
  };

  const tilt = ((idx * 7) % 9) - 4;

  return (
    <section id="booth" className="snap-page flex h-[100svh] flex-col overflow-hidden bg-ink-2">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(168,85,247,0.18),transparent_60%)]" />
      <div className="page-pad relative mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col items-center px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-gold">The Photo Booth</p>
        <h2 className="mt-2 text-center font-display text-[clamp(1.6rem,7vw,2.6rem)] uppercase leading-[0.95]">
          The camera roll has some <span className="text-gold-gradient">explanations</span> to give.
        </h2>
        <div className="relative mt-5 aspect-[4/5] min-h-0 max-w-full flex-1">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.figure
              key={`${photo.id}-${count}`}
              initial={{ opacity: 0, scale: 0.6, rotate: tilt - 25, y: 60 }}
              animate={{ opacity: 1, scale: 1, rotate: tilt, y: 0 }}
              exit={{ opacity: 0, x: 320, rotate: 35, transition: { duration: 0.4 } }}
              transition={{ type: "spring", stiffness: 140, damping: 16 }}
              className="polaroid absolute inset-0 flex flex-col"
            >
              <div className="relative flex-1 overflow-hidden bg-ink-3">
                <SafeImage src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 90vw, 420px" className="object-cover" style={{ objectPosition: photo.focus ?? "50% 40%" }} />
                <span className="absolute right-3 top-3 -rotate-12 border-2 border-[#e33] px-2 py-0.5 font-display text-sm uppercase tracking-widest text-[#e33]">
                  Exhibit #{count}
                </span>
              </div>
              <figcaption className="absolute inset-x-3 bottom-2 line-clamp-2 text-center font-display text-base uppercase leading-tight tracking-wide text-[#1a1a1a]">{roastCaptions[cap]}</figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <p className="mt-6 line-clamp-2 shrink-0 text-center font-serif text-sm italic text-muted sm:text-base">“{photo.caption}”</p>

        <GoldButton onClick={expose} className="mt-3 shrink-0" ariaLabel="Show another random photo">
          <Camera className="h-5 w-5" /> Expose another photo 📸
        </GoldButton>
        <p className="mt-3 shrink-0 text-[10px] uppercase tracking-[0.25em] text-muted">
          {count} photo{count === 1 ? "" : "s"} exposed · {photos.length} in evidence
        </p>
      </div>
    </section>
  );
}
