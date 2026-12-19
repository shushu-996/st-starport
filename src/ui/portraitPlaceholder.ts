// A character without a portrait may still be a perfectly valid, renamed PNG.
// Compare the displayed thumbnail (including cached WebP blobs) with the host
// placeholder at a tiny fixed size. Never fetch or store an original portrait.
const references = new WeakMap<Document, Promise<Uint8ClampedArray | undefined>>();
const width = 20;
const height = 30;

function sample(img: HTMLImageElement) {
  if (!img.naturalWidth || !img.naturalHeight || Math.abs(img.naturalWidth / img.naturalHeight - width / height) > .025) return;
  const canvas = img.ownerDocument.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  try {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height).data;
  } catch { return; } // Keep cross-origin avatars intact.
}

function reference(doc: Document) {
  let task = references.get(doc);
  if (!task) {
    const img = doc.createElement('img');
    img.src = '/img/ai4.png';
    task = img.decode().then(() => sample(img)).catch(() => undefined);
    references.set(doc, task);
  }
  return task;
}

export function matchesPlaceholder(pixels: Uint8ClampedArray, original: Uint8ClampedArray) {
  if (pixels.length !== width * height * 4 || original.length !== pixels.length) return false;
  let total = 0;
  for (let i = 0; i < pixels.length; i++) {
    const delta = Math.abs(pixels[i] - original[i]);
    // Allow small differences introduced by JPEG thumbnails and saved WebP.
    if (delta > 55) return false;
    total += delta;
  }
  return total <= pixels.length * 5;
}

export async function markPortrait(img: HTMLImageElement, failed = false) {
  img.removeAttribute('data-stn-placeholder');
  if (getComputedStyle(img).getPropertyValue('--stn-detect-placeholder').trim() !== 'on') return;
  const src = img.currentSrc || img.src;
  if (failed || !img.getAttribute('src') || /\/img\/(?:ai4|five)\.png(?:[?#]|$)/i.test(src)) {
    img.setAttribute('data-stn-placeholder', '');
    return;
  }
  const pixels = sample(img);
  if (!pixels) return;
  const original = await reference(img.ownerDocument);
  if (img.isConnected && (img.currentSrc || img.src) === src && original && matchesPlaceholder(pixels, original)) {
    img.setAttribute('data-stn-placeholder', '');
  }
}
