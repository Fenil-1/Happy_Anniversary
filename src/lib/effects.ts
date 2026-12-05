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

let jumping = false;

/**
 * Jump to a section. Page snapping (scroll-snap-stop: always) makes phones stop a
 * long smooth scroll after one page, so we do a quick fade-to-black "cut":
 * snapping is switched off, we jump instantly, then snapping comes back.
 * This also avoids triggering every episode's song on the way past.
 */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el || jumping) return;
  jumping = true;
  const html = document.documentElement;

  const targetY = () => (id === "home" ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY));
  const land = () => {
    html.style.scrollSnapType = "none";
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, targetY());
  };

  const jump = () => {
    land();
    // Phones resize the viewport when the address bar re-appears (especially at the
    // very top). Wait for that to settle before re-enabling snapping, then make sure
    // we're still exactly on the target page — otherwise the browser can re-snap to
    // the next page (e.g. Home landing on Memories).
    window.setTimeout(() => {
      land();
      html.style.scrollSnapType = "";
      html.style.scrollBehavior = "";
      window.setTimeout(() => {
        if (Math.abs(el.getBoundingClientRect().top) > 2) {
          land();
          requestAnimationFrame(() => {
            html.style.scrollSnapType = "";
            html.style.scrollBehavior = "";
          });
        }
        jumping = false;
      }, 120);
    }, 350);
  };

  if (reduced()) return jump();

  const curtain = document.createElement("div");
  curtain.className = "jump-curtain";
  document.body.appendChild(curtain);
  window.setTimeout(jump, 180); // jump while the screen is black
  curtain.addEventListener("animationend", () => curtain.remove(), { once: true });
}
