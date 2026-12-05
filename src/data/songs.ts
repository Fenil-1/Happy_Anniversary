import type { Song } from "@/types";

/**
 * Every audio file in /songs (copied to /public/music by `npm run sync-assets`).
 * Edit titles / moods / tags freely. To add a song: drop it in /songs,
 * run `npm run sync-assets`, then add an entry here.
 */
export const songs: Song[] = [
  { id: "proper-patola", src: "/music/proper-patola-diljit-dosanjh-128-kbps.mp3", title: "Proper Patola", artist: "Diljit Dosanjh", mood: "wedding", tag: "Shaadi Banger", category: "shaadi" },
  { id: "tauba-tauba", src: "/music/tauba-tauba-karan-aujla.mp3", title: "Tauba Tauba", artist: "Karan Aujla", mood: "party", tag: "Dance Floor Emergency", category: "camera-roll" },
  { id: "excuses", src: "/music/excuses.mp3", title: "Excuses", artist: "AP Dhillon, Gurinder Gill", mood: "party", tag: "Too Cool For You", category: "party" },
  { id: "goat", src: "/music/goat-1.mp3", title: "Goat", artist: "Diljit Dosanjh", mood: "party", tag: "Greatest Of All Time · Trailer" },
  { id: "52-bars", src: "/music/52-bars-karan-aujla.mp3", title: "52 Bars", artist: "Karan Aujla", mood: "epic", tag: "Swag Mode" },
  { id: "with-you", src: "/music/with-you-with-you.mp3", title: "With You", mood: "romantic", tag: "Soft Hours", category: "couple" },
  { id: "lover", src: "/music/lover-1.mp3", title: "Lover", artist: "Diljit Dosanjh", mood: "romantic", tag: "Main Couple Energy" },
  { id: "softly", src: "/music/softly.mp3", title: "SOFTLY", artist: "Karan Aujla", mood: "chill", tag: "Travel Mode", category: "main-character" },
];

/** Which song each section of the site uses. Change ids here to re-score the site. */
export const sectionSongs = {
  hero: "proper-patola",
  trailer: "goat",
  dance: ["tauba-tauba", "goat", "excuses", "proper-patola"],
  finale: "lover",
} as const;

export const getSong = (id?: string) => songs.find((s) => s.id === id);
