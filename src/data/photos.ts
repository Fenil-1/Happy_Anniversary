import type { CategoryInfo, Photo } from "@/types";

/**
 * THE PHOTO MANIFEST — every image in /photos lives here.
 *
 * Edit captions, categories and song associations freely.
 * Adding a photo: drop it in /photos, run `npm run sync-assets`
 * (it prints any file missing from this list), then add an entry below.
 *
 * Dates are intentionally left out — add `date: "..."` only if you know it.
 */
export const categories: CategoryInfo[] = [
  { id: "shaadi", title: "The Shaadi Episode", subtitle: "Season 1, Episode 1. Budget: emotional + financial.", emoji: "💍", defaultSongId: "proper-patola" },
  { id: "couple", title: "Couple Goals Moments", subtitle: "Under review.", emoji: "✨", defaultSongId: "with-you" },
  { id: "party", title: "The Party Animals", subtitle: "Matching outfits. Unmatched confidence.", emoji: "🪩", defaultSongId: "excuses" },
  { id: "main-character", title: "The Main Character Era", subtitle: "Jiju on tour. Mountains were not consulted.", emoji: "🕶️", defaultSongId: "softly" },
  { id: "camera-roll", title: "The Random Camera Roll", subtitle: "No context. Just legends.", emoji: "📸", defaultSongId: "tauba-tauba" },
];

