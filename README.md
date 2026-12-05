# ANAND × JHANVI — The Shaadi Afterparty 🥁

A surprise first-anniversary website. Next.js + Tailwind + Framer Motion.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production
```

## Where things live

| What | File |
| --- | --- |
| Photo captions, categories, per-photo song | `src/data/photos.ts` |
| Songs (title, artist, mood) + which song each section uses | `src/data/songs.ts` |
| Photo Booth roast captions, hero ticker | `src/data/captions.ts` |
| Funny videos | `src/data/videos.ts` |
| Jiju Files exhibits (roasts) | top of `src/components/JijuFiles.tsx` |
| Trailer script (scenes + photos) | top of `src/components/WeddingTrailer.tsx` |

## Adding photos, songs or videos

1. Drop the file into `/photos` (videos into `/photos/funny`) or `/songs`.
2. Run `npm run sync-assets` — it copies browser-ready versions into `public/`
   (photos are resized to 1800px JPEGs; originals are never touched) and
   prints every file that isn't in a manifest yet.
3. Add an entry for it in `src/data/photos.ts`, `songs.ts` or `videos.ts`.

## Notes

- Music only starts after a tap (browser autoplay rules). The player has a
  "turn music off completely" switch in the playlist panel.
- Sound effects (dhol, shutter, fireworks, ta-da) are synthesized in the
  browser — no extra audio files.
- Videos pause the background music while they play and resume it after.
