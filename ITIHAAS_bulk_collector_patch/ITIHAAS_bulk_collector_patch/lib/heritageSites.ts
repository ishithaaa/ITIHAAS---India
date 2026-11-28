export type HeritageArchive = {
  introduction: string;
  dynasty: string;
  architecturalStyle: string;
  significance: string;
  unescoStatus: string;

  facts?: {
    built?: string;
    location?: string;
    period?: string;
    patron?: string;
    material?: string;
  };

  timeline?: {
    year: string;
    event: string;
  }[];

  sources?: {
    title: string;
    url: string;
  }[];
};

export type HeritageSite = {
  name: string;
  period: string;
  location: string;
  description: string;
  wikiTitle: string;
  featured?: boolean;
  href: string;
  slug?: string;
  latitude?: number;
  longitude?: number;
  archive?: HeritageArchive;
  image?: string;
  wikipediaUrl?: string;
  stateSlug?: string;
  stateName?: string;
};

import { generatedHeritageSites } from "./heritageSites.generated";

const manuallyAddedHeritageSites: HeritageSite[] = [
  {
    name: "Hampi",
    period: "14th–16th century",
    location: "Vijayanagara, Karnataka",
    description:
      "The monumental ruins of the Vijayanagara Empire, spread across a dramatic landscape of granite hills, riverbanks and historic temples.",
    wikiTitle: "Hampi",
    featured: true,
    href: "/sites/hampi",
  },
  {
    name: "Pattadakal",
    period: "7th–8th century",
    location: "Bagalkot, Karnataka",
    description:
      "A remarkable group of temples representing the development of early medieval Indian temple architecture.",
    wikiTitle: "Pattadakal",
    href: "/sites/pattadakal",
  },
  {
    name: "Mysore Palace",
    period: "20th century",
    location: "Mysuru, Karnataka",
    description:
      "A grand palace associated with the Wadiyar dynasty, renowned for its Indo-Saracenic architecture and elaborate interiors.",
    wikiTitle: "Mysore Palace",
    href: "/sites/mysore-palace",
  },
  {
    name: "Belur",
    period: "12th century",
    location: "Hassan, Karnataka",
    description:
      "Home to the Chennakeshava Temple, celebrated for its intricate stone carvings and Hoysala architectural traditions.",
    wikiTitle: "Chennakeshava Temple, Belur",
    href: "/sites/belur",
  },
  {
    name: "Halebidu",
    period: "12th–13th century",
    location: "Hassan, Karnataka",
    description:
      "A major Hoysala centre known for its richly carved temples and extraordinary sculptural detail.",
    wikiTitle: "Hoysaleswara Temple",
    href: "/sites/halebidu",
  },
  {
    name: "Badami Cave Temples",
    period: "6th–8th century",
    location: "Badami, Bagalkot, Karnataka",
    description:
      "Rock-cut cave temples known for their Hindu, Jain and early Chalukyan art, carved into sandstone cliffs.",
    wikiTitle: "Badami cave temples",
    href: "/sites/badami-cave-temples",
    slug: "badami-cave-temples",
    latitude: 15.9167,
    longitude: 75.6768,
    archive: {
      introduction:
        "The Badami Cave Temples are a group of four rock-cut sanctuaries carved into the red sandstone cliffs of Badami. Dating mainly to the 6th and 7th centuries CE, they represent an important stage in the development of Indian temple architecture.",

      dynasty: "Early Chalukya Dynasty",

      architecturalStyle:
        "Early Chalukyan rock-cut architecture, featuring pillared halls, sanctums, verandahs and detailed sculptures.",

      significance:
        "The four caves represent religious diversity, with three dedicated to Hindu traditions and one to Jainism. Their architectural and sculptural features illustrate the experimentation that shaped later Indian temple architecture.",

      unescoStatus:
        "Part of the Aihole–Badami–Pattadakal group on UNESCO's Tentative List. Not individually inscribed as a World Heritage Site.",
    },
  },

  {
    name: "Aihole",
    period: "6th–12th century",
    location: "Aihole, Bagalkot, Karnataka",
    description:
      "An early Chalukyan temple complex showcasing experimental forms of Indian temple architecture.",
    wikiTitle: "Aihole",
    href: "#",
  },
  {
    name: "Srirangapatna",
    period: "Historic town",
    location: "Mandya, Karnataka",
    description:
      "A historic island town on the Kaveri River, associated with the Srirangam tradition and the reign of Tipu Sultan.",
    wikiTitle: "Srirangapatna",
    href: "#",
  },
  {
    name: "Chennakeshava Temple, Somnathapura",
    period: "13th century",
    location: "Somnathapura, Mysuru, Karnataka",
    description:
      "A finely detailed Hoysala temple celebrated for its star-shaped plan, sculptural panels and intricate stonework.",
    wikiTitle: "Chennakeshava Temple, Somanathapura",
    href: "#",
  },
  {
    name: "Murudeshwar Temple",
    period: "Modern temple complex",
    location: "Murudeshwar, Uttara Kannada, Karnataka",
    description:
      "A coastal temple complex overlooking the Arabian Sea, known for its towering Shiva statue and dramatic setting.",
    wikiTitle: "Murudeshwar",
    href: "#",
  },


  {
    name: "Gol Gumbaz",
    period: "17th century",
    location: "Vijayapura, Karnataka",
    description:
      "The magnificent mausoleum of Mohammed Adil Shah, famous for its enormous dome and remarkable whispering gallery.",
    wikiTitle: "Gol Gumbaz",
    href: "#",
  },
  {
    name: "Bidar Fort",
    period: "15th century",
    location: "Bidar, Karnataka",
    description:
      "A historic Bahmani fort known for its imposing gateways, Persian-influenced architecture and intricate monuments.",
    wikiTitle: "Bidar Fort",
    href: "#",
  },
  {
    name: "Vijaya Vittala Temple",
    period: "15th–16th century",
    location: "Hampi, Vijayanagara, Karnataka",
    description:
      "A celebrated Vijayanagara temple complex featuring the iconic stone chariot and elaborately carved musical pillars.",
    wikiTitle: "Vittala Temple, Hampi",
    href: "#",
  },
  {
    name: "Chitradurga Fort",
    period: "15th–18th century",
    location: "Chitradurga, Karnataka",
    description:
      "A vast hilltop fortification featuring multiple defensive walls, gateways and structures associated with the Nayakas.",
    wikiTitle: "Chitradurga Fort",
    href: "#",
  },
  {
    name: "Aghoreshwara Temple",
    period: "16th century",
    location: "Ikkeri, Shivamogga, Karnataka",
    description:
      "A historic temple dedicated to Lord Shiva, showcasing the distinctive architectural traditions of the Keladi Nayakas.",
    wikiTitle: "Aghoreshwara Temple, Ikkeri",
    href: "#",
  },

  {
    name: "Kavaledurga Fort",
    period: "9th–18th century",
    location: "Thirthahalli, Shivamogga, Karnataka",
    description:
      "A historic hill fort surrounded by dense forests, featuring ancient fortifications, palace ruins and temple remains.",
    wikiTitle: "Kavaledurga",
    href: "#",
  },
  {
    name: "Kittur Fort",
    period: "17th–19th century",
    location: "Kittur, Belagavi, Karnataka",
    description:
      "A historic fort associated with Rani Chennamma, remembered for her resistance against British colonial rule.",
    wikiTitle: "Kittur Fort",
    href: "#",
  },
  {
    name: "Mirjan Fort",
    period: "16th–17th century",
    location: "Mirjan, Uttara Kannada, Karnataka",
    description:
      "A striking laterite fort known for its massive walls, bastions, gateways and association with the coastal history of the region.",
    wikiTitle: "Mirjan Fort",
    href: "#",
  },
  {
    name: "Mahadeva Temple, Itagi",
    period: "12th century",
    location: "Itagi, Koppal, Karnataka",
    description:
      "An important Western Chalukyan temple celebrated for its ornate architecture, intricate pillars and richly decorated sculptures.",
    wikiTitle: "Mahadeva Temple, Itagi",
    href: "#",
  },
  {
    name: "Mahakuta Temples",
    period: "6th–8th century",
    location: "Mahakuta, Bagalkot, Karnataka",
    description:
      "An ancient temple complex associated with the Badami Chalukyas, featuring early Hindu shrines and a sacred temple tank.",
    wikiTitle: "Mahakuta group of temples",
    href: "#",
  },

  {
    name: "Bangalore Palace",
    period: "19th century",
    location: "Bengaluru, Karnataka",
    description:
      "A magnificent Tudor-style palace inspired by English castles, featuring elaborate interiors, wooden carvings and royal memorabilia.",
    wikiTitle: "Bangalore Palace",
    href: "#",
  },
  {
    name: "Devanahalli Fort",
    period: "16th century",
    location: "Devanahalli, Bengaluru Rural, Karnataka",
    description:
      "A historic fort associated with the early life of Tipu Sultan, featuring imposing stone walls and historic gateways.",
    wikiTitle: "Devanahalli Fort",
    href: "#",
  },
  {
    name: "Shravanabelagola",
    period: "Ancient and medieval period",
    location: "Hassan, Karnataka",
    description:
      "An important Jain pilgrimage centre famous for the colossal monolithic statue of Bahubali at Vindhyagiri Hill.",
    wikiTitle: "Shravanabelagola",
    href: "#",
  },
  {
    name: "Venugopala Swamy Temple",
    period: "12th century",
    location: "Hosa Kannambadi, Mandya, Karnataka",
    description:
      "A historic Hoysala-style temple dedicated to Lord Krishna, reconstructed near the backwaters of the Krishna Raja Sagara reservoir.",
    wikiTitle: "Venugopala Swamy Temple",
    href: "#",
  },
  {
    name: "Jami Masjid, Vijayapura",
    period: "16th century",
    location: "Vijayapura, Karnataka",
    description:
      "A historic mosque commissioned during the Adil Shahi period, known for its spacious prayer hall, arches and elegant architectural details.",
    wikiTitle: "Jama Masjid, Bijapur",
    href: "#",
  },
  {
    name: "Basavakalyan Fort",
    period: "Medieval period",
    location: "Basavakalyan, Bidar, Karnataka",
    description:
      "A historic fort associated with the Western Chalukyas and later medieval Deccan kingdoms.",
    wikiTitle: "Basavakalyan Fort",
    href: "#",
  },
  {
    name: "Srikanteshwara Temple",
    period: "Medieval period",
    location: "Nanjangud, Mysuru, Karnataka",
    description:
      "A major Shaivite pilgrimage centre dedicated to Lord Shiva, renowned for its towering gopuram and extensive temple complex.",
    wikiTitle: "Srikanteshwara Temple",
    href: "#",
  },
  {
    name: "Banashankari Temple",
    period: "7th century origins",
    location: "Badami, Bagalkot, Karnataka",
    description:
      "An important temple dedicated to Goddess Banashankari, associated with the Badami Chalukya region and its religious traditions.",
    wikiTitle: "Banashankari Temple",
    href: "#",
  },
  {
    name: "Someshwara Temple",
    period: "Medieval period",
    location: "Lakshmeshwara, Gadag, Karnataka",
    description:
      "An ancient Shaivite temple known for its intricate carvings, traditional architectural elements and historical significance.",
    wikiTitle: "Someshwara Temple, Lakshmeshwara",
    href: "#",
  },
  {
    name: "Lakkundi Heritage Complex",
    period: "10th–12th century",
    location: "Lakkundi, Gadag, Karnataka",
    description:
      "A remarkable collection of temples, stepwells and inscriptions showcasing the architectural achievements of the Western Chalukyas.",
    wikiTitle: "Lakkundi",
    href: "#",
  },
];

export const heritageSites: HeritageSite[] = [
  ...manuallyAddedHeritageSites,
  ...generatedHeritageSites,
];