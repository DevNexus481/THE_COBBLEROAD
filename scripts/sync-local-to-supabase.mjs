import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const scraped = JSON.parse(fs.readFileSync('lib/products/scraped-catalogue.json', 'utf8'));

function deriveColour(item) {
  const s = `${item.slug} ${item.name}`.toLowerCase();
  const colour = s.includes('black') || s.includes('coal') || s.includes('obsidian')
    ? 'Black'
    : s.includes('walnut') || s.includes('chocolate') || s.includes('espresso') || s.includes('brown')
      ? 'Espresso'
      : s.includes('tan') || s.includes('sand')
        ? 'Tan'
        : 'Cognac';

  const colourHex = colour === 'Black'
    ? '#1F1B18'
    : colour === 'Espresso'
      ? '#2B211D'
      : colour === 'Tan'
        ? '#B5784E'
        : '#9A633F';

  return { colour, colourHex };
}

function getAllCollectionsForItem(item) {
  const set = new Set(
    [...(item.collections || []), item.category, item.subcategory].filter(Boolean)
  );

  // Map into core 4 collections as well so /collections/* is well populated
  if (set.has('wallets') || set.has('unisex-wallet') || set.has('travel-accessories') || set.has('camera-accessories') || set.has('aeiou') || set.has('bad-boy-accessories') || set.has('joint-case-tan')) {
    set.add('small-leather-goods');
  }
  if (set.has('luggage-weekender') || set.has('lifestyle-and-travel')) {
    set.add('travel-essentials');
  }
  if (set.has('hand-held-bag') || set.has('work-bags')) {
    set.add('work-bags');
  }
  if (set.has('bagpack') || set.has('messenger-bags') || set.has('camera-bag')) {
    set.add('everyday-bags');
  }
  if (!set.has('work-bags') && !set.has('everyday-bags') && !set.has('travel-essentials') && !set.has('small-leather-goods')) {
    set.add('everyday-bags');
  }

  return [...set];
}

const COLLECTION_DEFS = [
  // Core 4 Storefront Collections (sort_order 1..4)
  {
    slug: 'work-bags',
    name: 'Work Bags',
    description: 'Structured leather bags designed for the modern professional.',
    image_url: '/images/products/2pack-laptop-bag-convertible/2pack-laptop-bag-convertible-cover.png',
    sort_order: 1,
  },
  {
    slug: 'everyday-bags',
    name: 'Everyday Bags',
    description: 'Versatile leather companions for daily life.',
    image_url: null,
    sort_order: 2,
  },
  {
    slug: 'travel-essentials',
    name: 'Travel Essentials',
    description: 'Travel with intention. Leather built for the journey.',
    image_url: null,
    sort_order: 3,
  },
  {
    slug: 'small-leather-goods',
    name: 'Small Leather Goods',
    description: 'Wallets, cases, sleeves, and everyday carry crafted in full-grain leather.',
    image_url: null,
    sort_order: 4,
  },
  // Category & Subcategory Collections (sort_order >= 10)
  { slug: 'bags-and-luggage', name: 'Bags & Luggage', description: 'All bags, backpacks, briefcases, and luggage.', image_url: null, sort_order: 10 },
  { slug: 'bagpack', name: 'Backpacks', description: 'Leather backpacks and rucksacks.', image_url: null, sort_order: 11 },
  { slug: 'hand-held-bag', name: 'Hand-Held Bags', description: 'Briefcases, totes, and convertible laptop bags.', image_url: null, sort_order: 12 },
  { slug: 'luggage-weekender', name: 'Luggage & Weekender', description: 'Duffles and overnight travel bags.', image_url: null, sort_order: 13 },
  { slug: 'messenger-bags', name: 'Messenger Bags', description: 'Crossbody, fanny, and messenger silhouettes.', image_url: null, sort_order: 14 },
  { slug: 'wallets', name: 'Wallets & Accessories', description: 'Leather wallets and desk accessories.', image_url: null, sort_order: 15 },
  { slug: 'travel-accessories', name: 'Travel Accessories', description: 'Watch cases, wine totes, and travel organizers.', image_url: null, sort_order: 16 },
  { slug: 'unisex-wallet', name: 'Unisex Wallets', description: 'Bifold wallets and ultra-slim card holders.', image_url: null, sort_order: 17 },
  { slug: 'gear-tool', name: 'Gear & Tool', description: 'Utility carry and photography gear.', image_url: null, sort_order: 18 },
  { slug: 'camera-bag', name: 'Camera Bags', description: 'Protective leather camera backpacks and boxes.', image_url: null, sort_order: 19 },
  { slug: 'camera-accessories', name: 'Camera Accessories', description: 'Leather straps and DSLR accessories.', image_url: null, sort_order: 20 },
  { slug: 'lifestyle-and-travel', name: 'Lifestyle & Travel', description: 'Gym bags, binders, and travel lifestyle.', image_url: null, sort_order: 21 },
  { slug: 'aeiou', name: 'AEIOU', description: 'Nocturnal and rogue leather pieces.', image_url: null, sort_order: 22 },
  { slug: 'bad-boy-accessories', name: 'Bad Boy Accessories', description: 'Leather pouches and holsters.', image_url: null, sort_order: 23 },
  { slug: 'joint-case-tan', name: 'Handroll Tube Cases', description: 'Tan leather handroll tube cases.', image_url: null, sort_order: 24 },
  { slug: 'the-horeca', name: 'THE HoReCa', description: 'Hospitality & bespoke leather essentials.', image_url: null, sort_order: 25 },
  { slug: 'petcare', name: '#PETCARE', description: 'Handcrafted leather collars, leashes, and pet accessories.', image_url: null, sort_order: 26 },
];

