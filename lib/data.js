// ───────────────────────────────────────────────────────────────────────────
// Cartier Dubai — content & asset model
// Copy is drawn from /public/content.txt and /public/jewelry collections.
// Product imagery uses hashed filenames; each card pairs two frames:
// [front] shown by default, [reveal] uncovered on the cinematic hover.
// ───────────────────────────────────────────────────────────────────────────

export const SITE = {
  name: "Cartier",
  city: "Dubai",
  maison: "Maison Cartier",
};

// ── Hero scroll-driven story copy (frames 1 → 720) ──────────────────────────
// Each story declares the frame window it lives inside; the Hero maps the
// current sequence frame onto these windows to fade copy in and out.
export const HERO_STORIES = [
  {
    id: "story-1",
    range: [1, 32],
    mode: "center",
    lines: [
      "Experience Timeless Elegance",
      "Crafted Beyond Luxury",
      "Discover Cartier Dubai",
    ],
  },
  {
    id: "story-2",
    range: [223, 256],
    mode: "doorway", // emerges through the boutique entrance toward the viewer
    lines: ["Step Inside the Maison"],
  },
  {
    id: "story-3",
    range: [310, 400],
    mode: "bottom",
    lines: [
      "A World of Exceptional Craftsmanship",
      "Every Detail Matters",
      "Welcome to Cartier Dubai",
    ],
  },
];

// ── The boutique / Maison salons (general imagery) ──────────────────────────
export const BOUTIQUE = [
  { src: "/images/1-boutique-cartier-.webp", label: "The Maison" },
  { src: "/images/3-boutique-cartier-the-bridal-salon-.webp", label: "The Bridal Salon" },
  { src: "/images/4-boutique-cartier-the-garden-section-.webp", label: "The Garden" },
  { src: "/images/5-boutique-cartier-the-mens-salon-.webp", label: "The Men’s Salon" },
  { src: "/images/2-boutique-cartier-.webp", label: "The Galleries" },
  { src: "/images/boutique-cartier-override-.webp", label: "Cartier Dubai" },
];

export const LOVE_HERO = "/images/FULLWIDTH_DESKTOP_LOVE_1920x1080.avif";

// ── Leather goods (Bags) ────────────────────────────────────────────────────
// Classified in-browser (border luminance) into clean packshots vs lifestyle.
const BAG_PACKSHOTS = [
  "b83a1d664ff85d86b7b09021be465736.avif",
  "11efeb9a327b5203930b399a8d490761.avif",
  "20c5ba9d0ebc5167b04b2c68126aa8a2.avif",
  "93daba7c319e510798be488aa90b79d8.avif",
  "18a51a4bb23f5f6084bd06e9111ec3fa.avif",
  "54fce1a3396e59d8ac709ab6f807d6ba.avif",
  "7b1181ceb4b45fe58074873de56574fc.avif",
].map((f) => `/bags/${f}`);
const BAG_LIFESTYLE = [
  "e9d702cb79cf5978b25c770e8fe2aba2.avif",
  "873b9da281bb586ba1ee687e50c3262f.avif",
  "1b04c84faa685b179bcc1970221b9790.avif",
  "9e2b0263d4da5e83bc75019f1e8768d2.avif",
  "4a4503b373405368a283d336c4658670.avif",
  "17707eec893b59a6b64720d70c4716e5.avif",
  "8d6c27fefe285d6a88291f5b3d032774.avif",
].map((f) => `/bags/${f}`);

const BAG_META = [
  { name: "Bag, Panthère Graphique", material: "Burgundy grained calfskin, golden finish", price: "$2,850" },
  { name: "Tote Bag, C de Cartier", material: "Black grained calfskin, golden finish", price: "$2,950" },
  { name: "Mini Tote Bag, C de Cartier", material: "Peach textured calfskin, embroidery", price: "$2,740" },
  { name: "Mini Hobo Bag, Panthère Double", material: "Cord beige grained calfskin", price: "$4,000" },
  { name: "Small Bag, Panthère Double", material: "Cord beige grained calfskin", price: "$4,550" },
  { name: "Small Bag, Panthère C", material: "Peach beige calfskin, golden finish", price: "$4,000" },
  { name: "Nano Bag, Panthère C", material: "Black grained calfskin, golden finish", price: "$3,050" },
];

// ── Sunglasses (Glasses) ────────────────────────────────────────────────────
const GLASS_PACKSHOTS = [
  "01386e3343ae597da6a4dcb6a47e6be8.avif",
  "0150196c1365512289e6ef3e84ff1a30.avif",
  "0e3ba45a15415d63aa1d1d7a2e0ab840.avif",
  "2837c564c98b5e1cb27df19551e251a2.avif",
  "776169cd5cba5d6087067408c7959085.avif",
  "cf4bb4c36bcc5205b140411923458977.avif",
].map((f) => `/glasses/${f}`);
const GLASS_LIFESTYLE = [
  "e90685f45fe8509dafdf014bb79b4834.avif",
  "cc04ba4905d35cec87775df50037ae6a.avif",
  "e407ff4339b6535798106143772f071a.webp",
  "19c197840b8d52ff8246c703a1882ba8.avif",
  "3376e4a089775a27b5b01552438e4cbc.avif",
  "cd0bc6bb46dd5e2bb248af1d68fa87e8.avif",
].map((f) => `/glasses/${f}`);

const GLASS_META = [
  { name: "Clash de Cartier", material: "Golden-finish metal, black lenses", price: "$2,145" },
  { name: "Elongated C de Cartier", material: "Golden-finish metal, black horn, gray lenses", price: "$3,495" },
  { name: "Santos de Cartier", material: "Brushed golden-finish titanium, green polarized lenses", price: "$1,595" },
  { name: "Signature C de Cartier", material: "Golden-finish titanium, gray lenses", price: "$1,195" },
  { name: "Classic C Motif", material: "Platinum-colored metal, blue gradient lenses", price: "$1,345" },
  { name: "Panthère de Cartier", material: "Golden-finish metal, tortoiseshell, brown lenses", price: "$1,495" },
];

