export type PhotoCategory =
  | "shaadi"
  | "couple"
  | "party"
  | "main-character"
  | "camera-roll";

export type Mood = "wedding" | "party" | "romantic" | "chill" | "funny" | "epic";

export interface Photo {
  id: string;
  /** Path served from /public */
  src: string;
  width: number;
  height: number;
  caption: string;
  /** Alt text for screen readers */
  alt: string;
  category: PhotoCategory;
  /** Only fill in if you actually know it — never guessed. */
  date?: string;
  /** Song id from songs.ts. Falls back to the category's default song. */
  songId?: string;
  mood?: Mood;
  /** CSS object-position, e.g. "50% 20%" to keep faces in frame when cropped */
  focus?: string;
}

export interface Song {
  id: string;
  src: string;
  title: string;
  artist?: string;
  mood: Mood;
  /** Short vibe label shown in the player */
  tag: string;
  /** Optional photo category this song soundtracks by default */
  category?: PhotoCategory;
}

export interface CategoryInfo {
  id: PhotoCategory;
  title: string;
  subtitle: string;
  emoji: string;
  defaultSongId?: string;
}

export interface FunnyVideo {
  id: string;
  src: string;
  title: string;
  caption: string;
  /** The video has its own soundtrack — the music player pauses while it plays. */
  hasOwnAudio: boolean;
  poster?: string;
}
