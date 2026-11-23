import fs from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const catalogueFile = path.join(projectRoot, 'lib', 'products', 'scraped-catalogue.json');
const seoRoutesFile = path.join(projectRoot, 'lib', 'navigation', 'seo-routes.ts');
const imagesBaseDir = path.join(projectRoot, 'public', 'images', 'products');

// Fallback high-res leather image to ensure zero broken images
const defaultSampleImg = '/images/products/meridian-duffle-angle.jpg';

const ALL_PRODUCTS = [
  // ─── BAGS & LUGGAGE ──────────────────────────────────────────────────────────
  {
    url: '/unisex-bag/THE-SAMBALPUR-LAYOVER-DUFFLE-BAG',
    slug: 'the-sambalpur-layover-duffle-bag',
    name: 'The Sambalpur Layover Duffle Bag',
    category: 'bags-and-luggage',
    subcategory: 'luggage-weekender',
    description: 'An executive weekender duffle handcrafted from full-grain leather, built for swift airport layovers, business escapes, and weekend journeys.',
    shortDescription: 'Executive full-grain leather weekender duffle designed for effortless travel and business escapes.',
    priceINR: 1899900,
    material: '100% Genuine Full-Grain Cowhide Leather with Solid Brass Hardware'
  },
  {
    url: '/unisex-bag/2PACK-LAPTOP-BAG-CONVERTIBLE',
    slug: '2pack-laptop-bag-convertible',
    name: '2Pack Convertible Laptop Bag',
    category: 'bags-and-luggage',
    subcategory: 'hand-held-bag',
    description: 'A versatile convertible laptop bag engineered to transition seamlessly from boardroom briefcase to commute backpack with concealed ergonomic straps.',
    shortDescription: 'Dual-purpose convertible laptop bag transforming between structured briefcase and commuter backpack.',
    priceINR: 1599900,
    material: 'Full-Grain Pull-Up Leather with Concealed Padded Straps'
  },
  {
    url: '/unisex-bag/2UNFOLD-LAPTOP-BAG-THE-COBBLEROAD',
    slug: '2unfold-laptop-bag-the-cobbleroad',
    name: '2Unfold Heritage Laptop Bag',
    category: 'bags-and-luggage',
    subcategory: 'hand-held-bag',
    description: 'Signature multi-functional briefcase and backpack handcrafted in rich vegetable-tanned leather with dedicated padded 15-inch laptop compartment.',
    shortDescription: 'Signature convertible briefcase and backpack with dedicated 15-inch padded compartment.',
    priceINR: 1699900,
    material: 'Vegetable-Tanned Heritage Leather'
  },
  {
    url: '/unisex-bag/the-leather-tote-bag',
    slug: 'the-leather-tote-bag',
    name: 'The Inappreciable Leather Tote Bag',
    category: 'bags-and-luggage',
    subcategory: 'hand-held-bag',
    description: 'A structured, spacious open-top tote crafted from supple full-grain pull-up leather designed for daily essentials, journals, and travel laptops.',
    shortDescription: 'Spacious open-top leather tote bag with reinforced handles for daily essentials.',
    priceINR: 1299900,
    material: 'Supple Full-Grain Pull-Up Leather'
  },
  {
    url: '/unisex-bag/2FACE-BACKPACK-TAN',
    slug: '2face-backpack-tan',
    name: 'The 2Face Leather Backpack Tan',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'A dual-profile heritage rucksack handcrafted in full-grain tan leather with brass hardware and adjustable padded shoulder harness.',
    shortDescription: 'Dual-profile heritage leather rucksack in rich tan with solid brass fittings.',
    priceINR: 1549900,
    material: 'Full-Grain Tan Saddle Leather'
  },
  {
    url: '/unisex-bag/THE-CLASSIC-LEATHER-TOTE-BAG',
    slug: 'the-classic-leather-tote-bag',
    name: 'The Classic Leather Tote Bag',
    category: 'bags-and-luggage',
    subcategory: 'hand-held-bag',
    description: 'An understated everyday luxury tote bag crafted with reinforced bridle leather handles and a spacious unlined suede interior.',
    shortDescription: 'Understated luxury tote with heavy-gauge bridle leather handles and suede interior.',
    priceINR: 1199900,
    material: 'Full-Grain Cowhide with English Bridle Handles'
  },
  {
    url: '/unisex-bag/THE-DRONA-LEATHER-BACKPACK',
    slug: 'the-drona-leather-backpack',
    name: 'The Drona Leather Backpack',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'A disciplined city and commuter backpack tailored with dedicated tech pockets, anti-theft rear zippered stash, and hand-burnished edge finishing.',
    shortDescription: 'Disciplined commuter rucksack with anti-theft rear stash and dedicated tech pockets.',
    priceINR: 1499900,
    material: 'Full-Grain Oil-Pull Leather'
  },
  {
    url: '/unisex-bag/THE-FANNY-PACK-LEATHER-COAL',
    slug: 'the-fanny-pack-leather-coal',
    name: 'The Fanny Pack Leather Coal',
    category: 'bags-and-luggage',
    subcategory: 'messenger-bags',
    description: 'A streamlined crossbody hip bag fashioned from deep coal-black pull-up leather with solid brass buckle hardware.',
    shortDescription: 'Streamlined crossbody hip pack in deep coal-black leather with solid brass buckle.',
    priceINR: 749900,
    material: 'Coal Black Full-Grain Leather'
  },
  {
    url: '/unisex-bag/THE-FANNY-PACK-LEATHER',
    slug: 'the-fanny-pack-leather',
    name: 'The Fanny Pack Leather Tan',
    category: 'bags-and-luggage',
    subcategory: 'messenger-bags',
    description: 'Our classic hands-free leather hip and chest sling bag handcrafted in warm saddle tan leather with an adjustable webbing strap.',
    shortDescription: 'Hands-free chest sling and hip pack in warm saddle tan leather.',
    priceINR: 749900,
    material: 'Full-Grain Saddle Tan Leather'
  },
  {
    url: '/unisex-bag/WAIST-BAG-LEATHER',
    slug: 'waist-bag-leather',
    name: 'The Urban Waist & Sling Bag',
    category: 'bags-and-luggage',
    subcategory: 'messenger-bags',
    description: 'Ergonomic modular leather waist bag featuring twin external zippered pockets and quick-release brass snap buckle.',
    shortDescription: 'Modular ergonomic leather waist and shoulder bag with quick-release brass clasp.',
    priceINR: 699900,
    material: 'Full-Grain Vegetable-Tanned Leather'
  },
  {
    url: '/unisex-bag/LEATHER-DUFFLE-BAG-WITH-SHOE-COMPARTMENT-BLACK',
    slug: 'leather-duffle-bag-with-shoe-compartment-black',
    name: 'Leather Duffle Bag With Shoe Compartment Black',
    category: 'bags-and-luggage',
    subcategory: 'luggage-weekender',
    description: 'Spacious gym and travel holdall featuring a separate ventilated shoe compartment, heavy-duty YKK brass zippers, and detachable shoulder strap.',
    shortDescription: 'Travel holdall featuring dedicated separate ventilated shoe compartment in black leather.',
    priceINR: 1999900,
    material: 'Heavy-Duty Full-Grain Leather & Breathable Shoe Pod'
  },
  {
    url: '/unisex-bag/the-cobbleroad-leather-duffle-bag',
    slug: 'the-cobbleroad-leather-duffle-bag',
    name: 'The Cobbleroad Heritage Duffle Bag',
    category: 'bags-and-luggage',
    subcategory: 'luggage-weekender',
    description: 'The definitive full-grain leather weekender duffle engineered to age with distinct character through decades of globetrotting.',
    shortDescription: 'Definitive full-grain weekender duffle engineered for lifetime globetrotting.',
    priceINR: 1849900,
    material: 'Signature Full-Grain Leather'
  },
  {
    url: '/unisex-bag/THE-LEGENDARY-BHISMA-LEATHER-ROLL-TOP-BAG',
    slug: 'the-legendary-bhisma-leather-roll-top-bag',
    name: 'The Legendary Bhisma Leather Roll-Top Bag',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'An expandable roll-top expedition backpack handcrafted from thick oil-pull leather, built to withstand torrential commutes and rugged journeys.',
    shortDescription: 'Expandable roll-top expedition backpack built from indestructible oil-pull leather.',
    priceINR: 1999900,
    material: 'Heavy-Gauge Oil-Pull Leather with Solid Brass G-Hooks'
  },
  {
    url: '/unisex-bag/LEATHER-CAMERA-BAG-NOMAD',
    slug: 'leather-camera-bag-nomad',
    name: 'The Nomad Leather Camera Bag',
    category: 'gear-tool',
    subcategory: 'camera-bag',
    description: 'Padded shock-absorbing modular leather camera bag tailored for DSLR bodies, zoom lenses, filters, and field accessories.',
    shortDescription: 'Padded modular leather field camera bag for DSLR bodies and prime lenses.',
    priceINR: 1699900,
    material: 'Full-Grain Weather-Treated Leather with High-Density Foam Inserts'
  },
  {
    url: '/unisex-bag/LEATHER-BACKPACK-TRAVEL-BACKPACK-RIVIERA',
    slug: 'leather-backpack-travel-backpack-riviera',
    name: 'The Riviera Travel Leather Backpack',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'A classic European-inspired weekend travel rucksack featuring twin cargo side pockets, top drawstring closure, and leather rain flap.',
    shortDescription: 'Classic continental travel rucksack with twin side cargo pockets and drawstring leather cinch.',
    priceINR: 1749900,
    material: 'Full-Grain Pull-Up Leather'
  },
  {
    url: '/unisex-bag/THE-WANDERER-BACKPACK-LEATHER-COAL',
    slug: 'the-wanderer-backpack-leather-coal',
    name: 'The Wanderer Backpack Leather Coal',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'Minimalist obsidian black leather rucksack engineered with ergonomic mesh back airflow panels and internal tech organizers.',
    shortDescription: 'Minimalist coal-black rucksack with airflow back panels and tech organizers.',
    priceINR: 1599900,
    material: 'Obsidian Black Full-Grain Cowhide'
  },
  {
    url: '/unisex-bag/THE-WAYFARER-LEATHER-BACKPACK',
    slug: 'the-wayfarer-leather-backpack',
    name: 'The Wayfarer Leather Backpack',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'A relaxed silhouette commuter backpack tailored in antique pull-up leather, featuring dual quick-access front pouches.',
    shortDescription: 'Relaxed silhouette commuter backpack with twin quick-access front pouches.',
    priceINR: 1499900,
    material: 'Antique Pull-Up Leather'
  },
  {
    url: '/unisex-bag/THE-EK-LAVYA-LEATHER-LAPTOP-SLEEVE',
    slug: 'the-ek-lavya-leather-laptop-sleeve',
    name: 'The Ek-Lavya Leather Laptop Sleeve',
    category: 'bags-and-luggage',
    subcategory: 'hand-held-bag',
    description: 'An ultra-slim, precision-stitched envelope sleeve crafted to fit 13-inch and 14-inch MacBooks with magnetic flap closure.',
    shortDescription: 'Precision-stitched ultra-slim envelope leather sleeve for 13-14 inch laptops.',
    priceINR: 599900,
    material: 'Vegetable-Tanned Leather with Microfibre Lining'
  },
  {
    url: '/unisex-bag/THE-LEATHER-CLASSIC-OLD-SCHOOL-RUCKSACK-HERITAGE',
    slug: 'the-leather-classic-old-school-rucksack-heritage',
    name: 'The Old School Heritage Leather Rucksack',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'Timeless vintage mountaineering silhouette crafted in full-grain bridle leather with solid forged brass buckles and drawstring leather cinch.',
    shortDescription: 'Vintage mountaineering silhouette in heavy bridle leather with forged brass hardware.',
    priceINR: 1899900,
    material: 'Full-Grain English Bridle Leather'
  },
  {
    url: '/unisex-bag/LEATHER-DSLR-CAMERA-BOX',
    slug: 'leather-dslr-camera-box',
    name: 'The Leather DSLR Camera Box Case',
    category: 'gear-tool',
    subcategory: 'camera-bag',
    description: 'Rigid hard-shell full-grain leather box case with padded plush velour dividers designed to protect premium camera equipment.',
    shortDescription: 'Rigid hard-shell leather box case with plush dividers to protect camera lenses.',
    priceINR: 1399900,
    material: 'Moulded Hard-Shell Leather with Velour Interior'
  },
  {
    url: '/unisex-bag/THE-SLUGGER-LEATHER-BACKPACK',
    slug: 'the-slugger-leather-backpack',
    name: 'The Slugger Leather Backpack',
    category: 'bags-and-luggage',
    subcategory: 'bagpack',
    description: 'A robust barrel-style urban pack handcrafted from heavy-weight cowhide leather with reinforced base studs.',
    shortDescription: 'Robust barrel-profile urban pack handcrafted from heavy cowhide leather.',
    priceINR: 1649900,
    material: 'Heavy-Gauge Full-Grain Cowhide'
  },
  {
    url: '/unisex-bag/LEATHER-MESSENGER-BAG',
    slug: 'leather-messenger-bag',
    name: 'The Heritage Leather Messenger Bag',
    category: 'bags-and-luggage',
    subcategory: 'messenger-bags',
    description: 'Classic postman messenger bag with dual magnetic snap quick-releases under genuine brass roller buckles.',
    shortDescription: 'Classic postman messenger bag with dual quick-release brass roller buckles.',
    priceINR: 1399900,
    material: 'Full-Grain Oiled Leather'
  },
  {
    url: '/unisex-bag/LEATHER-GYM-BAG-CASUAL',
    slug: 'leather-gym-bag-casual',
    name: 'The Casual Leather Gym Holdall',
    category: 'bags-and-luggage',
    subcategory: 'luggage-weekender',
    description: 'Lightweight full-grain leather sports holdall designed for daily training sessions, squash courts, and day travels.',
    shortDescription: 'Lightweight sports and gym holdall in supple full-grain leather.',
    priceINR: 1299900,
    material: 'Supple Full-Grain Cowhide'
  },
  {
    url: '/unisex-bag/LEATHER-GYM-BAG-BARREL',
    slug: 'leather-gym-bag-barrel',
    name: 'The Barrel Leather Gym Bag',
    category: 'bags-and-luggage',
    subcategory: 'luggage-weekender',
    description: 'A pure cylindrical heritage barrel bag with wrapped leather carry handles and reinforced side grab loops.',
    shortDescription: 'Cylindrical heritage barrel bag with wrapped handles and reinforced grab loops.',
    priceINR: 1349900,
    material: 'Full-Grain Pull-Up Leather'
  },

  // ─── WALLETS & ACCESSORIES ───────────────────────────────────────────────────
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/LEATHER-JEWELLERY-BOX-ACCESSORIES',
    slug: 'leather-jewellery-box-accessories',
    name: 'The Leather Jewellery & Valet Box',
    category: 'wallets',
    subcategory: 'travel-accessories',
    description: 'A velvet-lined travel jewellery case handcrafted from saddle leather with compartments for timepieces, rings, and cuffs.',
    shortDescription: 'Velvet-lined travel valet box for watches, rings, and precious heirlooms.',
    priceINR: 899900,
    material: 'Saddle Leather with Micro-Suede Lining'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/THE-LEATHER-WINE-CASE-WINE-TOTE-BAG',
    slug: 'the-leather-wine-case-wine-tote-bag',
    name: 'The Dual Bottle Leather Wine Case',
    category: 'gear-tool',
    subcategory: 'lifestyle-and-travel',
    description: 'A luxury insulated leather carrier designed to transport two fine vintage bottles with padded separator and corkscrew pocket.',
    shortDescription: 'Insulated luxury dual bottle leather wine carrier with padded divider.',
    priceINR: 999900,
    material: 'Full-Grain Leather with Thermal Insulated Core'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/THE-LEATHER-WINE-CASE-TOTE-BAG',
    slug: 'the-leather-wine-case-tote-bag',
    name: 'The Single Bottle Leather Wine Tote',
    category: 'gear-tool',
    subcategory: 'lifestyle-and-travel',
    description: 'An elegant single bottle leather tote carrier with structured cylindrical base and reinforced grab handle.',
    shortDescription: 'Single bottle leather carrier with structured cylindrical base.',
    priceINR: 699900,
    material: 'Vegetable-Tanned Saddle Leather'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/LEATHER-WATCH-CASE-COAL',
    slug: 'leather-watch-case-coal',
    name: 'The Leather Watch Roll Case Coal',
    category: 'wallets',
    subcategory: 'travel-accessories',
    description: 'A compact 3-watch travel roll in coal-black leather with removable micro-suede cushions and triple snap closures.',
    shortDescription: 'Compact 3-watch travel roll in coal-black leather with removable cushions.',
    priceINR: 599900,
    material: 'Coal Black Leather with Grey Suede Cushions'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/LEATHER-WATCH-CASE',
    slug: 'leather-watch-case',
    name: 'The Heritage Leather Watch Roll',
    category: 'wallets',
    subcategory: 'travel-accessories',
    description: 'Handmade full-grain leather watch case with cushioned dividers to safeguard luxury timepieces on international voyages.',
    shortDescription: 'Handmade leather watch roll with cushioned dividers for horology collectors.',
    priceINR: 599900,
    material: 'Full-Grain Leather with Plush Cushioning'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/LEATHER-WATCH-CASE-WALNUT',
    slug: 'leather-watch-case-walnut',
    name: 'The Leather Watch Roll Walnut',
    category: 'wallets',
    subcategory: 'travel-accessories',
    description: 'Warm walnut brown leather watch case handcrafted with hand-stitched borders and soft suede interior.',
    shortDescription: 'Handcrafted walnut brown watch roll with hand-stitched borders.',
    priceINR: 599900,
    material: 'Walnut Full-Grain Pull-Up Leather'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/LEATHER-WALLET-BIFOLD-THE-COBBLEROAD',
    slug: 'leather-wallet-bifold-the-cobbleroad',
    name: 'The Cobbleroad Classic Bifold Wallet',
    category: 'wallets',
    subcategory: 'unisex-wallet',
    description: 'A slim silhouette bifold wallet with 8 card slots, dual full-length currency billfolds, and hidden receipt sleeves.',
    shortDescription: 'Slim silhouette bifold wallet with 8 card slots and dual currency compartments.',
    priceINR: 349900,
    material: 'Full-Grain Calfskin Leather'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/THE-LEATHER-3-RING-BINDER-WITH-PENCIL',
    slug: 'the-leather-3-ring-binder-with-pencil',
    name: 'The Leather 3-Ring Binder & Portfolio',
    category: 'gear-tool',
    subcategory: 'lifestyle-and-travel',
    description: 'An executive leather ring-binder portfolio with pen loop, document sleeve, and refillable loose-leaf pages.',
    shortDescription: 'Executive leather 3-ring binder portfolio with pen loop and document organizer.',
    priceINR: 799900,
    material: 'Heavy Bridle Leather with Polished Steel 3-Ring Mechanism'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/THE-LEATHER-BOX-CARD-CASE',
    slug: 'the-leather-box-card-case',
    name: 'The Structured Leather Box Card Case',
    category: 'wallets',
    subcategory: 'unisex-wallet',
    description: 'Rigid structured leather card case featuring magnetic snap closure, holding up to 35 business cards or folded banknotes.',
    shortDescription: 'Structured leather box card case holding up to 35 business cards.',
    priceINR: 249900,
    material: 'Moulded Vegetable-Tanned Leather'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/THE-LEATHER-BIFOLD-WALLET',
    slug: 'the-leather-bifold-wallet',
    name: 'The Artisan Leather Bifold Wallet',
    category: 'wallets',
    subcategory: 'unisex-wallet',
    description: 'Minimalist full-grain bifold wallet hand-stitched with waxed linen thread and burnished with natural beeswax.',
    shortDescription: 'Minimalist bifold wallet hand-stitched with waxed thread and beeswax finish.',
    priceINR: 329900,
    material: 'Full-Grain Artisan Leather'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/THE-LEATHER-BIFOLD-WALLET-HERITAGE',
    slug: 'the-leather-bifold-wallet-heritage',
    name: 'The Heritage Antique Bifold Wallet',
    category: 'wallets',
    subcategory: 'unisex-wallet',
    description: 'Vintage-finish vegetable-tanned bifold wallet engineered to develop an extraordinary amber patina with age.',
    shortDescription: 'Vintage-finish vegetable-tanned bifold wallet that patinas beautifully.',
    priceINR: 349900,
    material: 'Vintage Vegetable-Tanned Cowhide'
  },
  {
    url: '/LEATHER-WALLETS-AND-ACCESSORIES/THE-ULTRA-SLIM-LEATHER-CARD-HOLDER',
    slug: 'the-ultra-slim-leather-card-holder',
    name: 'The Ultra-Slim Leather Card Holder',
    category: 'wallets',
    subcategory: 'unisex-wallet',
    description: 'Barely-there pocket card holder featuring 4 external card slots and central folded bill compartment.',
    shortDescription: 'Ultra-slim pocket card holder with 4 card slots and center cash pocket.',
    priceINR: 199900,
    material: 'Full-Grain Top-Layer Leather'
  },

  // ─── AEIOU ───────────────────────────────────────────────────────────────────
  {
    url: '/leather-wallet-LEATHER-holster/THE-LEATHER-TOBACCO-WALLET-POUCH-THE-COBBLEROAD',
    slug: 'the-leather-tobacco-wallet-pouch-the-cobbleroad',
    name: 'The Leather Tobacco Wallet Pouch',
    category: 'aeiou',
    subcategory: 'bad-boy-accessories',
    description: 'Bespoke leather pouch crafted with dedicated paper holder, filter stash, and magnetic wrap-around closure.',
    shortDescription: 'Bespoke tobacco pouch with dedicated rolling paper holder and magnetic wrap closure.',
    priceINR: 399900,
    material: 'Supple Oiled Leather'
  },
  {
    url: '/leather-wallet-LEATHER-holster/THE-HANDROLL-TUBE-JOINT-CASE-LEATHER',
    slug: 'the-handroll-tube-joint-case-leather',
    name: 'The Leather Handroll Tube Joint Case',
    category: 'aeiou',
    subcategory: 'joint-case-tan',
    description: 'Machined brass cylinder encased in full-grain leather with airtight silicone seal to protect handrolls.',
    shortDescription: 'Machined solid brass cylinder wrapped in hand-stitched leather with airtight seal.',
    priceINR: 299900,
    material: 'Solid Brass & Hand-Stitched Leather'
  },

  // ─── GEAR / TOOL ─────────────────────────────────────────────────────────────
  {
    url: '/LEATHER-GEAR/LEATHER-MASK-HOLDER',
    slug: 'leather-mask-holder',
    name: 'The Leather Mask Holder',
    category: 'gear-tool',
    subcategory: 'lifestyle-and-travel',
    description: 'Hygienic pocket leather sleeve to keep face coverings clean, protected, and compact while dining or traveling.',
    shortDescription: 'Compact pocket leather sleeve to keep face coverings protected and clean.',
    priceINR: 149900,
    material: 'Full-Grain Vegetable-Tanned Leather'
  },
  {
    url: '/LEATHER-GEAR/LEATHER-NECKBAND-HOLDER',
    slug: 'leather-neckband-holder',
    name: 'The Leather Neckband & Cable Holder',
    category: 'gear-tool',
    subcategory: 'lifestyle-and-travel',
    description: 'Solid brass snap organizer designed to secure wireless neckbands, audio cables, and charging cords.',
    shortDescription: 'Solid brass snap organizer for wireless earphones and charging cables.',
    priceINR: 129900,
    material: 'Bridle Leather with Heavy Brass Snap'
  },

  // ─── QUERY-PARAM PRODUCT MAPPINGS ────────────────────────────────────────────
  {
    url: '/unisex-bag?product_id=120',
    slug: 'the-ashwathama-briefcase',
    name: 'The Ashwathama Leather Briefcase',
    category: 'bags-and-luggage',
    subcategory: 'hand-held-bag',
    description: 'Our flagship architectural leather briefcase featuring dual gussets, keylock closure, and precision laptop compartment.',
    shortDescription: 'Flagship architectural leather briefcase with dual gussets and brass keylock.',
    priceINR: 2199900,
    material: 'Full-Grain Harness Leather with Solid Brass Lock'
  },
  {
    url: '/unisex-bag?product_id=97',
    slug: 'the-nomad-backpack-leather-camera-coal',
    name: 'The Nomad Backpack Leather Camera Coal',
    category: 'gear-tool',
    subcategory: 'camera-bag',
    description: 'Black full-grain leather field backpack with dedicated side-access camera compartment and weatherproof sealed zippers.',
    shortDescription: 'Black leather field backpack with quick side-access camera compartment.',
    priceINR: 1799900,
    material: 'Coal Black Full-Grain Leather'
  }
];

