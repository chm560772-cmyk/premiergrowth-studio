import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { safeEqual } from "@/lib/security";

const PRIVATE_STORAGE_DIR = path.join(process.cwd(), "storage", "attachments");
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_TYPES: Record<string, { ext: string; magic?: number[] }> = {
  "image/png": { ext: ".png", magic: [0x89, 0x50, 0x4e, 0x47] },
  "image/jpeg": { ext: ".jpg", magic: [0xff, 0xd8, 0xff] },
  "image/webp": { ext: ".webp", magic: [0x52, 0x49, 0x46, 0x46] },
  "application/pdf": { ext: ".pdf", magic: [0x25, 0x50, 0x44, 0x46] },
  "text/plain": { ext: ".txt" },
};

const ATTACHMENT_SECRET = (() => {
  const s = process.env.ATTACHMENT_SIGNING_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ATTACHMENT_SIGNING_SECRET must be set in production");
  }
  return "premiergrowth_attachment_dev_secret";
})();

export function validateAttachmentBuffer(
  buffer: Buffer,
  mimeType: string,
  originalName: string
): { ok: true; ext: string; sha256: string } | { ok: false; error: string } {
  if (buffer.length === 0 || buffer.length > MAX_FILE_SIZE_BYTES) {
    return { ok: false, error: "File size must be between 1 byte and 5 MB." };
  }

  const rule = ALLOWED_TYPES[mimeType];
  if (!rule) {
    return { ok: false, error: "File type not allowed. Only PNG, JPG, WEBP, PDF, or TXT permitted." };
  }

  // Block dangerous extensions even if MIME is spoofed
  const base = path.basename(originalName).toLowerCase();
  if (/\.(exe|bat|cmd|sh|ps1|js|mjs|cjs|ts|php|py|rb|html|htm|svg|dll|msi)$/.test(base)) {
    return { ok: false, error: "Executable or script files are strictly prohibited." };
  }

  // Verify magic bytes for binary formats
  if (rule.magic) {
    for (let i = 0; i < rule.magic.length; i++) {
      if (buffer[i] !== rule.magic[i]) {
        return { ok: false, error: "File signature does not match declared MIME type." };
      }
    }
  } else if (mimeType === "text/plain") {
    // Reject PE/ELF/script headers inside txt
    const head = buffer.subarray(0, 64).toString("utf8").toLowerCase();
    if (head.includes("<script") || head.includes("<html") || buffer[0] === 0x4d && buffer[1] === 0x5a) {
      return { ok: false, error: "Disallowed content inside text file." };
    }
  }

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  return { ok: true, ext: rule.ext, sha256 };
}

export async function savePrivateAttachment(
  buffer: Buffer,
  ext: string
): Promise<string> {
  await fs.mkdir(PRIVATE_STORAGE_DIR, { recursive: true });
  const storageName = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(PRIVATE_STORAGE_DIR, path.basename(storageName));
  await fs.writeFile(fullPath, buffer);
  return storageName;
}

export async function readPrivateAttachment(storageName: string): Promise<Buffer> {
  const safeName = path.basename(storageName);
  const fullPath = path.join(PRIVATE_STORAGE_DIR, safeName);
  return fs.readFile(fullPath);
}

export function createSignedAttachmentUrl(
  attachmentId: string,
  clientId: string,
  ttlSec = 60
): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const payload = `${attachmentId}.${clientId}.${exp}`;
  const sig = crypto.createHmac("sha256", ATTACHMENT_SECRET).update(payload).digest("hex");
  return `/api/attachments/${encodeURIComponent(attachmentId)}?exp=${exp}&sig=${sig}`;
}

export function verifySignedAttachmentUrl(
  attachmentId: string,
  clientId: string,
  expStr: string | null,
  sig: string | null
): boolean {
  if (!expStr || !sig) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const payload = `${attachmentId}.${clientId}.${exp}`;
  const expectedSig = crypto.createHmac("sha256", ATTACHMENT_SECRET).update(payload).digest("hex");
  return safeEqual(sig, expectedSig);
}
