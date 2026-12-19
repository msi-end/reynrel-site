// Partner verification documents (Aadhaar, selfie, PAN). Kept outside the public uploads folder,
// in backend/private/partner-docs/<partnerId>/, and only served to signed-in staff through
// /api/admin/partners/:id/documents/:docId. Files are checked by their content, not their name.
// Back up this folder together with db.json.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';
import { sniff } from './media.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DOCS_DIR = process.env.PARTNER_DOCS_DIR || path.join(__dirname, '..', 'private', 'partner-docs');
export const DOC_MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

export const DOC_KINDS = {
  aadhaarFront: { label: 'Aadhaar card (front)', required: true, pdf: true },
  aadhaarBack: { label: 'Aadhaar card (back)', required: false, pdf: true },
  selfie: { label: 'Photo of the partner', required: true, pdf: false },
  pan: { label: 'PAN card', required: false, pdf: true }
};

const safeId = (id) => /^[A-Za-z0-9_-]{6,40}$/.test(String(id || ''));

export function saveDoc(partnerId, kind, file) {
  if (!safeId(partnerId) || !DOC_KINDS[kind]) throw Object.assign(new Error('Invalid document'), { status: 400 });
  const type = sniff(file.buffer);
  if (!type || !ALLOWED.has(type.mime) || (type.mime === 'application/pdf' && !DOC_KINDS[kind].pdf)) {
    throw Object.assign(new Error(DOC_KINDS[kind].pdf ? 'Upload a photo (JPG, PNG) or a PDF.' : 'Upload a photo (JPG or PNG).'), { status: 400, field: kind });
  }
  const dir = path.join(DOCS_DIR, partnerId);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const id = nanoid(16);
  const filename = `${id}.${type.ext}`;
  fs.writeFileSync(path.join(dir, filename), file.buffer, { mode: 0o600 });
  return {
    id, kind, file: filename, mime: type.mime, size: file.buffer.length,
    sha256: crypto.createHash('sha256').update(file.buffer).digest('hex'), uploadedAt: new Date().toISOString()
  };
}

export function docPath(partnerId, doc) {
  if (!safeId(partnerId) || !doc || !/^[A-Za-z0-9_-]+\.(jpg|png|webp|pdf)$/.test(doc.file || '')) return null;
  const f = path.join(DOCS_DIR, partnerId, doc.file);
  return fs.existsSync(f) ? f : null;
}

export function deleteDocs(partnerId) {
  if (!safeId(partnerId)) return;
  fs.rmSync(path.join(DOCS_DIR, partnerId), { recursive: true, force: true });
}
