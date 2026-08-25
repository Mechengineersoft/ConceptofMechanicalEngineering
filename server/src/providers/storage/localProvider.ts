import fs from "node:fs";
import path from "node:path";
import type { StorageProvider } from "./types.js";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Image optimization is optional and degrades gracefully: if the `sharp`
// package isn't installed yet, uploads are just saved as-is. Run
// `npm install sharp` in server/ to enable automatic resizing/WebP output.
async function tryOptimizeImage(buffer: Buffer, mimeType: string): Promise<{ buffer: Buffer; mimeType: string; ext: string } | null> {
  if (!mimeType.startsWith("image/") || mimeType === "image/svg+xml") return null;
  try {
    const sharpModule = await import("sharp").catch(() => null);
    if (!sharpModule) return null;
    const sharp = sharpModule.default;
    const optimized = await sharp(buffer)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    return { buffer: optimized, mimeType: "image/webp", ext: "webp" };
  } catch (err) {
    console.warn("[storage] Image optimization skipped (sharp not available or failed):", (err as Error).message);
    return null;
  }
}

export const localStorageProvider: StorageProvider = {
  name: "local-disk-demo",
  async save(file) {
    const optimized = await tryOptimizeImage(file.buffer, file.mimeType);
    const bufferToSave = optimized?.buffer ?? file.buffer;
    const mimeType = optimized?.mimeType ?? file.mimeType;
    const baseName = file.originalName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const ext = optimized?.ext ?? (file.originalName.split(".").pop() || "bin");
    const safeName = `${Date.now()}-${baseName}.${ext}`;
    const fullPath = path.join(UPLOAD_DIR, safeName);
    fs.writeFileSync(fullPath, bufferToSave);
    return {
      url: `/uploads/${safeName}`,
      filename: safeName,
      size: bufferToSave.length,
      mimeType,
    };
  },
};