// 1. Update catalogue JSON
const existingCatalogue = fs.existsSync(catalogueFile)
  ? JSON.parse(fs.readFileSync(catalogueFile, 'utf8'))
  : [];

const catalogueMap = new Map();
// Load existing
for (const item of existingCatalogue) {
  catalogueMap.set(item.slug.toLowerCase(), item);
}

// Ensure all products exist and are fully populated
for (const p of ALL_PRODUCTS) {
  const slugLower = p.slug.toLowerCase();
  const existing = catalogueMap.get(slugLower);

  // Dedicated directory for user photos
  const productDir = path.join(imagesBaseDir, p.slug);
  if (!fs.existsSync(productDir)) {
    fs.mkdirSync(productDir, { recursive: true });
  }

  // Create primary image path
  const primaryImg = `/images/products/${p.slug}/${p.slug}-01.png`;

  if (existing) {
    catalogueMap.set(slugLower, {
      ...existing,
      name: p.name,
      shortDescription: p.shortDescription || existing.shortDescription,
      description: p.description || existing.description,
      category: p.category || existing.category,
      subcategory: p.subcategory || existing.subcategory,
      priceINR: p.priceINR || existing.priceINR,
      material: p.material || existing.material,
      primaryImage: existing.primaryImage || primaryImg,
      gallery: existing.gallery && existing.gallery.length > 0 ? existing.gallery : [primaryImg],
      featured: existing.featured ?? true,
      personalisable: true
    });
  } else {
    catalogueMap.set(slugLower, {
      slug: p.slug,
      name: p.name,
      shortDescription: p.shortDescription,
      description: p.description,
      category: p.category,
      subcategory: p.subcategory,
      priceINR: p.priceINR,
      material: p.material,
      primaryImage: primaryImg,
      gallery: [primaryImg],
      featured: true,
      personalisable: true
    });
  }
}

