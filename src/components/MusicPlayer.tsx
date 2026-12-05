"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ListMusic, Loader2, Pause, Play, Power, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { useState } from "react";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { formatTime } from "@/lib/music-utils";

function MiniEq({ active }: { active: boolean }) {
  return (
    <span className={`flex h-4 items-end gap-[2px] ${active ? "" : "paused"}`} aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="eq-bar block w-[3px] rounded-sm bg-gold-bright" style={{ height: "100%", animationDelay: `${i * 0.15}s`, transform: active ? undefined : "scaleY(0.3)" }} />
      ))}
    </span>
  );
}

export default function MusicPlayer() {
  const a = useAudioPlayer();
  const [open, setOpen] = useState(false);
  const pct = a.duration ? (a.currentTime / a.duration) * 100 : 0;

  if (!a.playlist.length) {
    return (
      <div className="fixed inset-x-3 bottom-[calc(var(--safe-bottom)+10px)] z-50 mx-auto max-w-xl rounded-2xl border border-white/10 bg-ink-2/90 p-3 text-center text-xs text-muted backdrop-blur">
        No songs yet — drop MP3s into <code>/songs</code>, run <code>npm run sync-assets</code>, and list them in <code>src/data/songs.ts</code>.
      </div>
    );
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[55] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Playlist"
              className="absolute inset-x-3 bottom-[calc(var(--safe-bottom)+84px)] mx-auto max-h-[65vh] max-w-xl overflow-y-auto rounded-3xl border border-gold/30 bg-ink-2/95 p-4 shadow-2xl"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-2xl uppercase tracking-wide text-gold">The Sangeet Playlist</h3>
                <button aria-label="Close playlist" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full bg-white/10">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ul className="space-y-1">
                {a.playlist.map((s, i) => {
                  const active = a.current?.id === s.id;
                  return (
                    <li key={s.id}>
                      <button
                        disabled={!a.enabled}
                        onClick={() => a.playSong(s.id, { restart: !active })}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors disabled:opacity-40 ${active ? "bg-gold/15" : "hover:bg-white/5"}`}
                      >
                        <span className="w-5 text-center font-display text-sm text-muted">{active && a.isPlaying ? <MiniEq active /> : i + 1}</span>
                        <span className="min-w-0 flex-1">
                          <span className={`block truncate font-semibold ${active ? "text-gold-bright" : ""}`}>{s.title}</span>
                          <span className="block truncate text-xs text-muted">{s.artist ?? "Unknown artist"}</span>
                        </span>
                        <span className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted">{s.tag}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 flex items-center gap-3 border-t border-white/10 pt-4">
                <button onClick={a.toggleMute} aria-label={a.muted ? "Unmute" : "Mute"} className="grid h-10 w-10 place-items-center rounded-full bg-white/10">
                  {a.muted || a.volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  aria-label="Volume"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={a.muted ? 0 : a.volume}
                  onChange={(e) => a.setVolume(Number(e.target.value))}
                  className="range flex-1"
                  style={{ ["--pct" as string]: `${(a.muted ? 0 : a.volume) * 100}%` }}
                />
              </div>
              <button
                onClick={() => a.setEnabled(!a.enabled)}
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold ${a.enabled ? "border-white/15 text-muted" : "border-gold text-gold"}`}
              >
                <Power className="h-4 w-4" />
                {a.enabled ? "Turn music off completely" : "Music is off — turn it back on"}
              </button>
              <p className="mt-2 text-center text-[11px] text-muted">Volume sliders are ignored by iPhones — use the side buttons there.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed inset-x-2 bottom-[calc(var(--safe-bottom)+8px)] z-50 mx-auto max-w-xl sm:inset-x-4">
        <div className="relative overflow-hidden rounded-2xl border border-gold/25 bg-ink-2/85 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          {/* progress */}
          <div className="absolute inset-x-0 top-0 h-[3px] bg-white/5">
            <div className="h-full bg-gradient-to-r from-gold to-gold-bright transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
          <input
            aria-label="Seek"
            type="range"
            min={0}
            max={a.duration || 0}
            step={0.5}
            value={a.currentTime}
            onChange={(e) => a.seek(Number(e.target.value))}
            className="absolute inset-x-0 -top-2 h-5 w-full cursor-pointer opacity-0"
            disabled={!a.duration}
          />

          <div className="flex h-[var(--player-h)] items-center gap-2 px-2.5 sm:gap-3 sm:px-3">
            <button
              onClick={a.enabled ? a.toggle : () => a.setEnabled(true)}
              aria-label={a.isPlaying ? "Pause" : "Play"}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold text-ink"
            >
              {a.isLoading && a.isPlaying ? <Loader2 className="h-5 w-5 animate-spin" /> : a.isPlaying ? <Pause className="h-5 w-5" fill="currentColor" /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" />}
            </button>

            <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(true)} aria-label="Open playlist">
              <span className="flex items-center gap-2">
                <MiniEq active={a.isPlaying} />
                <span className="truncate text-sm font-semibold">{a.enabled ? a.current?.title ?? "Pick a track" : "Music off"}</span>
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-muted">
                {a.error ? (
                  <span className="text-pink">{a.error}</span>
                ) : (
                  <>
                    <span className="text-gold/80">{a.current?.tag}</span>
                    <span className="hidden sm:inline"> · {a.current?.artist}</span>
                    {a.duration > 0 && (
                      <span>
                        {" "}· {formatTime(a.currentTime)} / {formatTime(a.duration)}
                      </span>
                    )}
                  </>
                )}
              </span>
            </button>

            <button onClick={a.prev} aria-label="Previous track" className="hidden h-10 w-10 shrink-0 place-items-center rounded-full text-cream/80 hover:bg-white/10 sm:grid">
              <SkipBack className="h-4 w-4" />
            </button>
            <button onClick={a.next} aria-label="Next track" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-cream/80 hover:bg-white/10">
              <SkipForward className="h-4 w-4" />
            </button>
            <button onClick={a.toggleMute} aria-label={a.muted ? "Unmute" : "Mute"} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-cream/80 hover:bg-white/10">
              {a.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button onClick={() => setOpen(true)} aria-label="Playlist" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-cream/80 hover:bg-white/10">
              <ListMusic className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
