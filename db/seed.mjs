// First-run content for the database. scripts/build-seed-sql.mjs turns this into
// migrations/0002_seed.sql. After launch everything is edited from the admin panel,
// so changing this file later only affects brand-new databases.

export const settings = {
  businessName: 'Sunview Wall Arts Gallery',
  tagline: 'Art that transforms spaces.',
  intro:
    'We design, print, frame, and deliver beautiful wall art that brings style, inspiration, and personality to every space.',
  phone: '+94 76 382 9859',
  whatsapp: '+94 76 382 9859',
  email: 'sunviewadvertising@gmail.com',
  address: 'Sri Lanka',
  hours: 'Mon – Sat, 9.00 am – 7.00 pm',
  facebook: '',
  instagram: '',
  tiktok: '',
  announcement: 'Island-wide delivery  ·  Ready to hang  ·  Custom sizes on request',
  deliveryNote: 'Island-wide delivery in 3–7 working days. Every piece arrives ready to hang, hooks included.',
  paymentNote: 'No online payment needed. Send your order to us on WhatsApp and we will confirm the details, delivery and payment with you personally.',
}

export const collections = [
  {
    slug: 'floral',
    name: 'Floral Art',
    tagline: 'Blooms that never fade',
    description:
      'Lotus, lily, hibiscus and sunflower studies rendered in rich texture and gold leaf: the warmth of a garden, on your wall all year round.',
    styles: ['Lotus & Lily Art', 'Rose & Orchid Art', 'Sunflower Art', 'Hibiscus & Tropical Flowers', 'Botanical & Leaf Art', 'Floral 3D Relief Art'],
    cover: '/art/collection-floral.webp',
  },
  {
    slug: '3d-textured-relief',
    name: '3D Textured & Relief Art',
    tagline: 'Art you can almost touch',
    description:
      'Sculptural plaster looks, palette-knife ridges and gesso texture that catch the light and change through the day.',
    styles: ['3D Floral Relief Art', 'Sculptural Plaster Art', 'Palette Knife Art', 'Gesso Texture Art', 'Mixed Media Art'],
    cover: '/art/collection-3d-textured-relief.webp',
  },
  {
    slug: 'spiritual-religious',
    name: 'Spiritual & Religious Art',
    tagline: 'Calm, devotion and grace',
    description:
      'Serene Buddha portraits, Radha & Krishna, Shiva and devotional pieces that bring a sense of peace to prayer rooms and living spaces.',
    styles: ['Buddha Art', 'Hindu Deity Art', 'Radha & Krishna Art', 'Shiva Art', 'Religious Decorative Art'],
    cover: '/art/collection-spiritual-religious.webp',
  },
  {
    slug: 'cultural-traditional',
    name: 'Cultural & Traditional Art',
    tagline: 'Heritage, beautifully framed',
    description:
      'Kandyan motifs, Esala Perahera scenes and classical dancers celebrating the colour and craft of Sri Lankan and Asian tradition.',
    styles: ['Sri Lankan Kandyan Art', 'Esala Perahera Art', 'Traditional Heritage Art', 'Religious & Cultural Art', 'Asian Traditional Art'],
    cover: '/art/collection-cultural-traditional.webp',
  },
  {
    slug: 'modern-decorative',
    name: 'Modern Decorative Art',
    tagline: 'Quiet luxury for modern homes',
    description:
      'Minimal line work, arches, greenery and glowing still-life sets designed to complete a contemporary interior.',
    styles: ['Minimalist Line Art', 'Black & White Art', 'Luxury Modern Art', 'Typography Art', 'Contemporary Home Decor'],
    cover: '/art/collection-modern-decorative.webp',
  },
  {
    slug: 'abstract',
    name: 'Abstract Art',
    tagline: 'Colour, movement, emotion',
    description:
      'Expressive figures, bold geometry and textured abstracts that give a room energy and a talking point.',
    styles: ['Modern Abstract Art', 'Geometric Art', 'Minimalist Art', 'Textured Abstract Art', 'Contemporary Art'],
    cover: '/art/collection-abstract.webp',
  },
  {
    slug: 'nature-landscape',
    name: 'Nature & Landscape Art',
    tagline: 'Bring the outdoors in',
    description:
      'Tropical foliage, seascapes, waterfalls and wild places, the calm of nature for homes, offices and hotels.',
    styles: ['Mountain Landscapes', 'Ocean & Seascapes', 'Waterfalls', 'Forest & Nature', 'Wildlife Art'],
    cover: '/art/collection-nature-landscape.webp',
  },
]

