"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getSong, songs } from "@/data/songs";
import { setSfxMuted } from "@/lib/sfx";
import type { Song } from "@/types";

interface AudioApi {
  playlist: Song[];
  current?: Song;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  /** false = user switched music off entirely */
  enabled: boolean;
  error?: string;
  /** Play a song by id. Same song → just resumes (unless restart). Ignored when music is disabled. */
  playSong: (id: string, opts?: { restart?: boolean }) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setEnabled: (v: boolean) => void;
  /** Pause music while a video with its own sound plays. Returns a resume fn. */
  duckForVideo: () => () => void;
}

const AudioCtx = createContext<AudioApi | null>(null);
const FADE_MS = 450;
const STORAGE_KEY = "aj-music-prefs";

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRaf = useRef<number | null>(null);
  const token = useRef(0);
  const [currentId, setCurrentId] = useState<string | undefined>(songs[0]?.id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [enabled, setEnabledState] = useState(true);
  const [error, setError] = useState<string>();

  const target = useCallback(() => (muted ? 0 : volume), [muted, volume]);
  const targetRef = useRef(target);
  targetRef.current = target;

  // Restore saved prefs (client only — avoids hydration mismatch).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      if (typeof saved.volume === "number") setVolumeState(saved.volume);
      if (typeof saved.muted === "boolean") setMuted(saved.muted);
      if (typeof saved.enabled === "boolean") setEnabledState(saved.enabled);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ volume, muted, enabled }));
    } catch {}
    setSfxMuted(muted);
  }, [volume, muted, enabled]);

  const fadeTo = useCallback((to: number, ms = FADE_MS) => {
    const a = audioRef.current;
    if (!a) return Promise.resolve();
    if (fadeRaf.current) cancelAnimationFrame(fadeRaf.current);
    const from = a.volume;
    const start = performance.now();
    return new Promise<void>((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (fadeRaf.current) cancelAnimationFrame(fadeRaf.current);
        a.volume = Math.max(0, Math.min(1, to));
        resolve();
      };
      const step = (now: number) => {
        if (done) return;
        const k = Math.min(1, (now - start) / ms);
        a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
        if (k < 1) fadeRaf.current = requestAnimationFrame(step);
        else finish();
      };
      fadeRaf.current = requestAnimationFrame(step);
      // rAF pauses in background tabs — never let a fade hang.
      window.setTimeout(finish, ms + 80);
    });
  }, []);

  const nextRef = useRef<() => void>(() => {});

  // Create the single audio element.
  useEffect(() => {
    const a = new Audio();
    a.preload = "none";
    audioRef.current = a;
    const onTime = () => setCurrentTime(a.currentTime);
    const onMeta = () => setDuration(a.duration);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsLoading(true);
    const onCanPlay = () => setIsLoading(false);
    const onEnded = () => nextRef.current();
    const onError = () => {
      if (!a.src) return;
      setIsLoading(false);
      setIsPlaying(false);
      setError("Couldn't play this track — skipping it.");
    };
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("waiting", onWaiting);
    a.addEventListener("canplay", onCanPlay);
    a.addEventListener("playing", onCanPlay);
    a.addEventListener("ended", onEnded);
    a.addEventListener("error", onError);
    return () => {
      a.pause();
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("waiting", onWaiting);
      a.removeEventListener("canplay", onCanPlay);
      a.removeEventListener("playing", onCanPlay);
      a.removeEventListener("ended", onEnded);
      a.removeEventListener("error", onError);
      a.src = "";
      audioRef.current = null;
    };
  }, []);

  // Keep element volume in sync with user volume / mute.
  useEffect(() => {
    const a = audioRef.current;
    if (a && !fadeRaf.current) a.volume = target();
    if (a) a.muted = muted;
  }, [target, muted]);

  const startElement = useCallback(
    async (song: Song, restart: boolean) => {
      const a = audioRef.current;
      if (!a) return;
      const my = ++token.current;
      setError(undefined);
      const sameSrc = a.src.endsWith(song.src);
      if (!a.paused && !sameSrc) await fadeTo(0);
      if (my !== token.current) return;
      if (!sameSrc) {
        a.pause();
        a.src = song.src;
        a.preload = "auto";
        setCurrentTime(0);
        setDuration(0);
      } else if (restart) {
        a.currentTime = 0;
      }
      setCurrentId(song.id);
      a.volume = 0;
      setIsLoading(true);
      try {
        await a.play();
        if (my !== token.current) return;
        setIsLoading(false);
        await fadeTo(targetRef.current());
      } catch (e) {
        if (my !== token.current) return;
        setIsLoading(false);
        if ((e as DOMException)?.name !== "AbortError") setError("Tap play to start the music 🎵");
      } finally {
        fadeRaf.current = null;
      }
    },
    [fadeTo],
  );

  const playSong = useCallback(
    (id: string, opts?: { restart?: boolean }) => {
      if (!enabled) return;
      const song = getSong(id);
      if (!song) return; // unknown id → leave player unchanged
      const a = audioRef.current;
      if (a && a.src.endsWith(song.src) && !a.paused && !opts?.restart) return;
      void startElement(song, !!opts?.restart);
    },
    [enabled, startElement],
  );

  const play = useCallback(() => {
    if (!enabled) return;
    const song = getSong(currentId) ?? songs[0];
    if (song) void startElement(song, false);
  }, [currentId, enabled, startElement]);

  const pause = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    token.current++;
    void fadeTo(0, 250).then(() => {
      a.pause();
      fadeRaf.current = null;
      a.volume = targetRef.current();
    });
  }, [fadeTo]);

  const toggle = useCallback(() => (isPlaying ? pause() : play()), [isPlaying, pause, play]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!songs.length) return;
      const i = songs.findIndex((s) => s.id === currentId);
      const nextSong = songs[(i + dir + songs.length) % songs.length];
      if (enabled) void startElement(nextSong, true);
      else setCurrentId(nextSong.id);
    },
    [currentId, enabled, startElement],
  );
  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);
  nextRef.current = next;

  // When a track errors, skip to the next one once.
  useEffect(() => {
    if (!error?.startsWith("Couldn't")) return;
    const t = window.setTimeout(() => nextRef.current(), 1200);
    return () => window.clearTimeout(t);
  }, [error]);

  const seek = useCallback((t: number) => {
    const a = audioRef.current;
    if (a && Number.isFinite(t)) a.currentTime = t;
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (v > 0) setMuted(false);
  }, []);
  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  const setEnabled = useCallback(
    (v: boolean) => {
      setEnabledState(v);
      if (!v) {
        token.current++;
        audioRef.current?.pause();
      }
    },
    [],
  );

  const duckForVideo = useCallback(() => {
    const a = audioRef.current;
    const wasPlaying = !!a && !a.paused;
    if (wasPlaying) pause();
    return () => {
      if (wasPlaying) play();
    };
  }, [pause, play]);

  const value = useMemo<AudioApi>(
    () => ({
      playlist: songs,
      current: getSong(currentId),
      isPlaying,
      isLoading,
      currentTime,
      duration,
      volume,
      muted,
      enabled,
      error,
      playSong,
      play,
      pause,
      toggle,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      setEnabled,
      duckForVideo,
    }),
    [currentId, isPlaying, isLoading, currentTime, duration, volume, muted, enabled, error, playSong, play, pause, toggle, next, prev, seek, setVolume, toggleMute, setEnabled, duckForVideo],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudioPlayer() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error("useAudioPlayer must be used inside <AudioProvider>");
  return ctx;
}
