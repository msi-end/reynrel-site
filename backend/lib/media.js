// Image uploads for the media library. Files are checked by their content (not their name),
// stored under uploads/media/<year>/ with a random name and never executed.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const MEDIA_DIR = path.join(__dirname, '..', 'uploads', 'media');
export const MAX_BYTES = 5 * 1024 * 1024;

export function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return { mime: 'image/png', ext: 'png' };
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { mime: 'image/webp', ext: 'webp' };
  if (buf.toString('ascii', 0, 3) === 'GIF') return { mime: 'image/gif', ext: 'gif' };
  if (buf.toString('ascii', 4, 12) === 'ftypavif') return { mime: 'image/avif', ext: 'avif' };
  if (buf.toString('ascii', 0, 4) === '%PDF') return { mime: 'application/pdf', ext: 'pdf' };
  return null;
}

export function dimensions(buf, mime) {
  try {
    if (mime === 'image/png') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (mime === 'image/gif') return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    if (mime === 'image/webp') {
      const kind = buf.toString('ascii', 12, 16);
      if (kind === 'VP8X') return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
      if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 }; }
      if (kind === 'VP8 ') return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    if (mime === 'image/jpeg') {
      let i = 2;
      while (i < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const m = buf[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
  } catch { /* unknown */ }
  return {};
}

export function saveMedia(buf, originalName) {
  const kind = sniff(buf);
  if (!kind) throw Object.assign(new Error('Only PNG, JPEG, WebP, GIF, AVIF images and PDF files can be uploaded.'), { status: 400 });
  const year = String(new Date().getFullYear());
  const dir = path.join(MEDIA_DIR, year);
  fs.mkdirSync(dir, { recursive: true });
  const id = nanoid(12);
  const filename = `${id}.${kind.ext}`;
  fs.writeFileSync(path.join(dir, filename), buf);
  return {
    id, url: `/uploads/media/${year}/${filename}`, mime: kind.mime, size: buf.length,
    originalName: String(originalName || '').replace(/[^\w.\- ]/g, '').slice(0, 120), ...dimensions(buf, kind.mime)
  };
}

export function deleteMediaFile(url) {
  const m = /^\/uploads\/media\/(\d{4})\/([A-Za-z0-9_-]+\.[a-z]+)$/.exec(url || '');
  if (!m) return;
  const f = path.join(MEDIA_DIR, m[1], m[2]);
  if (fs.existsSync(f)) fs.unlinkSync(f);
}
