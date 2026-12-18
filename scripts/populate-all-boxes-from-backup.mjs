import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const backupRoot = 'C:/Users/kshit/OneDrive/Desktop/website backup/website backup/image/catalog';
const publicRoot = path.resolve('public/images/products');
const cataloguePath = path.resolve('lib/products/scraped-catalogue.json');

const catalogue = JSON.parse(fs.readFileSync(cataloguePath, 'utf8'));

// Exact verified mapping from 41 boxes -> backup folders (2pack already done & skipped)
const BOX_FOLDER_MAP = {
  'the-sambalpur-layover-duffle-bag': 'THE SAMBALPUR LAYOVER DUFFLE BAG',
  '2unfold-laptop-bag-the-cobbleroad': '2 UNFOLD LAPTO BAG',
  'the-leather-tote-bag': 'THE INAPPRECIABLE LEATHER TOTE BAG',
  '2face-backpack-tan': '2FACE BACKPACK',
  'the-classic-leather-tote-bag': 'THE CLASSIC LEATHER ZIPPER TOTE BAG',
  'the-drona-leather-backpack': 'THE DRONA LEATHER BAG',
  'the-fanny-pack-leather-coal': 'THE FANNY PACK LEATHER',
  'the-fanny-pack-leather': 'THE FANNY PACK LEATHER',
  'waist-bag-leather': 'THE HIPSTER WAIST BUMBAG',
  'leather-duffle-bag-with-shoe-compartment-black': 'LEATHER DUFFLE BAG WITH SHOE COMPARTMENT',
  'the-cobbleroad-leather-duffle-bag': 'WEEKENDER DUFFLE BAG',
  'the-legendary-bhisma-leather-roll-top-bag': null, // empty in backup; fallback to existing public 01.png
  'leather-camera-bag-nomad': 'NOMAD CAMERA BAG',
  'leather-backpack-travel-backpack-riviera': 'RIVIERA BACKPACK',
  'the-wanderer-backpack-leather-coal': 'THE WANDERER',
  'the-wayfarer-leather-backpack': 'THE WAYFARER BACKPACK LEATHER',
  'the-ek-lavya-leather-laptop-sleeve': 'THE EK LAVAYA LEATHER LAPTOP SLEEVE',
  'the-leather-classic-old-school-rucksack-heritage': 'OLD SCHOOL RUCKSACK',
  'leather-dslr-camera-box': 'LEATHER DSLR CAMERA BOX',
  'the-slugger-leather-backpack': 'THE SLUGGER BACKPACK',
  'leather-messenger-bag': 'VINTAGE COURIER BAG',
  'leather-gym-bag-casual': 'THE OVERNIGHT TRAVEL  BAG',
  'leather-gym-bag-barrel': 'THE BARREL GYM BAG',
  'leather-jewellery-box-accessories': 'LEATHER JEWELLERY BOX',
  'the-leather-wine-case-wine-tote-bag': null, // empty in backup; fallback to existing public 01.png
  'the-leather-wine-case-tote-bag': 'THE MADYA LEATHER WINE CASE',
  'leather-watch-case-coal': 'leather watch case',
  'leather-watch-case': 'leather watch case',
  'leather-watch-case-walnut': 'leather watch case',
  'leather-wallet-bifold-the-cobbleroad': 'THE ORIGINAL LEATHER BIFOLD WALLET',
  'the-leather-3-ring-binder-with-pencil': null, // empty in backup; fallback to existing public 01.png
  'the-leather-box-card-case': 'THE NEW LEATHER BOX CARD CASE',
  'the-leather-bifold-wallet': 'THE OLD CLASSIC LEATHER BIFOLD WALLET',
  'the-leather-bifold-wallet-heritage': 'THE ESSENTIAL CLASSIC WALLET',
  'the-ultra-slim-leather-card-holder': 'THE ULTRA SLIM LEATHER CARD HOLDER',
  'the-leather-tobacco-wallet-pouch-the-cobbleroad': 'LEATHER HOLSTER',
  'the-handroll-tube-joint-case-leather': 'THE HANDROLL TUBE',
  'leather-mask-holder': 'THE GARUD LEATHER MASK HOLDER',
  'leather-neckband-holder': 'LEATHER NECK HOLDER',
  'the-nomad-backpack-leather-camera-coal': 'NOMAD CAMERA BAG',
  'the-ashwathama-briefcase': 'THE ASHWATHAMA',
};

