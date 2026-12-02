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
  { slug: 'single-portrait', name: 'Single Panel · Portrait', shape: 'single', measure: 'overall', sizes: [[20, 30, 6500], [24, 36, 8500], [29, 44, null], [32, 48, 11500], [36, 54, null], [40, 60, null]] },
  { slug: 'single-landscape', name: 'Single Panel · Landscape', shape: 'single', measure: 'overall', sizes: [[30, 20, 6500], [36, 24, 8500], [48, 32, 12500], [60, 40, null]] },
  { slug: 'single-wide', name: 'Single Panel · Wide', shape: 'single', measure: 'overall', sizes: [[48, 24, 9500], [60, 30, 13500], [72, 36, 18500], [98, 48, null]] },
  { slug: 'single-panoramic', name: 'Single Panel · Panoramic', shape: 'single', measure: 'overall', sizes: [[68, 20, 16500]] },
  { slug: 'double', name: 'Two Panels', shape: 'double', measure: 'overall', sizes: [[36, 30, 11500], [44, 36, 13500], [60, 50, null]] },
  { slug: 'triple-classic', name: 'Three Panels · Classic', shape: 'triple', measure: 'overall', sizes: [[36, 18, null], [48, 24, 13500], [60, 30, 15500], [72, 36, 18500]] },
  { slug: 'triple-grand', name: 'Three Panels · Grand', shape: 'triple', measure: 'overall', sizes: [[48, 27, 14500], [60, 33, 16500], [72, 40, 19500]] },
  { slug: 'triple-tall', name: 'Three Panels · Tall', shape: 'triple', measure: 'overall', sizes: [[45, 30, 14500], [54, 36, 17500], [60, 40, 18500]] },
  { slug: 'triple-slim', name: 'Three Panels · Slim Vertical', shape: 'triple', measure: 'panel', sizes: [[10, 30, 11500], [12, 36, 12500], [16, 48, 17500]] },
  { slug: 'triple-square', name: 'Three Panels · Square', shape: 'triple', measure: 'panel', sizes: [[15, 15, 11500], [18, 18, 12500], [22, 22, 14500]] },
  { slug: 'four-grid', name: 'Four Panels · Grid', shape: 'grid4', measure: 'panel', sizes: [[12, 12, 11500], [15, 15, 13500], [18, 18, 15500], [22, 22, 17500]] },
  { slug: 'five-staggered', name: 'Five Panels · Staggered', shape: 'five', measure: 'overall', sizes: [[50, 25, 14500], [60, 30, 16500], [70, 35, 19500], [80, 40, null]] },
  // Added December 2026 for pieces whose panels hang one above the other / as a set of squares
  { slug: 'triple-stacked', name: 'Three Panels · Stacked', shape: 'stack3', measure: 'overall', sizes: [[24, 48, 13500], [30, 60, 15500], [36, 72, 18500]] },
  { slug: 'four-column', name: 'Four Panels · Column', shape: 'column4', measure: 'panel', sizes: [[12, 12, 11500], [15, 15, 13500], [18, 18, 15500], [22, 22, 17500]] },
  { slug: 'nine-squares', name: 'Nine Panels · Squares', shape: 'grid9', measure: 'panel', sizes: [[12, 12, null], [15, 15, null]] },
]