async function run() {
  console.log('1. Clearing old cart_items & deleting old Supabase products...');
  const { error: cartErr } = await supabase.from('cart_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (cartErr) throw new Error('Failed clearing cart_items: ' + cartErr.message);

  const { error: delProdErr } = await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (delProdErr) throw new Error('Failed deleting products: ' + delProdErr.message);

  console.log('2. Upserting collections...');
  const { data: upsertedColls, error: collErr } = await supabase
    .from('collections')
    .upsert(COLLECTION_DEFS, { onConflict: 'slug' })
    .select('id, slug');
  if (collErr) throw new Error('Failed upserting collections: ' + collErr.message);

  const collMap = Object.fromEntries(upsertedColls.map(c => [c.slug, c.id]));

  console.log(`3. Inserting ${scraped.length} local products into Supabase...`);
  const baseTime = new Date('2026-12-18T12:00:00.000Z').getTime();

  for (let i = 0; i < scraped.length; i++) {
    const item = scraped[i];
    const { colour, colourHex } = deriveColour(item);
    const createdAt = new Date(baseTime - i * 1000).toISOString();

    const personalisationConfig = item.personalisable !== false ? {
      enabled: true,
      label: 'Complimentary Monogramming',
      max_chars: 3,
      allowed_pattern: '^[A-Z0-9]{1,3}$',
      styles: ['blind', 'gold', 'silver'],
      placement: {
        x_percent: 50,
        y_percent: 68,
        scale: 1.0,
        rotation_deg: 0,
        max_width_percent: 55,
      },
    } : null;

    const { data: prod, error: prodErr } = await supabase
      .from('products')
      .insert({
        slug: item.slug,
        name: item.name,
        short_description: item.shortDescription || item.description?.slice(0, 160) || '',
        description: item.description || '',
        status: 'published',
        is_featured: Boolean(item.featured),
        is_demo: false,
        material_description: item.material || 'Genuine full-grain leather',
        personalisation: personalisationConfig,
        seo_title: `${item.name} — THE COBBLEROAD`,
        seo_description: item.shortDescription || item.description?.slice(0, 160) || '',
        created_at: createdAt,
      })
      .select('id, slug')
      .single();

    if (prodErr) throw new Error(`Product insert failed (${item.slug}): ${prodErr.message}`);

    const skuBase = item.slug.replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase();
    const sku = `CBR-${skuBase}-${String(i + 1).padStart(3, '0')}`;

    const { data: variant, error: varErr } = await supabase
      .from('product_variants')
      .insert({
        product_id: prod.id,
        sku,
        colour,
        colour_hex: colourHex,
        stock_quantity: 15,
        allow_backorder: false,
        is_active: true,
        sort_order: 0,
        personalisation_enabled: item.personalisable !== false,
      })
      .select('id')
      .single();

    if (varErr) throw new Error(`Variant insert failed (${item.slug}): ${varErr.message}`);

    const { error: priceErr } = await supabase
      .from('product_prices')
      .insert({
        product_id: prod.id,
        variant_id: variant.id,
        currency: 'INR',
        amount_minor: item.priceINR || 120000,
      });

    if (priceErr) throw new Error(`Price insert failed (${item.slug}): ${priceErr.message}`);

    // Build ordered unique image list with primaryImage first
    const primaryUrl = item.primaryImage || item.gallery?.[0];
    const galleryUrls = [
      ...(primaryUrl ? [primaryUrl] : []),
      ...((item.gallery || []).filter(u => u && u !== primaryUrl)),
    ];

    if (galleryUrls.length > 0) {
      const imgRows = galleryUrls.map((imgUrl, imgIdx) => ({
        product_id: prod.id,
        variant_id: imgIdx === 0 ? variant.id : null,
        url: imgUrl,
        alt: imgIdx === 0 ? item.name : `${item.name} — View ${imgIdx + 1}`,
        sort_order: imgIdx + 1,
        is_primary: imgIdx === 0,
        status: 'approved',
      }));
      const { error: imgErr } = await supabase.from('product_images').insert(imgRows);
      if (imgErr) throw new Error(`Image insert failed (${item.slug}): ${imgErr.message}`);
    }

    const colSlugs = getAllCollectionsForItem(item).filter(s => collMap[s]);
    if (colSlugs.length > 0) {
      const pcRows = colSlugs.map(s => ({
        product_id: prod.id,
        collection_id: collMap[s],
      }));
      const { error: pcErr } = await supabase.from('product_collections').insert(pcRows);
      if (pcErr) throw new Error(`Collection link failed (${item.slug}): ${pcErr.message}`);
    }
  }

  console.log('✓ Successfully wiped old Supabase products and synced all 42 local products!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