// Explicit colour-separated file subsets for shared multi-colour backup folders
const EXPLICIT_FILES = {
  'the-fanny-pack-leather': ['Untitled-2.png', 'Untitled-5.png', 'Untitled-10.png', 'Untitled-8.png', 'Untitled-3.png'],
  'the-fanny-pack-leather-coal': ['Untitled-1.png', 'Untitled-9.png', 'Untitled-11.png', 'Untitled-12.png', 'Untitled-15.png'],
  'leather-watch-case': ['Untitled-1.png', 'Untitled-2.png', 'Untitled-3.png', 'Untitled-5.png'],
  'leather-watch-case-walnut': ['Untitled-7.png', 'Untitled-8.png', 'Untitled-10.png'],
  'leather-watch-case-coal': ['Untitled-6.png', 'Untitled-9.png', 'Untitled-11.png', 'Untitled-12.png', 'Untitled-13.png'],
  'leather-camera-bag-nomad': ['Untitled-5.png', 'Untitled-4.png', 'Untitled-6.png', 'Untitled-1.png', 'Untitled-2.png'],
  'the-nomad-backpack-leather-camera-coal': ['Untitled-13.png', 'Untitled-15.png', 'Untitled-16.png', 'Untitled-17.png', 'Untitled-19.png'],
};

function collectImagesFromDir(dirPath) {
  const results = [];
  function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(png|jpg|jpeg|webp)$/i.test(e.name)) results.push(full);
    }
  }
  walk(dirPath);
  return results.sort((a, b) => path.basename(a).localeCompare(path.basename(b), undefined, { numeric: true }));
}

async function analyzeImage(filePath) {
  const { data, info } = await sharp(filePath).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let whiteOrTrans = 0, trans = 0, total = 0;

  for (let y = 0; y < height; y += 6) {
    for (let x = 0; x < width; x += 6) {
      if (x < 16 || x > width - 16 || y < 16 || y > height - 16) {
        const i = (y * width + x) * channels;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const a = channels === 4 ? data[i + 3] : 255;
        total++;
        if (a < 25) trans++;
        if (a < 25 || (r > 236 && g > 236 && b > 236)) whiteOrTrans++;
      }
    }
  }
  return {
    filePath,
    width,
    height,
    channels,
    borderWhitePct: total ? Math.round((whiteOrTrans / total) * 100) : 0,
    transPct: total ? Math.round((trans / total) * 100) : 0,
  };
}