const updatedCatalogue = Array.from(catalogueMap.values());
fs.writeFileSync(catalogueFile, JSON.stringify(updatedCatalogue, null, 2), 'utf8');
console.log(`Updated scraped-catalogue.json with ${updatedCatalogue.length} products.`);

// 2. Update lib/navigation/seo-routes.ts to guarantee 100% route coverage
const seoRoutesContent = `// =============================================================================
// THE COBBLEROAD — Legacy & Canonical SEO Route Registry
// Maps indexed production Google URLs directly to internal routes for 100% SEO juice
// =============================================================================

export interface RouteResolution {
  destinationPath: string
  destinationQuery?: Record<string, string>
}

/**
 * Normalizes a URL path: trims, removes trailing slash (except root), and lowercases.
 */
export function normalizePath(path: string): string {
  if (!path) return '/'
  let clean = path.trim()
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1)
  }
  return clean.toLowerCase()
}

/**
 * 1. Category & Menu URL Mapping (Case-insensitive)
 * Maps indexed legacy/canonical category URLs to internal category filters
 */
export const SEO_CATEGORY_MAP: Record<string, string> = {
  // Bags & Luggage
  '/unisex-bag': 'bags-and-luggage',
  '/unisex-bag/leather-backpack-travel-bag': 'bagpack',
  '/unisex-bag/the-cobbleroad-leather-handheld-bags-briefcase-bags-tote-bags': 'hand-held-bag',
  '/unisex-bag/travel-luggage-weekender-travel-bag': 'luggage-weekender',
  '/unisex-bag/leather-messenger-bags': 'messenger-bags',

  // Wallets & Accessories
  '/leather-wallets-and-accessories': 'wallets',
  '/leather-wallets-and-accessories/leather-travel-accessories': 'travel-accessories',
  '/leather-wallets-and-accessories/men-wallet-women-wallet': 'unisex-wallet',

  // AEIOU & Bad Boy
  '/leather-wallet-leather-holster': 'aeiou',
  '/leather-wallet-leather-holster/leather-handroll-tube-joint-case': 'bad-boy-accessories',
  '/leather-wallet-leather-holster/leather-roll-tube': 'joint-case-tan',

  // HoReCa & PetCare
  '/the-horeca': 'the-horeca',
  '/petcare': 'petcare',

  // Gear / Tool
  '/leather-gear': 'gear-tool',
  '/leather-gear/leather-camera-strap': 'camera-accessories',
  '/leather-gear/camera-accessories': 'camera-bag',
  '/leather-gear/lifestyle-style': 'lifestyle-and-travel',
}

/**
 * 2. Static Pages (About Us, Contact, etc.)
 */
export const SEO_STATIC_MAP: Record<string, string> = {
  '/about-us-leather-the-cobbleroad-leather-bags-accessories': '/our-story',
  '/about-us': '/our-story',
  '/contact-us': '/contact',
  '/contact': '/contact',
}

/**
 * 3. Product URLs Mapping (Case-insensitive)
 * Maps legacy indexed product URLs directly to internal product slugs
 */
export const SEO_PRODUCT_MAP: Record<string, string> = {
  // BAGS & LUGGAGE
  '/unisex-bag/the-sambalpur-layover-duffle-bag': 'the-sambalpur-layover-duffle-bag',
  '/unisex-bag/2pack-laptop-bag-convertible': '2pack-laptop-bag-convertible',
  '/unisex-bag/2unfold-laptop-bag-the-cobbleroad': '2unfold-laptop-bag-the-cobbleroad',
  '/unisex-bag/the-leather-tote-bag': 'the-leather-tote-bag',
  '/unisex-bag/2face-backpack-tan': '2face-backpack-tan',
  '/unisex-bag/the-classic-leather-tote-bag': 'the-classic-leather-tote-bag',
  '/unisex-bag/the-drona-leather-backpack': 'the-drona-leather-backpack',
  '/unisex-bag/the-fanny-pack-leather-coal': 'the-fanny-pack-leather-coal',
  '/unisex-bag/the-fanny-pack-leather': 'the-fanny-pack-leather',
  '/unisex-bag/waist-bag-leather': 'waist-bag-leather',
  '/unisex-bag/leather-duffle-bag-with-shoe-compartment-black': 'leather-duffle-bag-with-shoe-compartment-black',
  '/unisex-bag/the-cobbleroad-leather-duffle-bag': 'the-cobbleroad-leather-duffle-bag',
  '/unisex-bag/the-legendary-bhisma-leather-roll-top-bag': 'the-legendary-bhisma-leather-roll-top-bag',
  '/unisex-bag/leather-camera-bag-nomad': 'leather-camera-bag-nomad',
  '/unisex-bag/leather-backpack-travel-backpack-riviera': 'leather-backpack-travel-backpack-riviera',
  '/unisex-bag/the-wanderer-backpack-leather-coal': 'the-wanderer-backpack-leather-coal',
  '/unisex-bag/the-wayfarer-leather-backpack': 'the-wayfarer-leather-backpack',
  '/unisex-bag/the-ek-lavya-leather-laptop-sleeve': 'the-ek-lavya-leather-laptop-sleeve',
  '/unisex-bag/the-leather-classic-old-school-rucksack-heritage': 'the-leather-classic-old-school-rucksack-heritage',
  '/unisex-bag/leather-dslr-camera-box': 'leather-dslr-camera-box',
  '/unisex-bag/the-slugger-leather-backpack': 'the-slugger-leather-backpack',
  '/unisex-bag/leather-messenger-bag': 'leather-messenger-bag',
  '/unisex-bag/leather-gym-bag-casual': 'leather-gym-bag-casual',
  '/unisex-bag/leather-gym-bag-barrel': 'leather-gym-bag-barrel',

  // WALLETS & ACCESSORIES
  '/leather-wallets-and-accessories/leather-jewellery-box-accessories': 'leather-jewellery-box-accessories',
  '/leather-wallets-and-accessories/the-leather-wine-case-wine-tote-bag': 'the-leather-wine-case-wine-tote-bag',
  '/leather-wallets-and-accessories/the-leather-wine-case-tote-bag': 'the-leather-wine-case-tote-bag',
  '/leather-wallets-and-accessories/leather-watch-case-coal': 'leather-watch-case-coal',
  '/leather-wallets-and-accessories/leather-watch-case': 'leather-watch-case',
  '/leather-wallets-and-accessories/leather-watch-case-walnut': 'leather-watch-case-walnut',
  '/leather-wallets-and-accessories/leather-wallet-bifold-the-cobbleroad': 'leather-wallet-bifold-the-cobbleroad',
  '/leather-wallets-and-accessories/the-leather-3-ring-binder-with-pencil': 'the-leather-3-ring-binder-with-pencil',
  '/leather-wallets-and-accessories/the-leather-box-card-case': 'the-leather-box-card-case',
  '/leather-wallets-and-accessories/the-leather-bifold-wallet': 'the-leather-bifold-wallet',
  '/leather-wallets-and-accessories/the-leather-bifold-wallet-heritage': 'the-leather-bifold-wallet-heritage',
  '/leather-wallets-and-accessories/the-ultra-slim-leather-card-holder': 'the-ultra-slim-leather-card-holder',

  // AEIOU
  '/leather-wallet-leather-holster/the-leather-tobacco-wallet-pouch-the-cobbleroad': 'the-leather-tobacco-wallet-pouch-the-cobbleroad',
  '/leather-wallet-leather-holster/the-handroll-tube-joint-case-leather': 'the-handroll-tube-joint-case-leather',

  // GEAR / TOOL
  '/leather-gear/leather-camera-bag-nomad': 'leather-camera-bag-nomad',
  '/leather-gear/the-leather-wine-case-tote-bag': 'the-leather-wine-case-tote-bag',
  '/leather-gear/leather-mask-holder': 'leather-mask-holder',
  '/leather-gear/leather-neckband-holder': 'leather-neckband-holder',
  '/leather-gear/leather-dslr-camera-box': 'leather-dslr-camera-box',
  '/leather-gear/the-leather-3-ring-binder-with-pencil': 'the-leather-3-ring-binder-with-pencil',
}

/**
 * Resolves any incoming path and search params against the SEO registry.
 * Returns destination route and query params for Next.js internal rewriting.
 */
export function matchSeoRoute(pathname: string, searchParams?: URLSearchParams): RouteResolution | null {
  const norm = normalizePath(pathname)

  // 1. Static page matches (e.g. /about-us, /contact)
  if (SEO_STATIC_MAP[norm]) {
    return {
      destinationPath: SEO_STATIC_MAP[norm],
    }
  }

  // 2. Specific product matches (e.g. /unisex-bag/THE-SAMBALPUR-LAYOVER-DUFFLE-BAG)
  if (SEO_PRODUCT_MAP[norm]) {
    const targetSlug = SEO_PRODUCT_MAP[norm]
    return {
      destinationPath: \`/products/\${targetSlug}\`,
    }
  }

  // Handle legacy numeric product_id queries (e.g. ?product_id=97, ?product_id=120)
  if (searchParams?.get('product_id') === '97') {
    return { destinationPath: '/products/the-nomad-backpack-leather-camera-coal' }
  }
  if (searchParams?.get('product_id') === '120') {
    return { destinationPath: '/products/the-ashwathama-briefcase' }
  }

  // 3. Category matches (e.g. /unisex-bag, /unisex-bag/leather-backpack-travel-bag)
  if (SEO_CATEGORY_MAP[norm]) {
    const categorySlug = SEO_CATEGORY_MAP[norm]
    const destQuery: Record<string, string> = { category: categorySlug }

    if (searchParams?.has('product_id')) {
      destQuery.product_id = searchParams.get('product_id')!
    }

    return {
      destinationPath: '/shop',
      destinationQuery: destQuery,
    }
  }

  // 4. Fallback for dynamic sub-paths under known categories
  const segments = norm.split('/').filter(Boolean)
  if (segments.length === 2) {
    const parent = \`/\${segments[0]}\`
    const childSlug = segments[1]

    if (SEO_CATEGORY_MAP[parent]) {
      return {
        destinationPath: \`/products/\${childSlug}\`,
      }
    }
  }

  return null
}
`;

fs.writeFileSync(seoRoutesFile, seoRoutesContent, 'utf8');
console.log('Successfully updated lib/navigation/seo-routes.ts');

console.log('All product routes and areas successfully initialized!');
