// Converts downloaded photos/videos into the optimized assets in client/public/media.
// Usage: node scripts/process-media.mjs <rawDir> <picks.tsv> <videos.tsv>
//   picks.tsv : "<folder>/<name>\t<unsplash photo id>\t<author>"
//   videos.tsv: "<name>\t<mp4 url>\t<page url>"
// Photos -> WebP (food 1200x900, others 1600x1200) + 24px blur previews in media/manifest.json.
// Videos -> 1280x720 H.264, max 14 s, no audio + poster frame at 1 s (needs ffmpeg on PATH).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import sharp from 'sharp';

const [rawDir, picksFile, videosFile] = process.argv.slice(2);
if (!rawDir || !picksFile) {
  console.error('Usage: node scripts/process-media.mjs <rawDir> <picks.tsv> [videos.tsv]');
  process.exit(1);
}
const MEDIA = path.resolve('client/public/media');
const rows = (f) => readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => l.split('\t'));
const manifestPath = path.join(MEDIA, 'manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
const credits = [];

for (const [key, id, author] of rows(picksFile)) {
  const src = path.join(rawDir, `${key.replace('/', '_')}.jpg`);
  const [folder, name] = key.split('/');
  mkdirSync(path.join(MEDIA, folder), { recursive: true });
  const out = path.join(MEDIA, folder, `${name}.webp`);
  const img = sharp(src).rotate();
  if (folder === 'food') await img.resize(1200, 900, { fit: 'cover', position: sharp.strategy.attention }).webp({ quality: 74 }).toFile(out);
  else if (folder === 'categories') await img.resize(1200, 900, { fit: 'cover', position: sharp.strategy.attention }).webp({ quality: 72 }).toFile(out);
  else await img.resize({ width: 1600, height: 1200, fit: 'cover', position: sharp.strategy.attention }).webp({ quality: 70 }).toFile(out);
  const blur = await sharp(out).resize(24).webp({ quality: 40 }).toBuffer();
  manifest[`/media/${folder}/${name}.webp`] = `data:image/webp;base64,${blur.toString('base64')}`;
  credits.push({ file: `media/${folder}/${name}.webp`, source: `https://images.unsplash.com/photo-${id}`, author: author === '?' ? '' : author, license: 'Unsplash License' });
}

if (videosFile) {
  mkdirSync(path.join(MEDIA, 'video'), { recursive: true });
  for (const [name, url, page] of rows(videosFile)) {
    const src = path.join(rawDir, `v_${name}.mp4`);
    const out = path.join(MEDIA, 'video', `${name}.mp4`);
    const poster = path.join(MEDIA, 'video', `${name}.webp`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-t', '14', '-an',
      '-vf', 'scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=25',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
    const frame = path.join(rawDir, `frame_${name}.png`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1', '-i', out, '-frames:v', '1', frame]);
    await sharp(frame).webp({ quality: 70 }).toFile(poster);
    const blur = await sharp(poster).resize(24).webp({ quality: 40 }).toBuffer();
    manifest[`/media/video/${name}.webp`] = `data:image/webp;base64,${blur.toString('base64')}`;
    credits.push({ file: `media/video/${name}.mp4 (+ .webp poster)`, source: page, author: '', license: 'Pexels License' });
  }
}

writeFileSync(manifestPath, JSON.stringify(manifest));
writeFileSync(path.resolve('scripts/media-credits.json'), JSON.stringify(credits, null, 2)); // turned into CREDITS.md
console.log(`photos+videos: ${credits.length}, manifest entries: ${Object.keys(manifest).length}`);
