import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const uploads = {
  cover: 'C:/Users/kshit/.gemini/antigravity/brain/a7f9acbf-1df4-4057-88ef-3da144273680/.user_uploaded/media_1795598012966_94950b23.jpg',
  view1: 'C:/Users/kshit/.gemini/antigravity/brain/a7f9acbf-1df4-4057-88ef-3da144273680/.user_uploaded/media_1795598012983_4ff3e90d.jpg',
  view2: 'C:/Users/kshit/.gemini/antigravity/brain/a7f9acbf-1df4-4057-88ef-3da144273680/.user_uploaded/media_1795598013055_b36e7fb9.jpg',
  view3: 'C:/Users/kshit/.gemini/antigravity/brain/a7f9acbf-1df4-4057-88ef-3da144273680/.user_uploaded/media_1795598030838_66ce1f37.jpg',
  view4: 'C:/Users/kshit/.gemini/antigravity/brain/a7f9acbf-1df4-4057-88ef-3da144273680/.user_uploaded/media_1795598065619_95a8a09b.jpg'
};

const targetDir = 'C:/Users/kshit/OneDrive/Desktop/cobleroad-doom/public/images/products/2pack-laptop-bag-convertible';
fs.mkdirSync(targetDir, { recursive: true });

async function processAll() {
  console.log('--- 1. Processing Cover (Transparent Background Cutout) ---');
  const img = sharp(uploads.cover);
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const isBg = new Uint8Array(width * height);
  const queue = [];

  const isWhiteBg = (x, y) => {
    const idx = (y * width + x) * channels;
    const r = data[idx], g = data[idx + 1], b = data[idx + 2];
    return r > 238 && g > 238 && b > 238;
  };

  for (let x = 0; x < width; x++) {
    if (isWhiteBg(x, 0)) { isBg[0 * width + x] = 1; queue.push(x, 0); }
    if (isWhiteBg(x, height - 1)) { isBg[(height - 1) * width + x] = 1; queue.push(x, height - 1); }
  }
  for (let y = 0; y < height; y++) {
    if (isWhiteBg(0, y)) { isBg[y * width + 0] = 1; queue.push(0, y); }
    if (isWhiteBg(width - 1, y)) { isBg[y * width + (width - 1)] = 1; queue.push(width - 1, y); }
  }

  let head = 0;
  while (head < queue.length) {
    const cx = queue[head++];
    const cy = queue[head++];
    const neighbors = [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]];
    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nIdx = ny * width + nx;
        if (!isBg[nIdx] && isWhiteBg(nx, ny)) {
          isBg[nIdx] = 1;
          queue.push(nx, ny);
        }
      }
    }
  }

  const rgba = Buffer.alloc(width * height * 4);
  let minX = width, maxX = 0, minY = height, maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const srcIdx = (y * width + x) * channels;
      const dstIdx = (y * width + x) * 4;
      const r = data[srcIdx], g = data[srcIdx + 1], b = data[srcIdx + 2];
      const pIdx = y * width + x;
      let alpha = 255;

      if (isBg[pIdx]) {
        const minVal = Math.min(r, g, b);
        if (minVal >= 250) {
          alpha = 0;
        } else {
          alpha = Math.round(((250 - minVal) / 12) * 255);
        }
      }

      rgba[dstIdx] = r;
      rgba[dstIdx + 1] = g;
      rgba[dstIdx + 2] = b;
      rgba[dstIdx + 3] = alpha;

      if (alpha > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const bagW = maxX - minX + 1;
  const bagH = maxY - minY + 1;
  const side = Math.max(bagW, bagH);
  const pad = Math.round(side * 0.08);
  const canvasSize = side + pad * 2;

  const bagPngBuffer = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .extract({ left: minX, top: minY, width: bagW, height: bagH })
    .png()
    .toBuffer();

  const coverPath = path.join(targetDir, '2pack-laptop-bag-convertible-cover.png');
  await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
  .composite([
    {
      input: bagPngBuffer,
      left: Math.round((canvasSize - bagW) / 2),
      top: Math.round((canvasSize - bagH) / 2)
    }
  ])
  .png({ compressionLevel: 9 })
  .toFile(coverPath);

  console.log(`✓ Saved transparent cover: ${coverPath} (${canvasSize}x${canvasSize})`);

  // --- 2. Copy and optimize 4 Gallery Views ---
  const views = [
    { key: 'view1', name: '2pack-laptop-bag-convertible-view-01.jpg' },
    { key: 'view2', name: '2pack-laptop-bag-convertible-view-02.jpg' },
    { key: 'view3', name: '2pack-laptop-bag-convertible-view-03.jpg' },
    { key: 'view4', name: '2pack-laptop-bag-convertible-view-04.jpg' }
  ];

  for (const v of views) {
    const outViewPath = path.join(targetDir, v.name);
    await sharp(uploads[v.key])
      .jpeg({ quality: 95 })
      .toFile(outViewPath);
    console.log(`✓ Saved gallery view: ${outViewPath}`);
  }

  console.log('--- All 5 images processed successfully! ---');
}

processAll().catch(console.error);