// shape: single | double | triple | grid4 | five
// measure: 'overall' = sizes are the full arrangement, 'panel' = sizes are per panel
// sizes: width x height in inches; price null = "on request"
export const layouts = [
  { slug: 'single-portrait', name: 'Single Panel · Portrait', shape: 'single', measure: 'overall', sizes: [[20, 30, 6500], [24, 36, 8500], [32, 48, 11500]] },
  { slug: 'single-landscape', name: 'Single Panel · Landscape', shape: 'single', measure: 'overall', sizes: [[30, 20, 6500], [36, 24, 8500], [48, 32, 12500]] },
  { slug: 'single-wide', name: 'Single Panel · Wide', shape: 'single', measure: 'overall', sizes: [[48, 24, 9500], [60, 30, 13500], [72, 36, 18500], [98, 48, null]] },
  { slug: 'single-panoramic', name: 'Single Panel · Panoramic', shape: 'single', measure: 'overall', sizes: [[68, 20, 16500]] },
  { slug: 'double', name: 'Two Panels', shape: 'double', measure: 'overall', sizes: [[36, 30, 11500], [44, 36, 13500]] },
  { slug: 'triple-classic', name: 'Three Panels · Classic', shape: 'triple', measure: 'overall', sizes: [[48, 24, 13500], [60, 30, 15500], [72, 36, 18500]] },
  { slug: 'triple-grand', name: 'Three Panels · Grand', shape: 'triple', measure: 'overall', sizes: [[48, 27, 14500], [60, 33, 16500], [72, 40, 19500]] },
  { slug: 'triple-tall', name: 'Three Panels · Tall', shape: 'triple', measure: 'overall', sizes: [[45, 30, 14500], [54, 36, 17500], [60, 40, 18500]] },
  { slug: 'triple-slim', name: 'Three Panels · Slim Vertical', shape: 'triple', measure: 'panel', sizes: [[10, 30, 11500], [12, 36, 12500], [16, 48, 17500]] },
  { slug: 'triple-square', name: 'Three Panels · Square', shape: 'triple', measure: 'panel', sizes: [[15, 15, 11500], [18, 18, 12500], [22, 22, 14500]] },
  { slug: 'four-grid', name: 'Four Panels · Grid', shape: 'grid4', measure: 'panel', sizes: [[12, 12, 11500], [15, 15, 13500], [18, 18, 15500], [22, 22, 17500]] },
  { slug: 'five-staggered', name: 'Five Panels · Staggered', shape: 'five', measure: 'overall', sizes: [[50, 25, 14500], [60, 30, 16500], [70, 35, 19500]] },
]

const img = (code, room = false) =>
  room ? [`/art/${code}-room.webp`, `/art/${code}-poster.webp`] : [`/art/${code}-art.webp`, `/art/${code}-room.webp`, `/art/${code}-poster.webp`]