export const photos: Photo[] = [
  // ─── THE SHAADI EPISODE ───────────────────────────────────────────────
  { id: "jhanvi-anand-portrait", src: "/photos/wedding-watermark-free-interface-screenshot.jpg", width: 1451, height: 1800, category: "shaadi", mood: "wedding", focus: "50% 60%",
    caption: "The beginning of a lifetime subscription. No cancellation policy.", alt: "Jhanvi and Anand in wedding attire walking on a lawn" },
  { id: "fireworks", src: "/photos/wedding-fireworks-over-a-joyful-wedding-couple.jpg", width: 1020, height: 1800, category: "shaadi", mood: "epic", songId: "goat", focus: "50% 88%",
    caption: "Fireworks went off. So did the family WhatsApp group.", alt: "The couple raising their joined hands under fireworks" },
  { id: "wedding-collage", src: "/photos/wedding-wedding-collage-with-floral-borders.jpg", width: 1451, height: 1800, category: "shaadi", mood: "wedding",
    caption: "The day the family gained a new member (and lost a remote-control fighter).", alt: "Wedding photo collage with floral borders" },
  { id: "ring-flex", src: "/photos/wedding-whatsapp-image-2026-12-05-at-15-09-22.jpg", width: 1350, height: 1800, category: "shaadi", mood: "wedding", focus: "50% 45%",
    caption: "Ring flex level: proposal accepted, terms & conditions not read.", alt: "Anand and Jhanvi showing their rings" },
  { id: "pink-walk-wide", src: "/photos/wedding-whatsapp-image-2026-12-05-at-15-10-02.jpg", width: 1800, height: 1199, category: "shaadi", mood: "romantic", songId: "with-you",
    caption: "Walking into the next chapter like it's a slow-mo music video.", alt: "The couple in pink outfits walking through a garden" },
  { id: "pink-walk", src: "/photos/wedding-whatsapp-image-2026-12-05-at-15-10-20.jpg", width: 1199, height: 1800, category: "shaadi", mood: "romantic", songId: "with-you", focus: "50% 55%",
    caption: "Coordinated outfits. Coordinated smiles. Suspicious.", alt: "The couple in matching pink outfits holding hands" },

  // ─── PARTY ANIMALS (blue outfits → Punjabi swag) ─────────────────────
  { id: "blue-entry", src: "/photos/a2696e7d-16f2-466b-acd3-e75055c61c49.jpg", width: 1394, height: 1800, category: "party", mood: "party", songId: "goat", focus: "50% 35%",
    caption: "Entry so dramatic the smoke machine asked for a raise.", alt: "The couple in blue outfits making a grand entry with coloured smoke" },
  { id: "blue-dance", src: "/photos/elegant-wedding-celebration-portrait.jpg", width: 1800, height: 1759, category: "party", mood: "party", songId: "excuses",
    caption: "Sunglasses indoors. Because the future is that bright.", alt: "The couple dancing in blue outfits and sunglasses" },
  { id: "blue-laugh", src: "/photos/seamlessly-restored-couple-photo.jpg", width: 1800, height: 1759, category: "party", mood: "party", songId: "excuses",
    caption: "Caught in 4K laughing at a joke nobody else heard.", alt: "The couple in blue outfits laughing together" },
  { id: "dj-night", src: "/photos/whatsapp-image-2026-12-05-at-16-21-35.jpg", width: 1350, height: 1800, category: "party", mood: "party", songId: "tauba-tauba",
    caption: "Lights, DJ, uncles on the floor. The holy trinity.", alt: "A crowd dancing at a party night with stage lights" },
  { id: "garba-night", src: "/photos/whatsapp-image-2026-12-05-at-15-53-28.jpg", width: 1350, height: 1800, category: "party", mood: "party", focus: "50% 35%",
    caption: "Garba night attendance: 100%. Steps remembered: debatable.", alt: "Jhanvi in a red outfit and Anand in a kurta at a festive night" },

  // ─── COUPLE GOALS ─────────────────────────────────────────────────────
  { id: "solar-couple", src: "/photos/couple-against-solar-panels-without-audio-icon.jpg", width: 1355, height: 1800, category: "couple", mood: "romantic", focus: "50% 35%",
    caption: "Powered by solar energy and the best uttrayan. 🙃", alt: "Jhanvi and Anand posing in front of solar panels" },
  { id: "the-lift", src: "/photos/whatsapp-image-2026-12-05-at-16-22-52.jpg", width: 1012, height: 1800, category: "couple", mood: "funny", songId: "lover", focus: "50% 60%",
    caption: "Snapshot taken in 0.000001s — before Jiju's arms filed a complaint.", alt: "Anand lifting Jhanvi in his arms on a lawn" },
  { id: "cake-feeding", src: "/photos/whatsapp-image-2026-12-05-at-16-23-13.jpg", width: 1350, height: 1800, category: "couple", mood: "funny", focus: "50% 30%",
    caption: "First bite to Jiju. The family was taking notes.", alt: "Jhanvi feeding Anand cake at home" },

  // ─── MAIN CHARACTER ERA ───────────────────────────────────────────────
  { id: "red-shorts", src: "/photos/whatsapp-image-2026-12-05-at-15-50-13.jpg", width: 1350, height: 1800, category: "main-character", mood: "funny", focus: "50% 40%",
    caption: "Red shorts on the beach. The lifeguards were put on alert.", alt: "Anand on a beach wearing red shorts and a printed shirt" },
  { id: "horse-pose", src: "/photos/whatsapp-image-2026-12-05-at-16-25-42.jpg", width: 1350, height: 1800, category: "main-character", mood: "chill", focus: "40% 50%",
    caption: "On a horse, staring into the sky like it owes him money.", alt: "Anand on horseback on a mountain trail wearing a red t-shirt and hat" },
  { id: "horse-duo", src: "/photos/whatsapp-image-2026-12-05-at-16-26-19.jpg", width: 1350, height: 1800, category: "main-character", mood: "chill", focus: "50% 40%",
    caption: "Two hats, one horse, zero plan.", alt: "Jhanvi on a horse with Anand standing beside her, both making peace signs" },
  { id: "peace-out", src: "/photos/whatsapp-image-2026-12-05-at-16-26-29.jpg", width: 1350, height: 1800, category: "main-character", mood: "chill", focus: "50% 35%",
    caption: "Bucket hat + peace sign = certified tourist.", alt: "Anand in a bucket hat making a peace sign in the mountains" },

  // ─── RANDOM CAMERA ROLL ───────────────────────────────────────────────
  { id: "goodbye-single", src: "/photos/whatsapp-image-2026-12-05-at-16-22-14.jpg", width: 1012, height: 1800, category: "camera-roll", mood: "funny",
    caption: "\"Goodbye Single Life\" — the cake knew before he did.", alt: "A chocolate cake that says Goodbye Single Life with roses" },
  { id: "the-squat", src: "/photos/whatsapp-image-2026-12-05-at-16-24-07.jpg", width: 1800, height: 1350, category: "camera-roll", mood: "funny", focus: "70% 50%",
    caption: "Jiju's favourite sitting position. Looks like he's on very important business. 🚽", alt: "A birthday cake cutting at home with Anand crouching beside the table" },
];

export const getPhoto = (id?: string) => photos.find((p) => p.id === id);
export const photosByCategory = (id: Photo["category"]) => photos.filter((p) => p.category === id);