// Zip packshot (front) + lifestyle (hover reveal) into cards.
function pairProducts(packshots, lifestyle, meta) {
  return meta.map((m, i) => ({
    id: `${m.name}-${i}`,
    front: packshots[i] || lifestyle[i],
    reveal: lifestyle[i] || packshots[i],
    ...m,
  }));
}

export const BAGS = pairProducts(BAG_PACKSHOTS, BAG_LIFESTYLE, BAG_META);
export const GLASSES = pairProducts(GLASS_PACKSHOTS, GLASS_LIFESTYLE, GLASS_META);

// ── Jewelry exhibition ──────────────────────────────────────────────────────
// Curated clean packshots (white-ground) for the gallery "mats".
const JEWEL_IMAGES = [
  "aa35bfeac8f057d89dc5916fad2fbb28.avif",
  "61e764f656aa52b4b48ecc0d4a35ca25.avif",
  "90eb96cd5ef85dada4de6d1b79ab13d8.avif",
  "a06780aeb2395f91a33ce9a31ba58507.webp",
  "ff7faebe219952dc82431a66d993d13b.avif",
  "7f2783ddaee15a19be09c28691b8bc82.avif",
  "80f1afa408275d188c889329280db64b.avif",
  "9860259c2dcb5fbba3c8e4d24dd8b761.webp",
].map((f) => `/jewelry/jewelry-images/${f}`);

// Rich lifestyle frames reserved for full-bleed editorial moments.
const JEWEL_LIFESTYLE = [
  "e6cfdce0240f5c719d9f01f3ae8e31ef.avif",
  "dc9cf776c0d45841a0fc6e3fa4bbe9f4.avif",
  "a9097d83226653c5a1078dd3ceed08c7.avif",
].map((f) => `/jewelry/jewelry-images/${f}`);

const JEWEL_META = [
  { name: "LOVE Bracelet", model: "Classic model", note: "An icon of devotion, sealed by a screwdriver.", price: "$7,350", collection: "LOVE" },
  { name: "LOVE Ring", model: "Classic model", note: "The vow, rendered in gold.", price: "$2,160", collection: "LOVE" },
  { name: "Juste un Clou Bracelet", model: "Small model", note: "An ordinary object made extraordinary.", price: "$5,300", collection: "Juste un Clou" },
  { name: "Juste un Clou Ring", model: "Small model", note: "A nail, reimagined as jewelry.", price: "$2,130", collection: "Juste un Clou" },
  { name: "Trinity Ring", model: "Small model", note: "Three bands — fidelity, friendship, love.", price: "$1,420", collection: "Trinity" },
  { name: "Trinity Cushion Ring", model: "Classic model, paved", note: "The Trinity, paved in brilliance.", price: "$9,400", collection: "Trinity" },
  { name: "LOVE Unlimited Bracelet", model: "Flexible", note: "The bond, set free in movement.", price: "$6,630", collection: "LOVE" },
  { name: "LOVE Pendant", model: "2 diamonds", note: "Light, held close to the heart.", price: "$2,670", collection: "LOVE" },
];

export const JEWELRY = JEWEL_META.map((m, i) => ({
  id: `${m.name}-${i}`,
  image: JEWEL_IMAGES[i] || JEWEL_IMAGES[i % JEWEL_IMAGES.length],
  ...m,
}));

// A few extra jewelry frames reserved for full-bleed editorial moments.
export const JEWELRY_EDITORIAL = JEWEL_LIFESTYLE;

// ── Editorial stories (homepage narrative from content.txt) ─────────────────
export const STORIES = {
  love: {
    eyebrow: "The Collection",
    title: "LOVE",
    body: "LOVE: an icon full of creative possibilities. A bracelet that turned a gesture of devotion into a universal symbol.",
    cta: "Discover the collection",
    image: LOVE_HERO,
  },
  watches: [
    {
      title: "Panthère de Cartier",
      body: "The Cartier panther wildly magnetizes the watchmaking collections of the Maison.",
    },
    {
      title: "Tank",
      body: "Defined by flat vertical brancards and a sapphire cabochon, the Tank symbolizes understated elegance.",
    },
    {
      title: "Santos",
      body: "The new Santos de Cartier Chronograph combines precision, innovation, and a pioneering spirit.",
    },
  ],
  summer: {
    eyebrow: "A Cartier Summer",
    body: "During long sun-filled afternoons, the joys of summer are made even more precious by the magic of the Maison’s creations.",
  },
  pierres: {
    eyebrow: "High Jewelry",
    title: "Le Chœur des Pierres",
    body: "Discover how, at Cartier, gemstones guided the creations and inspired the new High Jewelry collection.",
  },
};

// ── Footer / services ───────────────────────────────────────────────────────
export const SERVICES = [
  { title: "Our Jewelry Services", body: "The Maison will work with you through time to preserve the beauty of your creation." },
  { title: "Our Watchmaking Services", body: "Personalization or technical and aesthetic refurbishment: the Maison offers a range of tailored services." },
  { title: "Make an Appointment", body: "To find out more about our Maison, a creation, or our services." },
];

export const NAV = [
  { label: "The Maison", href: "#maison" },
  { label: "Leather Goods", href: "#bags" },
  { label: "Sunglasses", href: "#glasses" },
  { label: "High Jewelry", href: "#jewelry" },
  { label: "Appointment", href: "#appointment" },
];
