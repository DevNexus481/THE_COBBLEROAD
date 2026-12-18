import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

/**
 * Reusable 1-command uploader for any of the 42 product boxes.
 * Usage:
 *   node --env-file=.env.local scripts/upload-product-photos.mjs <slug-or-url> <coverPath> <view1> <view2> <view3> <view4>
 */
const [, , rawTarget, coverInput, ...viewInputs] = process.argv;

if (!rawTarget || !coverInput || viewInputs.length !== 4) {
  console.error('Usage: node --env-file=.env.local scripts/upload-product-photos.mjs <slug-or-url> <cover> <view1> <view2> <view3> <view4>');
  process.exit(1);
}

function resolveSlug(target) {
  const clean = target.trim();
  if (clean.includes('product_id=120')) return 'the-ashwathama-briefcase';
  if (clean.includes('product_id=97')) return 'the-nomad-backpack-leather-camera-coal';
  const withoutOrigin = clean.replace(/^https?:\/\/[^/]+/i, '').split('?')[0].replace(/\/+$/, '');
  const lastSeg = withoutOrigin.split('/').filter(Boolean).pop() || clean;
  return lastSeg.toLowerCase();
}

const slug = resolveSlug(rawTarget);
const cataloguePath = path.resolve('lib/products/scraped-catalogue.json');
const catalogue = JSON.parse(fs.readFileSync(cataloguePath, 'utf8'));
const item = catalogue.find((p) => p.slug === slug);

if (!item) {
  console.error(`Product box not found in scraped-catalogue.json for slug: "${slug}"`);
  process.exit(1);
}

const targetDir = path.resolve('public/images/products', slug);
fs.mkdirSync(targetDir, { recursive: true });

async function buildTransparentCover(inputPath, outPath) {
  const img = sharp(inputPath);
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
    if (isWhiteBg(x, 0)) { isBg[x] = 1; queue.push(x, 0); }
    if (isWhiteBg(x, height - 1)) { isBg[(height - 1) * width + x] = 1; queue.push(x, height - 1); }
  }
  for (let y = 0; y < height; y++) {
    if (isWhiteBg(0, y)) { isBg[y * width] = 1; queue.push(0, y); }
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
        alpha = minVal >= 250 ? 0 : Math.round(((250 - minVal) / 12) * 255);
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

  // Fallback if photo doesn't have white border
  if (minX >= maxX || minY >= maxY) {
    await sharp(inputPath).png({ compressionLevel: 9 }).toFile(outPath);
    return;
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

  await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: bagPngBuffer,
        left: Math.round((canvasSize - bagW) / 2),
        top: Math.round((canvasSize - bagH) / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toFile(outPath);
}

async function run() {
  const coverRel = `/images/products/${slug}/${slug}-cover.png`;
  const coverAbs = path.join(targetDir, `${slug}-cover.png`);
  await buildTransparentCover(coverInput, coverAbs);
  console.log(`✓ Saved transparent cover: ${coverRel}`);

  const viewRels = [];
  for (let i = 0; i < viewInputs.length; i++) {
    const viewName = `${slug}-view-0${i + 1}.jpg`;
    const viewRel = `/images/products/${slug}/${viewName}`;
    const viewAbs = path.join(targetDir, viewName);
    await sharp(viewInputs[i]).jpeg({ quality: 95 }).toFile(viewAbs);
    viewRels.push(viewRel);
    console.log(`✓ Saved view ${i + 1}: ${viewRel}`);
  }

  // Update local scraped-catalogue.json
  item.primaryImage = coverRel;
  item.gallery = [coverRel, ...viewRels];
  fs.writeFileSync(cataloguePath, JSON.stringify(catalogue, null, 2) + '\n', 'utf8');
  console.log('✓ Updated lib/products/scraped-catalogue.json');

  // Update Supabase product_images
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const sb = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: prod } = await sb.from('products').select('id').eq('slug', slug).single();
    if (!prod) throw new Error(`Product ${slug} not found in Supabase`);

    const { data: variant } = await sb.from('product_variants').select('id').eq('product_id', prod.id).limit(1).maybeSingle();
    await sb.from('product_images').delete().eq('product_id', prod.id);

    const rows = item.gallery.map((u, idx) => ({
      product_id: prod.id,
      variant_id: idx === 0 ? (variant?.id ?? null) : null,
      url: u,
      alt: idx === 0 ? item.name : `${item.name} — View ${idx}`,
      sort_order: idx + 1,
      is_primary: idx === 0,
      status: 'approved',
    }));
    const { error: insErr } = await sb.from('product_images').insert(rows);
    if (insErr) throw insErr;
    console.log('✓ Updated Supabase product_images');
  }

  const filled = catalogue.filter((p) => p.primaryImage && p.primaryImage.trim() !== '').length;
  console.log(`Progress: ${filled} / ${catalogue.length} boxes filled!`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
