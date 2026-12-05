"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { scrollToId } from "@/lib/effects";

export const NAV = [
  { id: "home", label: "Home", emoji: "🥁" },
  { id: "memories", label: "Memories", emoji: "📼" },
  { id: "jiju-files", label: "Jiju Files", emoji: "🕵️" },
  { id: "booth", label: "Photo Booth", emoji: "📸" },
  { id: "trailer", label: "Trailer", emoji: "🎬" },
  { id: "dance", label: "Dance", emoji: "🕺" },
  { id: "finale", label: "Finale", emoji: "🎆" },
];

export default function Navigation() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <motion.div className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-gold via-gold-bright to-pink" style={{ scaleX: progress }} />

      {/* Desktop pill nav */}
      <nav aria-label="Sections" className="fixed left-1/2 top-4 z-50 hidden -translate-x-1/2 lg:block">
        <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-black/60 p-1.5 backdrop-blur-xl">
          {NAV.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => go(n.id)}
                aria-current={active === n.id ? "true" : undefined}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-widest transition-colors ${active === n.id ? "text-ink" : "text-cream/70 hover:text-cream"}`}
              >
                {active === n.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-gold-bright" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative">{n.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile: current section chip + hamburger */}
      <div className="fixed right-3 top-[calc(var(--safe-top)+12px)] z-50 flex items-center gap-2 lg:hidden">
        <span className="rounded-full border border-white/10 bg-black/60 px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-gold backdrop-blur">
          {NAV.find((n) => n.id === active)?.emoji} {NAV.find((n) => n.id === active)?.label}
        </span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 bg-black/70 text-gold backdrop-blur">
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[65] flex flex-col bg-ink/95 px-6 pb-[calc(var(--safe-bottom)+100px)] pt-[calc(var(--safe-top)+16px)] backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0, clipPath: "circle(0% at 92% 4%)" }}
            animate={{ opacity: 1, clipPath: "circle(150% at 92% 4%)" }}
            exit={{ opacity: 0, clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="flex justify-end">
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-4 flex flex-1 flex-col justify-center gap-1">
              {NAV.map((n, i) => (
                <motion.li key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                  <button
                    onClick={() => go(n.id)}
                    className={`flex w-full items-baseline gap-4 py-2 text-left font-display text-[2.6rem] uppercase leading-none ${active === n.id ? "text-gold-gradient" : "text-cream/80"}`}
                  >
                    <span className="w-8 font-sans text-xs text-muted">0{i + 1}</span>
                    {n.label}
                    <span className="text-2xl">{n.emoji}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