async function createTransparentCover(inputPath, outPath) {
  const { data, info } = await sharp(inputPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const channels = 4;

  // BFS flood fill external white / already-transparent background
  const isBg = new Uint8Array(width * height);
  const queue = [];

  const isBgPixel = (x, y) => {
    const i = (y * width + x) * 4;
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 25) return true;
    return r > 236 && g > 236 && b > 236;
  };

  for (let x = 0; x < width; x++) {
    if (isBgPixel(x, 0)) { isBg[x] = 1; queue.push(x, 0); }
    if (isBgPixel(x, height - 1)) { isBg[(height - 1) * width + x] = 1; queue.push(x, height - 1); }
  }
  for (let y = 0; y < height; y++) {
    if (isBgPixel(0, y)) { isBg[y * width] = 1; queue.push(0, y); }
    if (isBgPixel(width - 1, y)) { isBg[y * width + (width - 1)] = 1; queue.push(width - 1, y); }
  }

  let head = 0;
  while (head < queue.length) {
    const cx = queue[head++];
    const cy = queue[head++];
    if (cx + 1 < width && !isBg[cy * width + cx + 1] && isBgPixel(cx + 1, cy)) { isBg[cy * width + cx + 1] = 1; queue.push(cx + 1, cy); }
    if (cx - 1 >= 0 && !isBg[cy * width + cx - 1] && isBgPixel(cx - 1, cy)) { isBg[cy * width + cx - 1] = 1; queue.push(cx - 1, cy); }
    if (cy + 1 < height && !isBg[(cy + 1) * width + cx] && isBgPixel(cx, cy + 1)) { isBg[(cy + 1) * width + cx] = 1; queue.push(cx, cy + 1); }
    if (cy - 1 >= 0 && !isBg[(cy - 1) * width + cx] && isBgPixel(cx, cy - 1)) { isBg[(cy - 1) * width + cx] = 1; queue.push(cx, cy - 1); }
  }

  const rgba = Buffer.from(data);
  let minX = width, maxX = 0, minY = height, maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pIdx = y * width + x;
      const i = pIdx * 4;
      if (isBg[pIdx]) {
        const minVal = Math.min(rgba[i], rgba[i + 1], rgba[i + 2]);
        if (rgba[i + 3] < 25 || minVal >= 248) {
          rgba[i + 3] = 0;
        } else {
          const fade = Math.round(((248 - minVal) / 12) * rgba[i + 3]);
          rgba[i + 3] = Math.max(0, Math.min(255, fade));
        }
      }
      if (rgba[i + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Check if flood-fill succeeded in isolating a subject cleanly (> 10px dimensions)
  const bgRatio = queue.length / 2 / (width * height);
  if (minX >= maxX || minY >= maxY || bgRatio < 0.05) {
    // Lifestyle / full-bleed photo without white studio backdrop — save directly without corrupting borders
    await sharp(inputPath).png({ compressionLevel: 9 }).toFile(outPath);
    return { strippedBg: false, size: `${width}x${height}` };
  }

  const bagW = maxX - minX + 1;
  const bagH = maxY - minY + 1;
  const side = Math.max(bagW, bagH);
  const pad = Math.round(side * 0.08);
  const canvasSize = side + pad * 2;

  const subjectPng = await sharp(rgba, { raw: { width, height, channels } })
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
        input: subjectPng,
        left: Math.round((canvasSize - bagW) / 2),
        top: Math.round((canvasSize - bagH) / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toFile(outPath);

  return { strippedBg: true, size: `${canvasSize}x${canvasSize}` };
}

async function run() {
  const report = [];

  for (const item of catalogue) {
    const slug = item.slug;
    if (slug === '2pack-laptop-bag-convertible') {
      report.push({ slug, status: 'preserved_custom', count: item.gallery.length });
      continue;
    }

    const folderName = BOX_FOLDER_MAP[slug];
    const destDir = path.join(publicRoot, slug);
    fs.mkdirSync(destDir, { recursive: true });

    let candidatePaths = [];

    if (folderName) {
      const folderAbs = path.join(backupRoot, folderName);
      if (EXPLICIT_FILES[slug]) {
        candidatePaths = EXPLICIT_FILES[slug]
          .map((f) => path.join(folderAbs, f))
          .filter((p) => fs.existsSync(p));
      } else {
        candidatePaths = collectImagesFromDir(folderAbs);
      }
    }

    // Handle the 3 boxes whose backup folders were empty -> fall back to existing public 01.png
    if (candidatePaths.length === 0) {
      const existingFallback = path.join(destDir, `${slug}-01.png`);
      if (fs.existsSync(existingFallback)) {
        candidatePaths = [existingFallback];
      }
    }

    if (candidatePaths.length === 0) {
      report.push({ slug, status: 'MISSING_ALL', count: 0 });
      continue;
    }

    // Analyze all candidate images so we pick best cutout cover + up to 4 views
    const analyzed = [];
    for (const cp of candidatePaths) {
      try {
        analyzed.push(await analyzeImage(cp));
      } catch (e) {
        console.warn(`Failed analyzing ${cp}: ${e.message}`);
      }
    }

    // Prefer transparent or >= 80% white-border studio image for cover
    const cutouts = analyzed.filter((a) => a.transPct >= 20 || a.borderWhitePct >= 80);
    const nonCutouts = analyzed.filter((a) => !(a.transPct >= 20 || a.borderWhitePct >= 80));

    const coverCandidate = cutouts[0] || analyzed[0];
    const remaining = analyzed.filter((a) => a.filePath !== coverCandidate.filePath);

    // For views 1..4: mix lifestyle shots first + secondary angles, capped at 4
    const lifestyleFirst = [
      ...remaining.filter((a) => a.borderWhitePct < 80),
      ...remaining.filter((a) => a.borderWhitePct >= 80),
    ];
    const selectedViews = lifestyleFirst.slice(0, 4);

    // Save Cover
    const coverRel = `/images/products/${slug}/${slug}-cover.png`;
    const coverAbs = path.join(destDir, `${slug}-cover.png`);
    const coverRes = await createTransparentCover(coverCandidate.filePath, coverAbs);

    // Save up to 4 Views
    const viewRels = [];
    for (let i = 0; i < selectedViews.length; i++) {
      const viewFile = `${slug}-view-0${i + 1}.jpg`;
      const viewRel = `/images/products/${slug}/${viewFile}`;
      const viewAbs = path.join(destDir, viewFile);
      await sharp(selectedViews[i].filePath)
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 92 })
        .toFile(viewAbs);
      viewRels.push(viewRel);
    }

    item.primaryImage = coverRel;
    item.gallery = [coverRel, ...viewRels];

    report.push({
      slug,
      folder: folderName || 'public-fallback',
      coverCutout: coverRes.strippedBg,
      coverSize: coverRes.size,
      views: viewRels.length,
      total: item.gallery.length,
    });
  }

  fs.writeFileSync(cataloguePath, JSON.stringify(catalogue, null, 2) + '\n', 'utf8');
  console.log('✓ Updated scraped-catalogue.json for all 42 boxes!');

  // Sync Supabase product_images + collection covers
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const sb = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: dbProds, error: dbErr } = await sb.from('products').select('id, slug');
    if (dbErr) throw dbErr;
    const { data: dbVars } = await sb.from('product_variants').select('id, product_id');
    const varByProd = Object.fromEntries((dbVars || []).map((v) => [v.product_id, v.id]));
    const prodBySlug = Object.fromEntries((dbProds || []).map((p) => [p.slug, p.id]));

    for (const item of catalogue) {
      const prodId = prodBySlug[item.slug];
      if (!prodId) continue;
      await sb.from('product_images').delete().eq('product_id', prodId);
      if (item.gallery && item.gallery.length > 0) {
        const rows = item.gallery.map((u, idx) => ({
          product_id: prodId,
          variant_id: idx === 0 ? (varByProd[prodId] ?? null) : null,
          url: u,
          alt: idx === 0 ? item.name : `${item.name} — View ${idx}`,
          sort_order: idx + 1,
          is_primary: idx === 0,
          status: 'approved',
        }));
        const { error: insErr } = await sb.from('product_images').insert(rows);
        if (insErr) throw new Error(`Supabase insert failed for ${item.slug}: ${insErr.message}`);
      }
    }

    // Update core 4 collection covers
    const collCovers = {
      'work-bags': '/images/products/2pack-laptop-bag-convertible/2pack-laptop-bag-convertible-cover.png',
      'everyday-bags': '/images/products/the-classic-leather-tote-bag/the-classic-leather-tote-bag-cover.png',
      'travel-essentials': '/images/products/the-cobbleroad-leather-duffle-bag/the-cobbleroad-leather-duffle-bag-cover.png',
      'small-leather-goods': '/images/products/the-leather-bifold-wallet/the-leather-bifold-wallet-cover.png',
    };
    for (const [cSlug, cImg] of Object.entries(collCovers)) {
      await sb.from('collections').update({ image_url: cImg }).eq('slug', cSlug);
    }
    console.log('✓ Updated Supabase product_images and collection covers!');
  }

  console.log('\n=== SUMMARY REPORT ===');
  console.log(JSON.stringify(report, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
