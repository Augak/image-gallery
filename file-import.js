"use strict";

async function saveImageFiles(files, save) {
  const images = [...files].filter(file => file && typeof file.type === "string" && file.type.startsWith("image/"));
  let added = 0;
  for (const file of images) {
    try {
      await save(file);
      added++;
    } catch (_) {
      return { added, total: images.length, failed: true };
    }
  }
  return { added, total: images.length, failed: false };
}

const GalleryFileImport = { saveImageFiles };
if (typeof module !== "undefined" && module.exports) module.exports = GalleryFileImport;
if (typeof window !== "undefined") window.GalleryFileImport = GalleryFileImport;
