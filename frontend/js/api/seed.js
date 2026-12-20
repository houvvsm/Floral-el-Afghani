/* ==========================================================================
   Floral El Afghani — Seed Data (Mock Backend Only)
   WARNING: Demo accounts and seed data MUST NEVER ship with USE_MOCK = false.
   ========================================================================== */

import { CONFIG } from "../config.js";
import { sha256Hex } from "../utils.js";

const LEGACY_PRODUCTS = [
  {
    id: "armani-you-30ml",
    num: "N° 01",
    name: "Armani You 30ml",
    category: "homme",
    subCategory: null,
    price: 100,
    format: "Eau de Parfum · 30 ml",
    image: "../assets/perfume-homme.jpg",
    intensity: 86,
    longevity: 88,
    chord: { fr: "Cardamome · Sauge · Châtaigne", en: "Cardamom · Sage · Chestnut" },
    description: {
      fr: "Un accord magnétique où la chaleur épicée de la cardamome rencontre une vanille ambrée et boisée, pensé pour laisser une empreinte moderne et assurée.",
      en: "A magnetic accord where spiced cardamom meets warm ambered vanilla, crafted to leave a modern and confident trail."
    },
    notes: {
      top: { fr: "Cardamome, Poivre Rose, Violette", en: "Cardamom, Pink Pepper, Violet" },
      heart: { fr: "Sauge, Cannelle, Lavande", en: "Sage, Cinnamon, Lavender" },
      base: { fr: "Vanille, Châtaigne Glacée, Ambre", en: "Vanilla, Candied Chestnut, Amber" }
    }
  },
  {
    id: "dior-intense-30ml",
    num: "N° 02",
    name: "Dior Intense 30ml",
    category: "homme",
    subCategory: null,
    price: 100,
    format: "Eau de Parfum · 30 ml",
    image: "../assets/perfume-homme.jpg",
    intensity: 90,
    longevity: 92,
    chord: { fr: "Iris Poudré · Ambrette · Cèdre", en: "Powdery Iris · Ambrette · Cedar" },
    description: {
      fr: "Une composition nocturne et racée dominée par l'iris noble, enveloppée de bois de cèdre de Virginie et de vétiver.",
      en: "A nocturnal, tailored composition anchored by noble iris, wrapped in Virginia cedarwood and vetiver."
    },
    notes: {
      top: { fr: "Lavande, Bergamote", en: "Lavender, Bergamot" },
      heart: { fr: "Iris Poudré, Ambrette, Poire", en: "Powdery Iris, Ambrette, Pear" },
      base: { fr: "Cèdre de Virginie, Vétiver", en: "Virginia Cedar, Vetiver" }
    }
  },
  {
    id: "lacoste-blanc-30ml",
    num: "N° 03",
    name: "Lacoste Blanc 30ml",
    category: "homme",
    subCategory: null,
    price: 100,
    format: "Eau de Parfum · 30 ml",
    image: "../assets/perfume-homme.jpg",
    intensity: 74,
    longevity: 80,
    chord: { fr: "Pamplemousse · Romarin · Daim", en: "Grapefruit · Rosemary · Suede" },
    description: {
      fr: "Une fraîcheur lumineuse et épurée mêlant agrumes vifs, herbes aromatiques et un fond boisé-daim d'une grande élégance.",
      en: "A crisp, architectural freshness blending vibrant citrus, aromatic herbs, and a clean suede-wood drydown."
    },
    notes: {
      top: { fr: "Pamplemousse, Romarin, Cardamome", en: "Grapefruit, Rosemary, Cardamom" },
      heart: { fr: "Ylang-Ylang, Tubéreuse", en: "Ylang-Ylang, Tuberose" },
      base: { fr: "Cèdre, Daim, Vétiver", en: "Cedarwood, Suede, Vetiver" }
    }
  },
  {
    id: "tom-ford-30ml",
    num: "N° 04",
    name: "Tom Ford 30ml",
    category: "homme",
    subCategory: null,
    price: 100,
    format: "Extrait · 30 ml",
    image: "../assets/perfume-homme.jpg",
    intensity: 95,
    longevity: 94,
    chord: { fr: "Safran · Bois de Oud · Ambre Gris", en: "Saffron · Oud Wood · Ambergris" },
    description: {
      fr: "Notre sillage le plus sculptural : un dialogue intense entre le safran doré, le bois de oud fumé et l'ambre gris.",
      en: "Our most sculptural trail: an intense dialogue between golden saffron, smoked oud wood, and ambergris."
    },
    notes: {
      top: { fr: "Safran, Poivre Noir, Bergamote", en: "Saffron, Black Pepper, Bergamot" },
      heart: { fr: "Bois de Oud, Rose Noire, Encens", en: "Oud Wood, Black Rose, Incense" },
      base: { fr: "Ambre Gris, Santal, Fève Tonka", en: "Ambergris, Sandalwood, Tonka Bean" }
    }
  },
  {
    id: "coco-mademoiselle-30ml",
    num: "N° 05",
    name: "Coco Mademoiselle 30ml",
    category: "femme",
    subCategory: null,
    price: 100,
    format: "Eau de Parfum · 30 ml",
    image: "../assets/perfume-femme.jpg",
    intensity: 85,
    longevity: 89,
    chord: { fr: "Orange Sanguine · Rose · Patchouli", en: "Blood Orange · Rose · Patchouli" },
    description: {
      fr: "Un chypré floral solaire où l'éclat des agrumes s'unit à un cœur de rose de Mai et un patchouli soyeux.",
      en: "A luminous floral chypre uniting sparkling citrus with May rose and velvety patchouli."
    },
    notes: {
      top: { fr: "Orange Sanguine, Mandarine, Bergamote", en: "Blood Orange, Mandarin, Bergamot" },
      heart: { fr: "Rose de Mai, Jasmin, Ylang-Ylang", en: "May Rose, Jasmine, Ylang-Ylang" },
      base: { fr: "Patchouli, Vanille, Musc Blanc", en: "Patchouli, Vanilla, White Musk" }
    }
  },
  {
    id: "jadore-30ml",
    num: "N° 06",
    name: "J’adore 30ml",
    category: "femme",
    subCategory: null,
    price: 100,
    format: "Eau de Parfum · 30 ml",
    image: "../assets/perfume-femme.jpg",
    intensity: 82,
    longevity: 86,
    chord: { fr: "Poire · Jasmin Sambac · Musc", en: "Pear · Jasmine Sambac · Musk" },
    description: {
      fr: "Un bouquet floral doré d'une féminité absolue, sculpté autour du jasmin sambac et de la tubéreuse.",
      en: "A golden floral bouquet of pure femininity, sculpted around jasmine sambac and tuberose."
    },
    notes: {
      top: { fr: "Poire, Melon, Pêche, Bergamote", en: "Pear, Melon, Peach, Bergamot" },
      heart: { fr: "Jasmin Sambac, Muguet, Tubéreuse", en: "Jasmine Sambac, Lily, Tuberose" },
      base: { fr: "Musc, Vanille, Cèdre", en: "Musk, Vanilla, Cedar" }
    }
  },
  {
    id: "la-vie-est-belle-30ml",
    num: "N° 07",
    name: "La vie est belle 30ml",
    category: "femme",
    subCategory: null,
    price: 100,
    format: "Eau de Parfum · 30 ml",
    image: "../assets/perfume-femme.jpg",
    intensity: 88,
    longevity: 91,
    chord: { fr: "Iris Pallida · Fleur d'Oranger · Praline", en: "Iris Pallida · Orange Blossom · Praline" },
    description: {
      fr: "Une gourmandise florale raffinée portée par l'iris pallida, la fleur d'oranger et une touche de praline vanillée.",
      en: "A refined floral gourmand carried by iris pallida, orange blossom, and warm vanilla praline."
    },
    notes: {
      top: { fr: "Cassis, Poire", en: "Blackcurrant, Pear" },
      heart: { fr: "Iris Pallida, Jasmin, Fleur d'Oranger", en: "Iris Pallida, Jasmine, Orange Blossom" },
      base: { fr: "Praline, Vanille, Patchouli", en: "Praline, Vanilla, Patchouli" }
    }
  },
  {
    id: "scandal-femme-30ml",
    num: "N° 08",
    name: "Scandal Femme 30ml",
    category: "femme",
    subCategory: null,
    price: 100,
    format: "Eau de Parfum · 30 ml",
    image: "../assets/perfume-femme.jpg",
    intensity: 90,
    longevity: 90,
    chord: { fr: "Miel Doré · Gardénia · Patchouli", en: "Golden Honey · Gardenia · Patchouli" },
    description: {
      fr: "Audacieux et captivant : un miel doré enveloppant relevé par la fraîcheur du gardénia et la profondeur du patchouli.",
      en: "Bold and captivating: enveloping golden honey lifted by fresh gardenia and deep patchouli."
    },
    notes: {
      top: { fr: "Orange Sanguine, Mandarine", en: "Blood Orange, Mandarin" },
      heart: { fr: "Miel Doré, Gardénia, Jasmin", en: "Golden Honey, Gardenia, Jasmine" },
      base: { fr: "Cire d'Abeille, Caramel, Patchouli", en: "Beeswax, Caramel, Patchouli" }
    }
  },
  {
    id: "diffuseur-bureau-vanille",
    num: "N° 09",
    name: "Diffuseur Bureau Vanille",
    category: "diffuseur",
    subCategory: "bureau",
    price: 49,
    format: "Diffuseur · Bureau",
    image: "../assets/diffuser.jpg",
    intensity: 76,
    longevity: 85,
    chord: { fr: "Vanille Bourbon · Bois Doux", en: "Bourbon Vanilla · Soft Woods" },
    description: {
      fr: "Conçu pour apaiser et structurer l'atmosphère de votre espace de travail grâce à une vanille bourbon douce et boisée.",
      en: "Crafted to calm and elevate your workspace atmosphere with smooth, woody Bourbon vanilla."
    },
    notes: {
      top: { fr: "Sucre Vanillé, Lait d'Amande", en: "Vanilla Sugar, Almond Milk" },
      heart: { fr: "Gousse de Vanille Bourbon", en: "Bourbon Vanilla Pod" },
      base: { fr: "Bois Doux, Musc Blanc", en: "Soft Woods, White Musk" }
    }
  },
  {
    id: "diffuseur-maison-mangue",
    num: "N° 10",
    name: "Diffuseur Maison Mangue",
    category: "diffuseur",
    subCategory: "maison",
    price: 49,
    format: "Diffuseur · Maison",
    image: "../assets/diffuser.jpg",
    intensity: 82,
    longevity: 87,
    chord: { fr: "Mangue Mûre · Ambre Solaire", en: "Ripe Mango · Solar Amber" },
    description: {
      fr: "Une diffusion généreuse et solaire qui habille vos pièces à vivre d'un nectar de mangue mûre et de fleurs blanches.",
      en: "A generous, sunlit diffusion that dresses living spaces in ripe mango nectar and white blossoms."
    },
    notes: {
      top: { fr: "Mangue Mûre, Fruit de la Passion", en: "Ripe Mango, Passionfruit" },
      heart: { fr: "Nectar de Pêche, Fleurs Blanches", en: "Peach Nectar, White Blossoms" },
      base: { fr: "Ambre Solaire, Bois Blanc", en: "Solar Amber, White Wood" }
    }
  },
  {
    id: "diffuseur-voiture-ananas",
    num: "N° 11",
    name: "Diffuseur Voiture Ananas",
    category: "diffuseur",
    subCategory: "voiture",
    price: 49,
    format: "Diffuseur · Voiture",
    image: "../assets/diffuser.jpg",
    intensity: 80,
    longevity: 82,
    chord: { fr: "Ananas Frais · Citron Vert", en: "Fresh Pineapple · Lime" },
    description: {
      fr: "Une signature vive et exotique pensée pour l'habitacle, offrant une sensation de fraîcheur continue sur chaque trajet.",
      en: "A crisp, exotic signature tailored for your car cabin, delivering lasting freshness on every drive."
    },
    notes: {
      top: { fr: "Ananas Frais, Citron Vert", en: "Fresh Pineapple, Lime" },
      heart: { fr: "Noix de Coco, Pulpe Exotique", en: "Coconut, Exotic Pulp" },
      base: { fr: "Vanille Légère, Musc Frais", en: "Light Vanilla, Fresh Musk" }
    }
  },
  {
    id: "diffuseur-voiture-peche",
    num: "N° 12",
    name: "Diffuseur Voiture Pêche",
    category: "diffuseur",
    subCategory: "voiture",
    price: 49,
    format: "Diffuseur · Voiture",
    image: "../assets/diffuser.jpg",
    intensity: 78,
    longevity: 82,
    chord: { fr: "Pêche Blanche · Jasmin", en: "White Peach · Jasmine" },
    description: {
      fr: "Un voile velouté de pêche blanche et d'abricot relevé d'une pointe de jasmin pour parfumer élégamment votre voiture.",
      en: "A velvety veil of white peach and apricot lifted by jasmine to scent your car with understated elegance."
    },
    notes: {
      top: { fr: "Pêche Blanche, Agrumes", en: "White Peach, Citrus" },
      heart: { fr: "Abricot Velouté, Jasmin", en: "Velvet Apricot, Jasmine" },
      base: { fr: "Musc Soyeux", en: "Silky Musk" }
    }
  }
];

