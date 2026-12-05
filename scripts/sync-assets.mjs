// Copies browser-ready versions of the root-level /photos and /songs folders
// into /public so Next.js can serve them. Originals are never modified.
//
//   npm run sync-assets
//
// - Images  -> public/photos/<slug>.jpg (resized to max 1800px with macOS `sips` when available)
// - Videos  -> public/videos/<slug>.mp4
// - Audio   -> public/music/<slug>.<ext>
// After syncing it lists any file that is not yet referenced in src/data/*.ts,
// so you know what to add to the manifests.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
// Files in /photos or /songs that should never be copied to the site.
const IGNORE = [/naina/i, /lal ghaghra/i];

const IMAGE = /\.(jpe?g|png|webp|gif|avif|heic)$/i;
const VIDEO = /\.(mp4|mov|webm|m4v)$/i;
const AUDIO = /\.(mp3|wav|m4a|ogg|aac)$/i;

const slug = (s) =>
  s
    .normalize("NFKD")
    .replace(/\(.*?\)/g, "")
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (d.name.startsWith(".")) return [];
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

const hasSips = (() => {
  try {
    execFileSync("which", ["sips"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

const out = [];
const musicDir = ["songs", "music"].map((d) => path.join(root, d)).find(fs.existsSync);

for (const file of walk(path.join(root, "photos"))) {
  const rel = path.relative(path.join(root, "photos"), file);
  const folder = path.dirname(rel) === "." ? "" : slug(path.dirname(rel).trim()) + "-";
  const name = folder + slug(path.basename(rel));
  if (IMAGE.test(file)) {
    ensure(path.join(root, "public/photos"));
    const dest = path.join(root, "public/photos", name + ".jpg");
    if (!fs.existsSync(dest)) {
      if (hasSips) {
        execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "82", "-Z", "1800", file, "--out", dest], { stdio: "ignore" });
      } else {
        fs.copyFileSync(file, dest.replace(/\.jpg$/, path.extname(file).toLowerCase()));
      }
    }
    out.push(`/photos/${path.basename(dest)}`);
  } else if (VIDEO.test(file)) {
    ensure(path.join(root, "public/videos"));
    const dest = path.join(root, "public/videos", name + path.extname(file).toLowerCase());
    if (!fs.existsSync(dest)) fs.copyFileSync(file, dest);
    out.push(`/videos/${path.basename(dest)}`);
  }
}

for (const file of musicDir ? walk(musicDir) : []) {
  if (!AUDIO.test(file) || IGNORE.some((r) => r.test(path.basename(file)))) continue;
  ensure(path.join(root, "public/music"));
  const dest = path.join(root, "public/music", slug(path.basename(file)) + path.extname(file).toLowerCase());
  if (!fs.existsSync(dest)) fs.copyFileSync(file, dest);
  out.push(`/music/${path.basename(dest)}`);
}

const manifests = ["photos.ts", "songs.ts", "videos.ts"]
  .map((f) => path.join(root, "src/data", f))
  .filter(fs.existsSync)
  .map((f) => fs.readFileSync(f, "utf8"))
  .join("\n");

const missing = out.filter((p) => !manifests.includes(p));
console.log(`Synced ${out.length} assets.`);
if (missing.length) {
  console.log("\nNot referenced in src/data yet — add these to the manifests:");
  for (const m of missing) console.log("  " + m);
} else {
  console.log("Every asset is referenced in the manifests. ✅");
}
