"use client";

import { motion } from "framer-motion";
import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { shimmer } from "@/lib/photo-utils";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      className={`mx-auto max-w-4xl px-5 ${align === "center" ? "text-center" : "text-left"} ${className}`}
    >
      {eyebrow && (
        <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.35em] text-gold">
          <span className="h-px w-6 bg-gold/60" />
          {eyebrow}
          <span className="h-px w-6 bg-gold/60" />
        </p>
      )}
      <h2 className="font-display text-[clamp(2.4rem,10vw,5.5rem)] uppercase leading-[0.92] tracking-tight">{title}</h2>
      {subtitle && <p className="mt-4 font-serif text-lg italic text-muted sm:text-xl">{subtitle}</p>}
    </motion.header>
  );
}

/** next/image with a graceful broken-image fallback. */
export function SafeImage({ alt, className = "", ...props }: ImageProps) {
  const [broken, setBroken] = useState(false);
  if (broken) {
    return (
      <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-ink-3 text-muted ${className}`} role="img" aria-label={alt}>
        <ImageOff className="h-6 w-6" />
        <span className="text-xs">Photo went missing (like Jiju during shopping)</span>
      </div>
    );
  }
  return (
    <Image
      alt={alt}
      placeholder="blur"
      blurDataURL={shimmer}
      onError={() => setBroken(true)}
      className={className}
      {...props}
    />
  );
}

export function GoldButton({
  children,
  onClick,
  className = "",
  variant = "gold",
  disabled,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: "gold" | "neon" | "ghost";
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const styles = {
    gold: "bg-gradient-to-r from-[#b8901f] via-gold-bright to-[#b8901f] text-ink glow-gold",
    neon: "bg-gradient-to-r from-pink via-purple to-pink text-white shadow-[0_0_40px_-6px_#ff2d75]",
    ghost: "border border-gold/50 text-gold bg-black/40 backdrop-blur",
  }[variant];
  return (
    <motion.button
      type="button"
      whileHover={disabled ? undefined : { scale: 1.04 }}
      whileTap={disabled ? undefined : { scale: 0.95 }}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3.5 font-display text-lg uppercase tracking-wider transition-opacity disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </motion.button>
  );
}