const FEATURED_IDS = new Set([
  "tom-ford-30ml",
  "coco-mademoiselle-30ml",
  "dior-intense-30ml",
  "diffuseur-maison-mangue"
]);

export function buildSeedProducts() {
  const now = new Date().toISOString();
  return LEGACY_PRODUCTS.map((p) => {
    const isDiffuser = p.category === "diffuseur";
    const priceCentimes = Math.round(p.price * 100);
    return {
      ...p,
      slug: p.id,
      type: isDiffuser ? "diffuseur" : "parfum",
      category: isDiffuser ? p.subCategory : p.category,
      images: [],
      original: { image: null, inspiredBy: null, show: false },
      variants: [
        {
          id: `${p.id}-default`,
          label: p.format,
          price: priceCentimes,
          comparePrice: null,
          stock: 50 // Placeholder stock (to confirm)
        }
      ],
      featured: FEATURED_IDS.has(p.id),
      status: "published",
      createdAt: now
    };
  });
}

export const SEED_REVIEWS = [
  {
    id: "rev-1",
    rating: 5,
    quote: "« Tom Ford 30 ml tient toute la journée, et la livraison sur Casablanca a été faite le jour même. »",
    author: "Youssef B. — Casablanca"
  },
  {
    id: "rev-2",
    rating: 5,
    quote: "« Le coffret 3 parfums est parfait pour offrir. Coco Mademoiselle et J'adore sont incroyables. »",
    author: "Salma K. — Rabat"
  },
  {
    id: "rev-3",
    rating: 5,
    quote: "« Le diffuseur voiture Ananas et celui de bureau Vanille parfument sans être entêtants. »",
    author: "Amine R. — Marrakech"
  }
];

export const SEED_SETTINGS = {
  whatsappNumber: CONFIG.WHATSAPP_NUMBER,
  adminEmail: CONFIG.ADMIN_EMAIL,
  cities: { ...CONFIG.CITIES },
  freeShippingThreshold: CONFIG.FREE_SHIPPING_THRESHOLD
};

/* Mock-only demo accounts. Never ship with USE_MOCK = false. */
export async function buildSeedUsers() {
  const now = new Date().toISOString();
  const adminSalt = "fea_salt_admin_2026";
  const userSalt = "fea_salt_user_2026";
  return [
    {
      id: "u-admin-mock",
      name: "Admin El Afghani (Mock)",
      email: "admin@elafghani.test",
      phone: "0701131304",
      salt: adminSalt,
      passwordHash: await sha256Hex(`${adminSalt}:Admin2026!`),
      role: "admin",
      createdAt: now
    },
    {
      id: "u-user-mock",
      name: "Client Démo (Mock)",
      email: "client@elafghani.test",
      phone: "0612345678",
      salt: userSalt,
      passwordHash: await sha256Hex(`${userSalt}:Client2026!`),
      role: "user",
      createdAt: now
    }
  ];
}
