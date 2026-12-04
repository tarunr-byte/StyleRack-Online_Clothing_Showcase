// =========================================================================
// 1. VERIFIED FALLBACK HANDLER (SOUTH INDIAN COUTURE POOL)
// =========================================================================
const FALLBACK_MODEL_PHOTOS = [
  'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=900&q=85'
];
const FALLBACK_PRODUCT_PHOTOS = [
  'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=85',
  'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=600&q=85'
];

function handleImgError(imgEl, kind = 'model') {
  const pool = kind === 'product' ? FALLBACK_PRODUCT_PHOTOS : FALLBACK_MODEL_PHOTOS;
  const attempt = parseInt(imgEl.dataset.fallbackAttempt || '0', 10);
  if (attempt < pool.length) {
    imgEl.dataset.fallbackAttempt = String(attempt + 1);
    imgEl.src = pool[attempt];
  } else {
    imgEl.onerror = null;
  }
}

// =========================================================================
// 2. CURATED 14 LOOKS IN FIXED SEQUENTIAL ORDER (7 TRADITIONAL + 7 MODERN)
//    CONSISTENCY RULE: Every look carries its exact Runway image into Studio
//    (front, close-up, alternate) and Garment Rail so clicking any image
//    continues seamlessly with the same outfit in the exact same order.
// =========================================================================
const LOOKS = [
  // --- TRADITIONAL SOUTH INDIAN (LOOK 01 - LOOK 07) ---
  {
    id: 'look-01',
    number: 'LOOK 01',
    collection: 'TRADITIONAL',
    category: 'Saree',
    title: 'Kanjeevaram Zari Silk Saree',
    watermark: 'Saree',
    silhouette: 'TRADITIONAL DRAPE',
    fabric: '100% Pure Kanchipuram Mulberry Silk & Zari',
    editorial: 'Handwoven Kanjeevaram silk draped with luminous temple zari borders, paired with sculpted gold jhumkas and a tailored brocade blouse.',
    studioDesc: 'Woven on pit looms in Kanchipuram with pure mulberry silk warp and traditional korvai zari borders for enduring South Indian ceremonial grace.',
    price: 640,
    frontImg: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-01-1', name: 'KANJEEVARAM ZARI SILK SAREE', price: 640, img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-01-2', name: 'TEMPLE BORDER SILK BLOUSE', price: 185, img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=85', crop: 'center 24%' },
      { id: 'g-01-3', name: 'ANTIQUE GOLD JHUMKA SET', price: 140, img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=85', crop: 'center 14%' }
    ]
  },
  {
    id: 'look-02',
    number: 'LOOK 02',
    collection: 'TRADITIONAL',
    category: 'Half Saree',
    title: 'Langa Voni Silk Half Saree',
    watermark: 'Voni',
    categoryShort: 'Half Saree',
    silhouette: 'TRADITIONAL LANGA VONI',
    fabric: 'Pattu Silk Skirt & Sheer Gold-Border Voni',
    editorial: 'Classic South Indian Langa Voni silhouette featuring a vibrant pleated silk skirt, fitted pattu blouse, and sweeping organza half-saree drape.',
    studioDesc: 'Tailored in heritage South Indian proportions with contrast zari-edged pleats and a featherlight organza voni draped cleanly across the shoulder.',
    price: 520,
    frontImg: 'https://images.unsplash.com/photo-1756483554416-1b2358bc916c?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1756483554416-1b2358bc916c?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1756483554416-1b2358bc916c?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-02-1', name: 'LANGA VONI HALF SAREE SET', price: 520, img: 'https://images.unsplash.com/photo-1756483554416-1b2358bc916c?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-02-2', name: 'ZARI BORDER ORGANZA VONI', price: 195, img: 'https://images.unsplash.com/photo-1756483554416-1b2358bc916c?auto=format&fit=crop&w=600&q=85', crop: 'center 32%' },
      { id: 'g-02-3', name: 'PATTU PLEATED SKIRT', price: 290, img: 'https://images.unsplash.com/photo-1756483554416-1b2358bc916c?auto=format&fit=crop&w=600&q=85', crop: 'center 70%' }
    ]
  },
  {
    id: 'look-03',
    number: 'LOOK 03',
    collection: 'TRADITIONAL',
    category: 'Choli',
    title: 'Embroidered Temple Silk Choli',
    watermark: 'Choli',
    silhouette: 'TAILORED CHOLI SET',
    fabric: 'Hand-Embroidered Mustard Silk & Velvet Dupatta',
    editorial: 'Mustard-gold hand-embroidered silk choli paired with an heirloom lehenga skirt and a gold-patterned maroon velvet dupatta.',
    studioDesc: 'Tailored with a modest round neckline and intricate temple zari embroidery, layered gracefully beneath a rich maroon velvet gold-motif dupatta.',
    price: 460,
    frontImg: 'https://images.unsplash.com/photo-1767955694884-d4bf352c23c2?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1767955694884-d4bf352c23c2?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1767955694884-d4bf352c23c2?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-03-1', name: 'EMBROIDERED SILK CHOLI SET', price: 460, img: 'https://images.unsplash.com/photo-1767955694884-d4bf352c23c2?auto=format&fit=crop&w=600&q=85', crop: 'center 22%' },
      { id: 'g-03-2', name: 'GOLD ZARI BROCADE SKIRT', price: 320, img: 'https://images.unsplash.com/photo-1767955694884-d4bf352c23c2?auto=format&fit=crop&w=600&q=85', crop: 'center 72%' },
      { id: 'g-03-3', name: 'MAROON VELVET ZARI DUPATTA', price: 185, img: 'https://images.unsplash.com/photo-1767955694884-d4bf352c23c2?auto=format&fit=crop&w=600&q=85', crop: 'center top' }
    ]
  },
  {
    id: 'look-04',
    number: 'LOOK 04',
    collection: 'TRADITIONAL',
    category: 'Lehenga',
    title: 'Maroon Zari Silk Lehenga',
    watermark: 'Lehenga',
    silhouette: 'HERITAGE FLARED GOWN',
    fabric: 'Heavy Banarasi & Kanjeevaram Zari Silk',
    editorial: 'Regal deep-maroon festive lehenga crafted in dense gold zari brocade with scalloped borders and heirloom South Indian bridal styling.',
    studioDesc: 'Architectural multi-panel flared lehenga cut from handloom zari silk, finished with antique metallic threadwork and a sheer bordered veil.',
    price: 980,
    frontImg: 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-04-1', name: 'MAROON ZARI SILK LEHENGA', price: 980, img: 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-04-2', name: 'ZARDOSI BRIDAL BLOUSE', price: 290, img: 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=600&q=85', crop: 'center 28%' },
      { id: 'g-04-3', name: 'SCALLOPED ORGANZA ODHNI', price: 210, img: 'https://images.unsplash.com/photo-1756483488645-5973a1a92e33?auto=format&fit=crop&w=600&q=85', crop: 'center 14%' }
    ]
  },
  {
    id: 'look-05',
    number: 'LOOK 05',
    collection: 'TRADITIONAL',
    category: 'Salwar',
    title: 'Handloom Silk Salwar Suit',
    watermark: 'Salwar',
    silhouette: 'CLASSIC THREE-PIECE',
    fabric: 'Mangalgiri Cotton-Silk & Zari Dupatta',
    editorial: 'Luminous rose-pink handloom salwar kameez set finished with woven zari edges and breathable South Indian cotton-silk drape.',
    studioDesc: 'Tailored straight-cut kameez paired with fluid pleated salwar trousers and a handwoven temple-border silk dupatta.',
    price: 390,
    frontImg: 'https://images.unsplash.com/photo-1790499401365-24d8268efe7f?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1790499401365-24d8268efe7f?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1790499401365-24d8268efe7f?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-05-1', name: 'HANDLOOM SILK SALWAR SUIT', price: 390, img: 'https://images.unsplash.com/photo-1790499401365-24d8268efe7f?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-05-2', name: 'MANGALGIRI ZARI DUPATTA', price: 145, img: 'https://images.unsplash.com/photo-1790499401365-24d8268efe7f?auto=format&fit=crop&w=600&q=85', crop: 'center 25%' },
      { id: 'g-05-3', name: 'PLEATED SILK SALWAR', price: 165, img: 'https://images.unsplash.com/photo-1790499401365-24d8268efe7f?auto=format&fit=crop&w=600&q=85', crop: 'center 70%' }
    ]
  },
  {
    id: 'look-06',
    number: 'LOOK 06',
    collection: 'TRADITIONAL',
    category: 'Kurti',
    title: 'Kasavu Floral Handloom Kurti',
    watermark: 'Kurti',
    silhouette: 'RELAXED STRAIGHT CUT',
    fabric: 'Unbleached Kerala Cotton & Block Print',
    editorial: 'Crisp ivory handloom cotton kurti accented with delicate botanical block prints and relaxed wide-leg trousers for effortless daytime poise.',
    studioDesc: 'Woven from breathable combed cotton inspired by Kerala kasavu minimalism, cut with clean side slits and artisan hand-printed florals.',
    price: 260,
    frontImg: 'https://images.unsplash.com/photo-1745313452052-0e4e341f326c?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1745313452052-0e4e341f326c?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1745313452052-0e4e341f326c?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-06-1', name: 'FLORAL HANDLOOM KURTI', price: 260, img: 'https://images.unsplash.com/photo-1745313452052-0e4e341f326c?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-06-2', name: 'IVORY STRAIGHT PALAZZO', price: 150, img: 'https://images.unsplash.com/photo-1745313452052-0e4e341f326c?auto=format&fit=crop&w=600&q=85', crop: 'center 72%' },
      { id: 'g-06-3', name: 'KASAVU BORDER STOLE', price: 110, img: 'https://images.unsplash.com/photo-1745313452052-0e4e341f326c?auto=format&fit=crop&w=600&q=85', crop: 'center 25%' }
    ]
  },
  {
    id: 'look-07',
    number: 'LOOK 07',
    collection: 'TRADITIONAL',
    category: 'Sharara',
    title: 'Festive Zari Silk Sharara',
    watermark: 'Sharara',
    silhouette: 'FLARED TIERED SET',
    fabric: 'Chanderi Tissue Silk & Zari Gotta',
    editorial: 'Fluid tiered silk sharara paired with a structured short kurti and shimmering gotta-patti dupatta designed for evening celebrations.',
    studioDesc: 'Crafted from airy Chanderi tissue silk with wide flared sharara legs and delicate metallic border detailing.',
    price: 540,
    frontImg: 'https://images.unsplash.com/photo-1764740185240-58527413f572?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1764740185240-58527413f572?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1764740185240-58527413f572?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-07-1', name: 'ZARI SILK SHARARA SUIT', price: 540, img: 'https://images.unsplash.com/photo-1764740185240-58527413f572?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-07-2', name: 'FLARED TIERED SHARARA', price: 295, img: 'https://images.unsplash.com/photo-1764740185240-58527413f572?auto=format&fit=crop&w=600&q=85', crop: 'center 70%' },
      { id: 'g-07-3', name: 'GOTTA BORDER DUPATTA', price: 165, img: 'https://images.unsplash.com/photo-1764740185240-58527413f572?auto=format&fit=crop&w=600&q=85', crop: 'center 25%' }
    ]
  },

  // --- MODERN SOUTH INDIAN COUTURE (LOOK 08 - LOOK 14) ---
  {
    id: 'look-08',
    number: 'LOOK 08',
    collection: 'MODERN',
    category: 'Jumpsuit',
    title: 'Noir Tailored Wide-Leg Jumpsuit',
    watermark: 'Jumpsuit',
    silhouette: 'TAILORED ONE-PIECE',
    fabric: '100% Double-Faced Silk Crepe',
    editorial: 'Contemporary noir high-neck sleeveless jumpsuit tailored with crisp wide-leg drapery for modern South Indian evening minimalism.',
    studioDesc: 'Cut in fluid double-faced silk crepe with a sculpted high neckline, elongated trouser line, and architectural shoulder seams.',
    price: 360,
    frontImg: 'https://images.unsplash.com/photo-1732561868130-1df8b4c3ecc2?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1732561868130-1df8b4c3ecc2?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1732561868130-1df8b4c3ecc2?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-08-1', name: 'NOIR TAILORED WIDE-LEG JUMPSUIT', price: 360, img: 'https://images.unsplash.com/photo-1732561868130-1df8b4c3ecc2?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-08-2', name: 'HIGH-NECK SILK BODICE', price: 165, img: 'https://images.unsplash.com/photo-1732561868130-1df8b4c3ecc2?auto=format&fit=crop&w=600&q=85', crop: 'center 25%' },
      { id: 'g-08-3', name: 'SCULPTED POINTED BOOT', price: 240, img: 'https://images.unsplash.com/photo-1732561868130-1df8b4c3ecc2?auto=format&fit=crop&w=600&q=85', crop: 'center 85%' }
    ]
  },
  {
    id: 'look-09',
    number: 'LOOK 09',
    collection: 'MODERN',
    category: 'T-Shirt',
    title: 'Organic Cotton Tee & Handloom Skirt',
    watermark: 'Atelier Tee',
    silhouette: 'RELAXED CONTEMPORARY',
    fabric: 'Combed Organic Cotton & Woven Midi',
    editorial: 'Crisp heavyweight South Indian organic cotton tee tucked effortlessly into a fluid pleated midi skirt for modern tropical tailoring.',
    studioDesc: 'Knitted from long-staple Coimbatore organic cotton with a structured crew neckline, styled alongside a softly draped woven skirt.',
    price: 195,
    frontImg: 'https://images.unsplash.com/photo-1772130204516-2145cc1402b7?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1772130204516-2145cc1402b7?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1772130204516-2145cc1402b7?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-09-1', name: 'COIMBATORE COTTON CREW TEE', price: 115, img: 'https://images.unsplash.com/photo-1772130204516-2145cc1402b7?auto=format&fit=crop&w=600&q=85', crop: 'center 25%' },
      { id: 'g-09-2', name: 'DRAPED HANDLOOM MIDI SKIRT', price: 195, img: 'https://images.unsplash.com/photo-1772130204516-2145cc1402b7?auto=format&fit=crop&w=600&q=85', crop: 'center 68%' },
      { id: 'g-09-3', name: 'CRAFTED LEATHER SLIDES', price: 145, img: 'https://images.unsplash.com/photo-1772130204516-2145cc1402b7?auto=format&fit=crop&w=600&q=85', crop: 'center 88%' }
    ]
  },
  {
    id: 'look-10',
    number: 'LOOK 10',
    collection: 'MODERN',
    category: 'Crop Top',
    title: 'Minimalist Ivory Crop Top Set',
    watermark: 'Crop Top',
    silhouette: 'CLEAN MODERN FIT',
    fabric: 'Stretch Handspun Cotton Jersey',
    editorial: 'Architectural ivory cropped silhouette designed to pair seamlessly with high-waisted handloom skirts, dhoti trousers, or denim.',
    studioDesc: 'Precision-cut modern crop top crafted in fine Indian combed cotton with clean seams and versatile festive-to-street styling.',
    price: 160,
    frontImg: 'https://images.unsplash.com/photo-1548389995-fbd3151a501f?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1548389995-fbd3151a501f?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1548389995-fbd3151a501f?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-10-1', name: 'IVORY ARCHITECTURAL CROP TOP', price: 160, img: 'https://images.unsplash.com/photo-1548389995-fbd3151a501f?auto=format&fit=crop&w=600&q=85', crop: 'center 26%' },
      { id: 'g-10-2', name: 'HIGH-RISE RELAXED DENIM', price: 220, img: 'https://images.unsplash.com/photo-1548389995-fbd3151a501f?auto=format&fit=crop&w=600&q=85', crop: 'center 70%' },
      { id: 'g-10-3', name: 'GOLD CUFF BRACELET', price: 120, img: 'https://images.unsplash.com/photo-1548389995-fbd3151a501f?auto=format&fit=crop&w=600&q=85', crop: 'center 42%' }
    ]
  },
  {
    id: 'look-11',
    number: 'LOOK 11',
    collection: 'MODERN',
    category: 'Bodycon',
    title: 'Mock-Neck Ruched Midi Bodycon',
    watermark: 'Bodycon',
    silhouette: 'CONTOURED COLUMN',
    fabric: 'Fine-Gauge Modal Silk Jersey',
    editorial: 'Refined long-sleeve mock-neck ruched bodycon midi dress styled with a tailored shoulder-draped blazer for contemporary polish.',
    studioDesc: 'Knitted in fine modal silk jersey with subtle side ruching and a modest mock collar for effortless daytime-to-evening structure.',
    price: 340,
    frontImg: 'https://images.unsplash.com/photo-1739544253639-7ce0e607c489?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1739544253639-7ce0e607c489?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1739544253639-7ce0e607c489?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-11-1', name: 'MOCK-NECK RUCHED BODYCON DRESS', price: 340, img: 'https://images.unsplash.com/photo-1739544253639-7ce0e607c489?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-11-2', name: 'TAILORED DRAPED BLAZER', price: 290, img: 'https://images.unsplash.com/photo-1739544253639-7ce0e607c489?auto=format&fit=crop&w=600&q=85', crop: 'center 30%' },
      { id: 'g-11-3', name: 'NEUTRAL POINTED PUMP', price: 195, img: 'https://images.unsplash.com/photo-1739544253639-7ce0e607c489?auto=format&fit=crop&w=600&q=85', crop: 'center 85%' }
    ]
  },
  {
    id: 'look-12',
    number: 'LOOK 12',
    collection: 'MODERN',
    category: 'Peplum',
    title: 'Rose Tiered Peplum Silhouette',
    watermark: 'Peplum',
    silhouette: 'FLARED WAIST PEPLUM',
    fabric: 'Handwoven Chanderi Cotton-Silk',
    editorial: 'Romantic blush-rose ruffled peplum silhouette blending structured bodice tailoring with soft cascading tiers.',
    studioDesc: 'Cut with an accented empire-to-waist peplum flare in featherweight cotton-silk, bringing airy volume to modern South Indian daywear.',
    price: 310,
    frontImg: 'https://images.unsplash.com/photo-1779406978830-0c12c95bfce3?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1779406978830-0c12c95bfce3?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1779406978830-0c12c95bfce3?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-12-1', name: 'ROSE TIERED PEPLUM DRESS', price: 310, img: 'https://images.unsplash.com/photo-1779406978830-0c12c95bfce3?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-12-2', name: 'CHANDERI SILK STOLE', price: 125, img: 'https://images.unsplash.com/photo-1779406978830-0c12c95bfce3?auto=format&fit=crop&w=600&q=85', crop: 'center 35%' },
      { id: 'g-12-3', name: 'PEARL DROP EARRINGS', price: 95, img: 'https://images.unsplash.com/photo-1779406978830-0c12c95bfce3?auto=format&fit=crop&w=600&q=85', crop: 'center 15%' }
    ]
  },
  {
    id: 'look-13',
    number: 'LOOK 13',
    collection: 'MODERN',
    category: 'Halter Neck',
    title: 'Obsidian Satin Halter Dress',
    watermark: 'Halter',
    silhouette: 'HIGH-NECK HALTER',
    fabric: '100% Heavy Mulberry Satin Silk',
    editorial: 'Sleek high-neck obsidian satin halter silhouette photographed in studio light for understated modern South Indian evening elegance.',
    studioDesc: 'Draped in luminous heavyweight mulberry satin with a clean high halter collar and fluid column movement.',
    price: 450,
    frontImg: 'https://images.unsplash.com/photo-1796039430556-16e0c0b8e8ee?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1796039430556-16e0c0b8e8ee?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1796039430556-16e0c0b8e8ee?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-13-1', name: 'OBSIDIAN SATIN HALTER DRESS', price: 450, img: 'https://images.unsplash.com/photo-1796039430556-16e0c0b8e8ee?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-13-2', name: 'SILK SATIN CLUTCH', price: 135, img: 'https://images.unsplash.com/photo-1796039430556-16e0c0b8e8ee?auto=format&fit=crop&w=600&q=85', crop: 'center 55%' },
      { id: 'g-13-3', name: 'SILVER FILIGREE STUDS', price: 110, img: 'https://images.unsplash.com/photo-1796039430556-16e0c0b8e8ee?auto=format&fit=crop&w=600&q=85', crop: 'center 16%' }
    ]
  },
  {
    id: 'look-14',
    number: 'LOOK 14',
    collection: 'MODERN',
    category: 'Indo-Western Gown',
    title: 'Emerald Pleated Indo-Western Gown',
    watermark: 'Gown',
    silhouette: 'FUSION DRAPED GOWN',
    fabric: '100% Pleated Mulberry Silk Satin',
    editorial: 'Architectural emerald pleated Indo-Western gown merging Kanjeevaram-inspired color richness with fluid red-carpet evening draping.',
    studioDesc: 'Knife-pleated forest emerald silk flows from a sculpted fusion bodice into a sweeping column skirt—modern South Indian couture at full scale.',
    price: 890,
    frontImg: 'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=900&q=85',
    closeupImg: 'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=900&q=85',
    backImg: 'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=900&q=85',
    garments: [
      { id: 'g-14-1', name: 'EMERALD INDO-WESTERN GOWN', price: 890, img: 'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=600&q=85', crop: 'center top' },
      { id: 'g-14-2', name: 'ZARI BELTED DRAPE CAPE', price: 240, img: 'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=600&q=85', crop: 'center 30%' },
      { id: 'g-14-3', name: 'EMERALD DROP CHANDELIER', price: 190, img: 'https://images.unsplash.com/photo-1756483500042-12c4444fc2f4?auto=format&fit=crop&w=600&q=85', crop: 'center 15%' }
    ]
  }
];

const ALL_GARMENTS = LOOKS.flatMap((look, lookIdx) =>
  look.garments.map((g, garmentIdx) => ({
    ...g,
    lookIdx,
    garmentIdx,
    lookNumber: look.number,
    lookTitle: look.title,
    fabric: look.fabric,
    category: look.category,
    collection: look.collection
  }))
);
