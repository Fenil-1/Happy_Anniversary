"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { AudioProvider } from "@/hooks/useAudioPlayer";
import { LightboxProvider } from "./Lightbox";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AudioProvider>
        <LightboxProvider>{children}</LightboxProvider>
      </AudioProvider>
    </MotionConfig>
  );
}
