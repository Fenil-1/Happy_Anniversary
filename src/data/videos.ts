import type { FunnyVideo } from "@/types";

/** Videos from /photos/funny (copied to /public/videos by `npm run sync-assets`). */
export const funnyVideos: FunnyVideo[] = [
  {
    id: "snow-slide",
    src: "/videos/funny-whatsapp-video-2026-12-05-at-16-30-57.mp4",
    poster: "/videos/funny-whatsapp-video-2026-12-05-at-16-30-57.jpg",
    title: "Jiju: Endgame",
    caption: "\"I am inevitable.\" — Jiju, moments before sliding down a mountain on pure confidence.",
    hasOwnAudio: true,
  },
  {
    id: "garba",
    src: "/videos/funny-whatsapp-video-2026-12-05-at-16-24-29.mp4",
    poster: "/videos/funny-whatsapp-video-2026-12-05-at-16-24-29.jpg",
    title: "Garba Night: Live",
    caption: "Ek number Jiju, jordarrrr!! Cuteness: off the charts.",
    hasOwnAudio: true,
  },
];
