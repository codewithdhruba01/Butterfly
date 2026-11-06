// Default Liquor Catalog for Deshi Daru Store
export const DEFAULT_PRODUCTS = [
  // --- DESHI SPECIALS ---
  {
    id: "dd-01",
    name: "Mahua Deshi Royal Special",
    category: "Deshi Daru",
    price: 180,
    volume: "750ml",
    alcohol: "42.8%",
    stock: true,
    rating: 4.8,
    description: "Pure indigenous Mahua flower distilled traditional brew with smooth earthen aroma and authentic heritage kick.",
    image: "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=600&auto=format&fit=crop&q=80",
    badge: "Bestseller"
  },
  {
    id: "dd-02",
    name: "Santra Deshi No. 1",
    category: "Deshi Daru",
    price: 140,
    volume: "750ml",
    alcohol: "40%",
    stock: true,
    rating: 4.6,
    description: "Classic Deshi Santra punch infused with zesty orange botanicals and strong traditional spirit.",
    image: "https://images.unsplash.com/photo-1527061011665-3652c757a4d4?w=600&auto=format&fit=crop&q=80",
    badge: "Popular"
  },
  {
    id: "dd-03",
    name: "Deshi Gulab Khas Extract",
    category: "Deshi Daru",
    price: 160,
    volume: "750ml",
    alcohol: "38%",
    stock: true,
    rating: 4.7,
    description: "Fragrant rose petal distilled herbal desi wine spirit, cherished for smooth finish and royal aftertaste.",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&auto=format&fit=crop&q=80",
    badge: "Special"
  },
  {
    id: "dd-04",
    name: "Taadi Fresh Country Palm Wine",
    category: "Deshi Daru",
    price: 120,
    volume: "1000ml",
    alcohol: "8.5%",
    stock: false,
    rating: 4.9,
    description: "Naturally sweet and effervescent palm sap country nectar, fermented fresh in earthen pots.",
    image: "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=600&auto=format&fit=crop&q=80",
    badge: "Out of Stock"
  },

  // --- WHISKEY ---
  {
    id: "wh-01",
    name: "Royal Stag Deluxe Whiskey",
    category: "Whiskey",
    price: 520,
    volume: "750ml",
    alcohol: "42.8%",
    stock: true,
    rating: 4.7,
    description: "Seamless blend of imported scotch malts and chosen Indian grain spirits with woody notes.",
    image: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=600&auto=format&fit=crop&q=80",
    badge: "Popular"
  },
  {
    id: "wh-02",
    name: "Blenders Pride Rare Premium",
    category: "Whiskey",
    price: 920,
    volume: "750ml",
    alcohol: "42.8%",
    stock: true,
    rating: 4.9,
    description: "Expert blend of Scottish malt and Indian grain spirit, delicate peat and fruit notes.",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=600&auto=format&fit=crop&q=80",
    badge: "Top Rated"
  },
  {
    id: "wh-03",
    name: "McDowell's No. 1 Reserve",
    category: "Whiskey",
    price: 480,
    volume: "750ml",
    alcohol: "42.8%",
    stock: true,
    rating: 4.5,
    description: "India's highest selling reserve whiskey with balanced golden amber warmth and gentle caramel finish.",
    image: "https://images.unsplash.com/photo-1574096079513-d8259312b785?w=600&auto=format&fit=crop&q=80",
    badge: ""
  },
  {
    id: "wh-04",
    name: "Signature Rare Aged Oak",
    category: "Whiskey",
    price: 1150,
    volume: "750ml",
    alcohol: "42.8%",
    stock: false,
    rating: 4.8,
    description: "Matured in imported oak casks for a rich amber sheen and deep honey-nut taste profile.",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=600&auto=format&fit=crop&q=80",
    badge: "Out of Stock"
  },

  // --- RUM ---
  {
    id: "rm-01",
    name: "Old Monk Legend XXX Dark Rum",
    category: "Rum",
    price: 460,
    volume: "750ml",
    alcohol: "42.8%",
    stock: true,
    rating: 5.0,
    description: "The timeless national favorite dark rum, velvety vanilla aroma, coffee hints, and legendary punch.",
    image: "https://images.unsplash.com/photo-1614313511387-1436a4480ebb?w=600&auto=format&fit=crop&q=80",
    badge: "Legendary"
  },
  {
    id: "rm-02",
    name: "Captain Morgan Original Spiced",
    category: "Rum",
    price: 780,
    volume: "750ml",
    alcohol: "35%",
    stock: true,
    rating: 4.6,
    description: "Distilled Caribbean rum spiked with real cassia bark, clove, and sweet vanilla spice.",
    image: "https://images.unsplash.com/photo-1516997121675-4c2d1684aa3e?w=600&auto=format&fit=crop&q=80",
    badge: ""
  },
  {
    id: "rm-03",
    name: "Bacardi Superior White Rum",
    category: "Rum",
    price: 850,
    volume: "750ml",
    alcohol: "40%",
    stock: true,
    rating: 4.7,
    description: "Light and aromatically balanced white rum with floral almond and fruit notes, ideal for cocktails.",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=600&auto=format&fit=crop&q=80",
    badge: ""
  },

  // --- BEER ---
  {
    id: "br-01",
    name: "Kingfisher Ultra Max Premium",
    category: "Beer",
    price: 180,
    volume: "650ml",
    alcohol: "6.5%",
    stock: true,
    rating: 4.7,
    description: "Crisp golden lager brewed with imported pilsen malt for the smoothest strong refreshment.",
    image: "https://images.unsplash.com/photo-1608270191754-051838621d95?w=600&auto=format&fit=crop&q=80",
    badge: "Chilled"
  },
  {
    id: "br-02",
    name: "Bira 91 White Ale",
    category: "Beer",
    price: 210,
    volume: "500ml",
    alcohol: "4.9%",
    stock: true,
    rating: 4.8,
    description: "Low bitterness cloudy wheat beer with refreshing citrus orange and spiced coriander notes.",
    image: "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=600&auto=format&fit=crop&q=80",
    badge: "Craft"
  },
  {
    id: "br-03",
    name: "Budweiser Magnum Strong",
    category: "Beer",
    price: 230,
    volume: "650ml",
    alcohol: "6.5%",
    stock: true,
    rating: 4.8,
    description: "Aged over authentic beechwood chips for a clean, crisp, and robust full-bodied malt flavor.",
    image: "https://images.unsplash.com/photo-1584225064785-c62a8b43d148?w=600&auto=format&fit=crop&q=80",
    badge: "Popular"
  },
  {
    id: "br-04",
    name: "Tuborg Strong Pilsner",
    category: "Beer",
    price: 160,
    volume: "650ml",
    alcohol: "6.8%",
    stock: false,
    rating: 4.5,
    description: "Rich malt brew with easy pull-tab cap and crisp hoppy finish.",
    image: "https://images.unsplash.com/photo-1567696911980-2eed69a46042?w=600&auto=format&fit=crop&q=80",
    badge: "Out of Stock"
  },

  // --- VODKA ---
  {
    id: "vd-01",
    name: "Magic Moments Green Apple",
    category: "Vodka",
    price: 590,
    volume: "750ml",
    alcohol: "37.5%",
    stock: true,
    rating: 4.7,
    description: "Crisp and juicy green apple aroma distilled with pure grain alcohol for a playful kick.",
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80",
    badge: "Cocktail Pick"
  },
  {
    id: "vd-02",
    name: "Smirnoff Triple Distilled No. 21",
    category: "Vodka",
    price: 720,
    volume: "750ml",
    alcohol: "40%",
    stock: true,
    rating: 4.6,
    description: "Filtered 10 times through silver birch charcoal for extraordinary clarity and crisp neutrality.",
    image: "https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?w=600&auto=format&fit=crop&q=80",
    badge: ""
  },

  // --- WINE ---
  {
    id: "wn-01",
    name: "Sula Dindori Reserve Shiraz",
    category: "Wine",
    price: 980,
    volume: "750ml",
    alcohol: "13.5%",
    stock: true,
    rating: 4.9,
    description: "Full-bodied red wine matured in American oak with rich aromas of dark cherries, spice, and vanilla.",
    image: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=600&auto=format&fit=crop&q=80",
    badge: "Premium"
  },
  {
    id: "wn-02",
    name: "Fratelli Classic Chenin Blanc",
    category: "Wine",
    price: 750,
    volume: "750ml",
    alcohol: "12%",
    stock: true,
    rating: 4.6,
    description: "Crisp Indian white wine with fragrant tropical pineapple and green apple mineral notes.",
    image: "https://images.unsplash.com/photo-1558001373-7b93ee48ffa0?w=600&auto=format&fit=crop&q=80",
    badge: ""
  },

  // --- GIN ---
  {
    id: "gn-01",
    name: "Greater Than London Dry Gin",
    category: "Gin",
    price: 1050,
    volume: "750ml",
    alcohol: "42.8%",
    stock: true,
    rating: 4.8,
    description: "Crafted in copper stills with juniper berries, coriander seeds, fennel, and ginger root.",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=600&auto=format&fit=crop&q=80",
    badge: "Artisanal"
  }
];

export const CATEGORIES = [
  "All",
  "Deshi Daru",
  "Whiskey",
  "Rum",
  "Beer",
  "Vodka",
  "Wine",
  "Gin"
];

