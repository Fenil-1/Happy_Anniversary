"use client";

import confetti from "canvas-confetti";

const GOLD = ["#D4AF37", "#FFD700", "#F5F5F5", "#FFE9A3"];
const NEON = ["#A855F7", "#FF2D75", "#FFD700", "#22D3EE", "#4ADE80"];

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const base = { disableForReducedMotion: true, zIndex: 80 } as const;

export function goldBurst(origin = { x: 0.5, y: 0.6 }) {
  confetti({ ...base, particleCount: 120, spread: 90, startVelocity: 45, origin, colors: GOLD, scalar: 1.1 });
  confetti({ ...base, particleCount: 60, spread: 140, startVelocity: 30, origin, colors: GOLD, shapes: ["star"], scalar: 1.3 });
}

export function neonBurst() {
  const side = (x: number, angle: number) =>
    confetti({ ...base, particleCount: 90, angle, spread: 70, startVelocity: 60, origin: { x, y: 0.75 }, colors: NEON });
  side(0, 60);
  side(1, 120);
}

/** Multi-second fireworks show. Returns a cancel function. */
export function fireworks(durationMs = 5000) {
  if (reduced()) {
    goldBurst();
    return () => {};
  }
  const end = Date.now() + durationMs;
  const id = window.setInterval(() => {
    if (Date.now() > end) return window.clearInterval(id);
    const colors = Math.random() > 0.5 ? GOLD : NEON;
    confetti({
      ...base,
      particleCount: 70,
      startVelocity: 32,
      spread: 360,
      ticks: 70,
      gravity: 0.9,
      colors,
      origin: { x: 0.1 + Math.random() * 0.8, y: 0.15 + Math.random() * 0.35 },
    });
  }, 320);
  return () => window.clearInterval(id);
}

/** Full-screen white camera flash. */
export function cameraFlash() {
  if (typeof document === "undefined" || reduced()) return;
  const el = document.createElement("div");
  el.className = "camera-flash";
  document.body.appendChild(el);
  el.addEventListener("animationend", () => el.remove(), { once: true });
}

/** Brief screen shake + hue party on <body> (dance break). */
export function partyShake(ms = 2400) {
  if (typeof document === "undefined" || reduced()) return;
  document.body.classList.add("party-mode");
  window.setTimeout(() => document.body.classList.remove("party-mode"), ms);
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
}