// [code, title, collection, default layout, description, extras]
export const artworks = [
  // Floral
  ['051', 'Midnight Bloom Duo', 'floral', 'double', 'Ivory and sapphire blossoms with gilded leaves, split across two tall panels. Elegant above a console or bed.'],
  ['053', 'Ivory Blossom Cascade', 'floral', 'single-portrait', 'A waterfall of pearl-white blossoms on golden branches. Soft, bright and endlessly calming.'],
  ['049', 'Golden Garden in Blue', 'floral', 'single-landscape', 'Oversized ivory and denim-blue flowers on a weathered gold ground. A statement piece for the sofa wall.', { badge: 'Bestseller' }],
  ['048', 'Sapphire & Gold Florals', 'floral', 'triple-tall', 'Three panels of layered blue, cream and gold blooms with a rich textured finish.'],
  ['069', 'Pastel Peony Trio', 'floral', 'triple-tall', 'Blush, sky and buttercream peonies in three tall panels. Light, airy and perfect for bedrooms.'],
  ['072', 'Blush Lotus Relief', 'floral', 'single-portrait', 'Pink lotus blooms and jade lily pads rising from a carved ivory relief background.'],
  ['075', 'Moonlit Lotus Pond', 'floral', 'single-portrait', 'Pearl lotus flowers glowing over a deep teal pond. Quiet, luxurious and serene.'],
  ['076', 'Tropical Bloom Trio', 'floral', 'triple-classic', 'Hibiscus, sunflower and lily, three vivid tropical portraits on a warm dark ground.'],
  ['077', 'Pink Stargazer Lilies', 'floral', 'single-portrait', 'Glossy stargazer lilies in fuchsia and gold, lit like a still-life photograph.'],
  ['073', 'Lotus on Teal', 'floral', 'single-portrait', 'A sculpted lotus bouquet with layered pads, set against velvet teal.'],
  ['079', 'Crimson Hibiscus', 'floral', 'single-portrait', 'The island flower in bold red, with glossy leaves and a moody backdrop.'],
  ['078', 'Sunflower Radiance', 'floral', 'single-portrait', 'Sunflowers and marigolds that bring instant warmth to dining rooms and kitchens.', { badge: 'New' }],
  // 3D textured
  ['052', 'Golden Blossom Tree', '3d-textured-relief', 'triple-classic', 'A gilded tree in full ivory blossom, sculpted texture spread across three panels. Pure luxury.', { featured: 1, badge: 'Bestseller' }],
  ['059', 'Ocean Waltz', '3d-textured-relief', 'single-portrait', 'A dancer swept into a curling cobalt wave, heavy palette-knife texture you can almost feel.'],
  ['060', 'Saffron Dancer', '3d-textured-relief', 'single-portrait', 'Movement in saffron, white and charcoal: a dancer mid-spin in sculpted, crackled texture.', { featured: 1 }],
  ['081', 'Sun & Moon Mandala', '3d-textured-relief', 'single-landscape', 'Sun and crescent moon in an ornate gilded medallion on blush marble. A timeless centrepiece.', { featured: 1, badge: 'New' }],
  ['080', 'The Royal Lion', '3d-textured-relief', 'single-panoramic', 'A majestic golden lion before carved trees of life, the Sunview signature piece for grand walls.', { featured: 1, room: true, badge: 'Signature' }],
  // Spiritual
  ['065', 'Radha Krishna · Eternal Melody', 'spiritual-religious', 'single-portrait', 'Radha and Krishna in a tender embrace, rich with jewel tones and gold detailing.', { featured: 1 }],
  ['068', 'Divine Dance Triptych', 'spiritual-religious', 'triple-grand', 'Radha Krishna flanked by two classical dancers, a celebration of devotion and rhythm in three panels.'],
  ['074', 'Golden Buddha Serenity', 'spiritual-religious', 'single-portrait', 'A peaceful Buddha portrait in washes of gold and amber. Brings stillness to any room.', { featured: 1, badge: 'Bestseller' }],
  // Cultural
  ['062', 'Kandyan Lotus Mandalas', 'cultural-traditional', 'four-grid', 'Four traditional Sri Lankan lotus motifs in gold and ivory on royal red.', { featured: 1 }],
  ['063', 'Kandyan Mandalas · Cascade', 'cultural-traditional', 'four-grid', 'The Kandyan lotus set hung in a playful staggered cascade.', { room: true }],
  ['064', 'Kandyan Mandala Column', 'cultural-traditional', 'four-grid', 'Four lotus motifs stacked in a slim column. Ideal for narrow walls and stairways.'],
  ['066', 'Bharatanatyam Grace', 'cultural-traditional', 'single-portrait', 'A classical dancer in vivid silk, raised in relief against textured terracotta.'],
  ['067', 'Dancer in Terracotta', 'cultural-traditional', 'single-portrait', 'A graceful mid-pose dancer in red and gold, with a warm hand-plastered look.'],
  // Modern decorative
  ['054', 'Arches & Greenery', 'modern-decorative', 'triple-classic', 'Soft arches, potted palms and gold accents, a calm modern set for living rooms.', { featured: 1 }],
  ['070', 'Glass Vase Tulips', 'modern-decorative', 'triple-slim', 'Tulips in glowing glass vases on black, three slim panels that shine on staircase walls.', { room: true }],
  ['071', 'Luminous Tulips', 'modern-decorative', 'triple-slim', 'Orange, white and pink tulips with sparkling vases, made for tall, narrow spaces.', { room: true }],
  // Abstract
  ['050', 'Bird of Paradise Sun', 'abstract', 'single-portrait', 'Geometric bands, a gold sun and bird-of-paradise leaves in bold tropical colour.'],
  ['057', 'Dancer of the Setting Sun', 'abstract', 'single-portrait', 'A silhouette dancing in a swirl of sunset hues and cherry blossom.'],
  ['058', 'The Red Umbrella', 'abstract', 'single-portrait', 'A woman in red walking into a textured silver storm. Striking and full of story.', { badge: 'Bestseller' }],
  // Nature
  ['055', 'Golden Tropics', 'nature-landscape', 'triple-classic', 'Tropical leaves and gilded suns on cream, three panels of easy greenery.'],
  ['056', 'Monstera & Moon', 'nature-landscape', 'triple-classic', 'Monstera, elephant ear and potted palms with golden moons, botanical calm for any room.'],
  ['061', 'Voyage of the Blue Sails', 'nature-landscape', 'single-portrait', 'A tall ship in cobalt sail riding textured waves under golden skies.'],
].map(([code, title, collection, layout, description, extra = {}], i) => ({
  code: `SV-${code}`,
  title,
  collection,
  layout,
  description,
  images: img(code, extra.room),
  featured: extra.featured ?? 0,
  badge: extra.badge ?? '',
  sort: i,
}))