// The sizes printed on each artwork's poster (images/<code>.png). Customers only see these.
// [layout slug, 'WxH ...'] with width x height in inches, as stored in the layout above.
const P = {
  wide: ['single-wide', '48x24 60x30 72x36 98x48'],
  portrait: ['single-portrait', '20x30 24x36 32x48 40x60'],
  portraitAlt: ['single-portrait', '20x30 24x36 29x44 36x54'],
  landscape: ['single-landscape', '30x20 36x24 48x32 60x40'],
  panoramic: ['single-panoramic', '68x20'],
  double: ['double', '36x30 44x36 60x50'],
  classic: ['triple-classic', '48x24 60x30 72x36'],
  classic4: ['triple-classic', '36x18 48x24 60x30 72x36'],
  grand: ['triple-grand', '48x27 60x33 72x40'],
  tall: ['triple-tall', '45x30 54x36 60x40'],
  slim: ['triple-slim', '10x30 12x36 16x48'],
  square3: ['triple-square', '15x15 18x18 22x22'],
  stacked: ['triple-stacked', '24x48 30x60 36x72'],
  grid4: ['four-grid', '12x12 15x15 18x18 22x22'],
  column4: ['four-column', '12x12 15x15 18x18 22x22'],
  five: ['five-staggered', '50x25 60x30 70x35 80x40'],
  squares9: ['nine-squares', '12x12 15x15'],
}
export const posterSizes = {
  '020': [P.grand], '021': [P.grand], '022': [P.wide], '023': [P.wide], '024': [P.classic], '025': [P.classic, P.wide],
  '026': [P.wide], '027': [P.five], '028': [P.five], '029': [P.five], '030': [P.wide], '031': [P.wide], '032': [P.wide],
  '033': [P.classic, P.wide], '034': [P.classic, P.wide], '035': [P.landscape], '036': [P.classic], '037': [P.classic],
  '038': [P.wide], '039': [P.classic], '040': [P.tall], '041': [P.portrait], '042': [P.portrait], '043': [P.portrait],
  '044': [P.portrait], '045': [P.portrait], '046': [P.square3], '047': [P.grand], '048': [P.grand], '049': [P.landscape],
  '050': [P.portrait], '051': [P.double], '052': [P.classic], '053': [P.stacked], '054': [P.classic], '055': [P.classic],
  '056': [P.classic], '057': [P.portrait], '058': [P.portrait], '059': [P.portrait], '060': [P.portrait], '061': [P.portrait],
  '062': [P.grid4], '063': [P.grid4], '064': [P.column4], '065': [P.portrait], '066': [P.portrait], '067': [P.portrait],
  '068': [P.classic], '069': [P.tall], '070': [P.slim], '071': [P.squares9], '072': [P.portrait], '073': [P.portrait],
  '074': [P.portrait], '075': [P.portrait], '076': [P.classic4], '077': [P.portrait], '078': [P.portrait], '079': [P.portrait],
  '080': [P.wide], '081': [P.landscape], '082': [P.wide], '083': [P.wide], '084': [P.panoramic], '085': [P.portrait],
  '086': [P.classic4, P.portraitAlt], '087': [P.classic4, P.portraitAlt],
}

// Recommended layouts corrected to match the posters: code -> layout the first release used
export const layoutFixes = { '048': 'triple-tall', '053': 'single-portrait', '064': 'four-grid', '068': 'triple-grand', '071': 'triple-slim', '080': 'single-panoramic' }

const img = (code, room = false) =>
  room ? [`/art/${code}-room.webp`, `/art/${code}-poster.webp`] : [`/art/${code}-art.webp`, `/art/${code}-room.webp`, `/art/${code}-poster.webp`]

