import { categories, getPhoto } from "@/data/photos";
import { getSong } from "@/data/songs";
import type { Photo, PhotoCategory, Song } from "@/types";

/** Photo's own song → its category's default song → undefined (player stays as-is). */
export function songForPhoto(photo?: Photo): Song | undefined {
  if (!photo) return undefined;
  return getSong(photo.songId) ?? songForCategory(photo.category);
}

export function songForCategory(id: PhotoCategory): Song | undefined {
  return getSong(categories.find((c) => c.id === id)?.defaultSongId);
}

export function songForPhotoId(id: string) {
  return songForPhoto(getPhoto(id));
}

export function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}
