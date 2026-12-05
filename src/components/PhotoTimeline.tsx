"use client";

import { motion } from "framer-motion";
import type { Photo } from "@/types";
import { SafeImage } from "./ui";

/**
 * One photo = one full-screen page (story / reels style).
 * The whole photo is always visible (object-contain) over a blurred fill of itself.
 */
export function PhotoPage({
  photo,
  episode,
  label,
  index,
  total,
}: {
  photo: Photo;
  /** category id — used by the Memories autoplay observer */
  episode: string;
  label: string;
  index: number;
  total: number;
}) {
  return (
    <div data-episode={episode} className="snap-page flex h-[100svh] flex-col overflow-hidden bg-ink">
      {/* blurred fill */}
      <div className="absolute inset-0 scale-110 opacity-40 blur-2xl" aria-hidden>
        <SafeImage src={photo.src} alt="" fill sizes="30vw" quality={60} className="object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-transparent to-ink" aria-hidden />

      <div className="page-pad relative flex min-h-0 flex-1 flex-col px-4">
        <motion.div
          initial={{ opacity: 0, scale: 1.06 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ amount: 0.5 }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative min-h-0 flex-1"
        >
          <SafeImage
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 640px) 100vw, 900px"
            className="object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)]"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ amount: 0.5 }}
          transition={{ delay: 0.25, duration: 0.6 }}
          className="mx-auto mt-4 max-w-2xl text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
            {label} · {index + 1}/{total}
          </p>
          <p className="mt-2 font-serif text-lg italic leading-snug text-cream sm:text-2xl">“{photo.caption}”</p>
        </motion.div>
      </div>
    </div>
  );
}