// [code, title, collection, default layout, description, extras]
export const artworks = [
  // Floral
  ['051', 'Midnight Bloom Duo', 'floral', 'double', 'Ivory and sapphire blossoms with gilded leaves, split across two tall panels. Elegant above a console or bed.'],
  ['053', 'Ivory Blossom Cascade', 'floral', 'triple-stacked', 'A waterfall of pearl-white blossoms on golden branches, in three panels hung one above the other. Soft, bright and endlessly calming.'],
  ['049', 'Golden Garden in Blue', 'floral', 'single-landscape', 'Oversized ivory and denim-blue flowers on a weathered gold ground. A statement piece for the sofa wall.', { badge: 'Bestseller' }],
  ['048', 'Sapphire & Gold Florals', 'floral', 'triple-grand', 'Three panels of layered blue, cream and gold blooms with a rich textured finish.'],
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
  ['080', 'The Royal Lion', '3d-textured-relief', 'single-wide', 'A majestic golden lion before carved trees of life, the Sunview signature piece for grand walls.', { featured: 1, room: true, badge: 'Signature' }],
  // Spiritual
  ['065', 'Radha Krishna · Eternal Melody', 'spiritual-religious', 'single-portrait', 'Radha and Krishna in a tender embrace, rich with jewel tones and gold detailing.', { featured: 1 }],
  ['068', 'Divine Dance Triptych', 'spiritual-religious', 'triple-classic', 'Radha Krishna flanked by two classical dancers, a celebration of devotion and rhythm in three panels.'],
  ['074', 'Golden Buddha Serenity', 'spiritual-religious', 'single-portrait', 'A peaceful Buddha portrait in washes of gold and amber. Brings stillness to any room.', { featured: 1, badge: 'Bestseller' }],
  // Cultural
  ['062', 'Kandyan Lotus Mandalas', 'cultural-traditional', 'four-grid', 'Four traditional Sri Lankan lotus motifs in gold and ivory on royal red.', { featured: 1 }],
  ['063', 'Kandyan Mandalas · Cascade', 'cultural-traditional', 'four-grid', 'The Kandyan lotus set hung in a playful staggered cascade.', { room: true }],
  ['064', 'Kandyan Mandala Column', 'cultural-traditional', 'four-column', 'Four lotus motifs stacked in a slim column. Ideal for narrow walls and stairways.'],
  ['066', 'Bharatanatyam Grace', 'cultural-traditional', 'single-portrait', 'A classical dancer in vivid silk, raised in relief against textured terracotta.'],
  ['067', 'Dancer in Terracotta', 'cultural-traditional', 'single-portrait', 'A graceful mid-pose dancer in red and gold, with a warm hand-plastered look.'],
  // Modern decorative
  ['054', 'Arches & Greenery', 'modern-decorative', 'triple-classic', 'Soft arches, potted palms and gold accents, a calm modern set for living rooms.', { featured: 1 }],
  ['070', 'Glass Vase Tulips', 'modern-decorative', 'triple-slim', 'Tulips in glowing glass vases on black, three slim panels that shine on staircase walls.', { room: true }],
  ['071', 'Luminous Tulips', 'modern-decorative', 'nine-squares', 'Orange, white and pink tulips with sparkling vases on nine square panels, hung in three columns for tall, narrow spaces.', { room: true }],
  // Abstract
  ['050', 'Bird of Paradise Sun', 'abstract', 'single-portrait', 'Geometric bands, a gold sun and bird-of-paradise leaves in bold tropical colour.'],
  ['057', 'Dancer of the Setting Sun', 'abstract', 'single-portrait', 'A silhouette dancing in a swirl of sunset hues and cherry blossom.'],
  ['058', 'The Red Umbrella', 'abstract', 'single-portrait', 'A woman in red walking into a textured silver storm. Striking and full of story.', { badge: 'Bestseller' }],
  // Nature
  ['055', 'Golden Tropics', 'nature-landscape', 'triple-classic', 'Tropical leaves and gilded suns on cream, three panels of easy greenery.'],
  ['056', 'Monstera & Moon', 'nature-landscape', 'triple-classic', 'Monstera, elephant ear and potted palms with golden moons, botanical calm for any room.'],
  ['061', 'Voyage of the Blue Sails', 'nature-landscape', 'single-portrait', 'A tall ship in cobalt sail riding textured waves under golden skies.'],

  // ---- Added December 2026 (also inserted into existing databases by migrations/0003) ----
  // Floral
  ['025', 'Cherry Blossom Branches', 'floral', 'triple-classic', 'Blush cherry blossoms drifting from a golden trunk across three bright panels. Fresh, soft and full of spring.', { added: 1, badge: 'New' }],
  ['036', 'Magnolia Trio', 'floral', 'triple-classic', 'Creamy magnolias on smoky grey, sculpted petals with deep green leaves. Quietly elegant for living and dining rooms.', { added: 1 }],
  ['037', 'White Bloom Triptych', 'floral', 'triple-classic', 'Oversized ivory flowers with bronze leaves over a dripping silver-and-rust ground.', { added: 1 }],
  ['041', 'Golden Calla Lilies', 'floral', 'single-portrait', 'Pearl calla lilies on curling gold stems, raised from a textured cream background.', { added: 1 }],
  ['047', 'Pastel Butterfly Blooms', 'floral', 'triple-grand', 'A blue butterfly, golden blossoms and a rainbow peony, three cheerful 3D-look panels for bedrooms and lounges.', { added: 1 }],
  ['035', 'Golden Lotus Pond', 'floral', 'single-landscape', 'Glowing champagne lotus flowers over teal water flecked with gold. Calm, rich and luxurious.', { added: 1, room: true }],
  // 3D textured
  ['024', 'Blossom Muse Triptych', '3d-textured-relief', 'triple-classic', 'Serene sculpted faces wrapped in ivory and saffron blossoms, a soft 3D relief look across three panels.', { added: 1, featured: 1, badge: 'New' }],
  ['031', 'Lotus Garden Relief', '3d-textured-relief', 'single-wide', 'Rows of carved lotus flowers and leaves in warm peach and ivory, like a hand-plastered wall.', { added: 1 }],
  ['022', 'Twin Ivory Elephants', '3d-textured-relief', 'single-wide', 'Two ivory elephants with gilded tusks, carved against a lace-like floral relief. A grand piece for long walls.', { added: 1, room: true }],
  ['023', 'The Ivory Lion', '3d-textured-relief', 'single-wide', 'A proud white lion with a flowing gold-tipped mane before stone walls and trees of life.', { added: 1, room: true }],
  ['026', 'Lion Guardian Mural', '3d-textured-relief', 'single-wide', 'The ivory lion as a lobby-scale mural, made for hotels, offices and grand entrances.', { added: 1, room: true }],
  // Spiritual
  ['042', 'Lotus Buddha', 'spiritual-religious', 'single-portrait', 'A pearl-white Buddha holding a pink lotus within a golden halo of blossoms.', { added: 1, featured: 1, badge: 'New' }],
  ['043', 'Buddha Beneath the Bodhi Tree', 'spiritual-religious', 'single-portrait', 'The Buddha in saffron robes, meditating under the Bodhi tree in a garden of flowers.', { added: 1 }],
  ['044', 'Cosmic Buddha', 'spiritual-religious', 'single-portrait', 'A peaceful Buddha among deep-blue galaxies, holding a glowing light. Perfect for meditation spaces.', { added: 1 }],
  ['045', 'Buddha in the Clouds', 'spiritual-religious', 'single-portrait', 'A serene Buddha rising from golden clouds under a starry sky.', { added: 1 }],
  // Cultural
  ['030', 'Golden Lanka Heritage', 'cultural-traditional', 'single-wide', 'Sun and moon in a golden embrace, with a stupa, Sigiriya and elephants: Sri Lankan heritage in carved gold.', { added: 1, featured: 1 }],
  ['032', 'Esala Perahera Procession', 'cultural-traditional', 'single-wide', 'Kandyan dancers, drummers and decorated tuskers before the Temple of the Tooth, in vivid relief.', { added: 1, room: true }],
  ['082', 'Perahera in Green & Gold', 'cultural-traditional', 'single-wide', 'A Perahera procession framed with lotus flowers and golden scrollwork on emerald green.', { added: 1, room: true }],
  ['084', 'Kandyan Perahera Panorama', 'cultural-traditional', 'single-panoramic', 'A long panoramic Perahera in royal red and gold, ideal above sofas and in hallways.', { added: 1, room: true }],
  // Modern decorative
  ['020', 'Mustard & Teal Vases', 'modern-decorative', 'triple-grand', 'Sculptural vases in mustard, olive and teal with dried flowers. A bold, modern still-life set.', { added: 1 }],
  ['021', 'Ivory Vases & Greenery', 'modern-decorative', 'triple-grand', 'White and emerald vases with monstera, orchids and tulips. Fresh and calm for modern homes.', { added: 1 }],
  ['033', 'Black & Gold Leaves', 'modern-decorative', 'single-wide', 'Black, white and gold leaves fanned across a soft cream panel. Modern luxury in one statement piece.', { added: 1 }],
  ['034', 'Black & Gold Leaves Trio', 'modern-decorative', 'triple-classic', 'The black, white and gold leaf design split across three panels.', { added: 1 }],
  ['039', 'Golden Tulip Trio', 'modern-decorative', 'triple-classic', 'Metallic gold tulips and sweeping leaves on textured charcoal, three panels of drama.', { added: 1 }],
  ['038', 'Golden Tulips on Black', 'modern-decorative', 'single-wide', 'Gold tulips in deep relief on charcoal, one long panel for grand sofa walls.', { added: 1, room: true }],
  ['046', 'Vase Trio Staircase', 'modern-decorative', 'triple-square', 'Three square vase still-lifes hung as a rising set, made for staircase walls.', { added: 1, room: true }],
  ['086', 'Summer Cocktails', 'modern-decorative', 'triple-classic', 'Splashing cocktails with cherries, lemon and mint. A lively set for dining rooms, bars and cafés.', { added: 1 }],
  ['087', 'Fruit Splash Trio', 'modern-decorative', 'triple-classic', 'Fresh fruit bursting from crystal bowls on deep green. Bright, juicy colour for kitchens and dining spaces.', { added: 1 }],
  // Abstract
  ['040', 'Faces of Colour', 'abstract', 'triple-tall', 'Mosaic faces in jewel tones and gold, three tall panels full of pattern and expression.', { added: 1 }],
  ['029', 'Celestial Sun & Moon', 'abstract', 'five-staggered', 'A golden sun and crescent moon swirling through a starry indigo sky, across five staggered panels.', { added: 1 }],
  // Nature
  ['027', 'Seven White Horses', 'nature-landscape', 'five-staggered', 'Seven white horses galloping through the surf at sunrise, a symbol of energy and success across five panels.', { added: 1, featured: 1, badge: 'New' }],
  ['028', 'Rainforest Elephant Family', 'nature-landscape', 'five-staggered', 'A mother, father and calf walking through sunlit rainforest, spread over five staggered panels.', { added: 1 }],
  ['085', 'Elephant Family Portrait', 'nature-landscape', 'single-portrait', 'An elephant family on a forest path in golden morning light.', { added: 1 }],
  ['083', 'Elephants of the Wild', 'nature-landscape', 'single-wide', 'An elephant herd emerging from deep green jungle, a wide piece for long walls.', { added: 1, room: true }],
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
  added: extra.added ?? 0,
}))
