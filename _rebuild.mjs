/**
 * Rebuilds heritageSites.ts by:
 * 1. Reading the original committed file (which has the first batch of expansions)
 * 2. Adding new entries for states that need more
 * 3. Deduplicating by slug (keeps last occurrence = newest/richest data)
 * 4. Writing clean TypeScript
 */
import { readFileSync, writeFileSync } from 'fs';

const src = readFileSync('./lib/heritageSites.ts', 'utf8');

// ---- STEP 1: Extract existing entries ----
// Find the array body
const arrayStart = src.indexOf('export const heritageSites');
const bodyStart = src.indexOf('[', arrayStart);
const bodyEnd = src.lastIndexOf('];');

const preamble = src.slice(0, bodyStart + 1);  // everything up to and including [
const postamble = src.slice(bodyEnd);           // ]; and anything after

// Parse individual entries by tracking braces
const body = src.slice(bodyStart + 1, bodyEnd);
const entries = [];
let depth = 0;
let entryStart = -1;
let inString = false;
let stringChar = '';
let i = 0;

for (; i < body.length; i++) {
  const ch = body[i];
  
  // Handle strings to avoid counting braces inside them
  if (!inString && (ch === '"' || ch === "'")) {
    inString = true;
    stringChar = ch;
    continue;
  }
  if (inString) {
    if (ch === '\\') { i++; continue; } // escape
    if (ch === stringChar) inString = false;
    continue;
  }
  
  if (ch === '{') {
    if (depth === 0) entryStart = i;
    depth++;
  } else if (ch === '}') {
    depth--;
    if (depth === 0 && entryStart >= 0) {
      entries.push(body.slice(entryStart, i + 1).trim());
      entryStart = -1;
    }
  }
}

console.log(`Parsed ${entries.length} existing entries`);

// ---- STEP 2: New entries to add ----
const newEntries = [
  // ANDHRA PRADESH
  `{ name: "Visakhapatnam Submarine Museum", period: "1945", location: "Visakhapatnam, Andhra Pradesh", description: "INS Kurusura submarine museum — the only submarine museum in India, displaying the history of the Indian Navy.", wikiTitle: "INS Kurusura Submarine Museum", href: "/sites/vizag-submarine-museum", slug: "vizag-submarine-museum", stateName: "Andhra Pradesh", stateSlug: "andhra-pradesh", latitude: 17.7127, longitude: 83.3680 }`,
  `{ name: "Srisailam Jyotirlinga Temple", period: "7th century", location: "Srisailam, Andhra Pradesh", description: "One of the twelve Jyotirlinga shrines of Shiva, dramatically sited on the Nallamala Hills above the Krishna River gorge.", wikiTitle: "Mallikarjuna Swamy Temple", href: "/sites/srisailam-jyotirlinga", slug: "srisailam-jyotirlinga", stateName: "Andhra Pradesh", stateSlug: "andhra-pradesh", latitude: 16.0724, longitude: 78.8688 }`,
  `{ name: "Nagarjunakonda Island Museum", period: "3rd century BCE – 4th century CE", location: "Nagarjunasagar, Andhra Pradesh", description: "An island archaeological museum preserving remains of one of the most important early Buddhist centres in India.", wikiTitle: "Nagarjunakonda", href: "/sites/nagarjunakonda-island-museum", slug: "nagarjunakonda-island-museum", stateName: "Andhra Pradesh", stateSlug: "andhra-pradesh", latitude: 16.5281, longitude: 79.2492 }`,
  `{ name: "Rajahmundry Godavari Ghats", period: "Ancient–medieval", location: "Rajahmundry, Andhra Pradesh", description: "An ancient town on the Godavari River, associated with Telugu poet Nannaya, featuring the historic Pushkar ghats and a heritage of classical Telugu literature.", wikiTitle: "Rajahmundry", href: "/sites/rajahmundry-godavari-ghats", slug: "rajahmundry-godavari-ghats", stateName: "Andhra Pradesh", stateSlug: "andhra-pradesh", latitude: 17.0005, longitude: 81.8040 }`,
  `{ name: "Venkateswara Temple Tirumala", period: "11th century", location: "Tirumala, Andhra Pradesh", description: "The most visited place of worship on Earth, dedicated to Venkateswara (Vishnu) on the Tirumala hills above Tirupati.", wikiTitle: "Tirumala Venkateswara Temple", href: "/sites/venkateswara-temple-tirumala", slug: "venkateswara-temple-tirumala", stateName: "Andhra Pradesh", stateSlug: "andhra-pradesh", latitude: 13.6833, longitude: 79.3472 }`,
  `{ name: "Undavalli Rock Cut Caves", period: "4th–5th century", location: "Undavalli, Andhra Pradesh", description: "Rock-cut cave temples carved from a single sandstone hill overlooking the Krishna River, with a monolithic reclining Vishnu and early Gupta-period sculpture.", wikiTitle: "Undavalli Caves", href: "/sites/undavalli-rock-cut-caves", slug: "undavalli-rock-cut-caves", stateName: "Andhra Pradesh", stateSlug: "andhra-pradesh", latitude: 16.4973, longitude: 80.5986 }`,

  // ARUNACHAL PRADESH
  `{ name: "Along Siang Heritage", period: "Cultural heritage", location: "West Siang, Arunachal Pradesh", description: "The headquarters of West Siang district, home of the Adi people, known for the Dree Festival and traditional bamboo architecture.", wikiTitle: "Aalo, Arunachal Pradesh", href: "/sites/along-siang-heritage", slug: "along-siang-heritage", stateName: "Arunachal Pradesh", stateSlug: "arunachal-pradesh", latitude: 28.1667, longitude: 94.8000 }`,
  `{ name: "Bomdila Buddhist Monastery", period: "1965", location: "Bomdila, Arunachal Pradesh", description: "A Tibetan Buddhist monastery in West Kameng, known for colourful festivals and as a cultural centre for the Monpa people.", wikiTitle: "Bomdila", href: "/sites/bomdila-buddhist-monastery", slug: "bomdila-buddhist-monastery", stateName: "Arunachal Pradesh", stateSlug: "arunachal-pradesh", latitude: 27.2642, longitude: 92.4160 }`,
  `{ name: "Dirang Dzong Fort", period: "Medieval period", location: "Dirang, Arunachal Pradesh", description: "A centuries-old stone dzong in West Kameng — one of the oldest surviving fortified structures in Arunachal Pradesh.", wikiTitle: "Dirang Dzong", href: "/sites/dirang-dzong-fort", slug: "dirang-dzong-fort", stateName: "Arunachal Pradesh", stateSlug: "arunachal-pradesh", latitude: 27.3576, longitude: 92.2429 }`,
  `{ name: "Gorsam Chorten Stupa", period: "13th century", location: "Zemithang, Arunachal Pradesh", description: "One of the tallest and most revered Tibetan Buddhist stupas in Arunachal Pradesh, near the Bhutanese border in Tawang district.", wikiTitle: "Gorsam Chorten", href: "/sites/gorsam-chorten-stupa", slug: "gorsam-chorten-stupa", stateName: "Arunachal Pradesh", stateSlug: "arunachal-pradesh", latitude: 27.6833, longitude: 91.8333 }`,
  `{ name: "Tezu Parashuram Kund", period: "Natural and cultural heritage", location: "Anjaw, Arunachal Pradesh", description: "The Lohit River site at Parashuram Kund, one of the most sacred bathing ghats in Northeast India, drawing pilgrims during Makar Sankranti.", wikiTitle: "Parashuram Kund", href: "/sites/tezu-parashuram-kund", slug: "tezu-parashuram-kund", stateName: "Arunachal Pradesh", stateSlug: "arunachal-pradesh", latitude: 27.9333, longitude: 96.1667 }`,

  // ASSAM
  `{ name: "Sivasagar Sivadol Temple", period: "1734", location: "Sivasagar, Assam", description: "India's tallest Shiva temple at 54 metres, built by Ahom queen Madambika, part of the remarkable trio of temples at Sibasagar tank.", wikiTitle: "Sivadol", href: "/sites/sivasagar-sivadol-temple", slug: "sivasagar-sivadol-temple", stateName: "Assam", stateSlug: "assam", latitude: 26.9850, longitude: 94.6333 }`,
  `{ name: "Rang Ghar Royal Pavilion", period: "1744", location: "Sivasagar, Assam", description: "Asia's first amphitheatre, built by Ahom king Pramatta Singha for royal sports including elephant fights — a unique oval-roofed pavilion.", wikiTitle: "Rang Ghar", href: "/sites/rang-ghar-royal-pavilion", slug: "rang-ghar-royal-pavilion", stateName: "Assam", stateSlug: "assam", latitude: 26.9833, longitude: 94.6167 }`,
  `{ name: "Kareng Ghar Ahom Palace", period: "18th century", location: "Sivasagar, Assam", description: "The largest surviving Ahom multi-storeyed brick palace with a seven-storey central tower — the royal palace of the Ahom kingdom.", wikiTitle: "Kareng Ghar", href: "/sites/kareng-ghar-ahom-palace", slug: "kareng-ghar-ahom-palace", stateName: "Assam", stateSlug: "assam", latitude: 26.7917, longitude: 94.5417 }`,
  `{ name: "Majuli Cultural River Island", period: "Cultural landscape", location: "Majuli, Assam", description: "The world's largest river island and cultural heart of Assam, home to the satras (Vaishnavite monasteries) of Srimanta Sankardeva.", wikiTitle: "Majuli", href: "/sites/majuli-cultural-river-island", slug: "majuli-cultural-river-island", stateName: "Assam", stateSlug: "assam", latitude: 26.9500, longitude: 94.1833 }`,
  `{ name: "Charaideo Royal Maidams", period: "13th–19th century", location: "Sivasagar, Assam", description: "A UNESCO World Heritage Site — the mound-burial complex of the Ahom kings at Charaideo, the first capital of the Ahom kingdom.", wikiTitle: "Charaideo Maidams", href: "/sites/charaideo-royal-maidams", slug: "charaideo-royal-maidams", stateName: "Assam", stateSlug: "assam", latitude: 26.9419, longitude: 94.8761 }`,

  // BIHAR
  `{ name: "Bodh Gaya Enlightenment Site", period: "3rd century BCE", location: "Bodh Gaya, Bihar", description: "A UNESCO World Heritage Site marking the spot where the Buddha attained enlightenment under the Bodhi Tree, with the 55-metre Mahabodhi Temple.", wikiTitle: "Mahabodhi Temple", href: "/sites/bodh-gaya-enlightenment-site", slug: "bodh-gaya-enlightenment-site", stateName: "Bihar", stateSlug: "bihar", latitude: 24.6961, longitude: 84.9910 }`,
  `{ name: "Vaishali First Republic", period: "6th century BCE", location: "Vaishali, Bihar", description: "One of the world's first republics and an important Buddhist heritage site, with the Ashokan pillar and relic stupa associated with the Buddha's last journey.", wikiTitle: "Vaishali, Bihar", href: "/sites/vaishali-first-republic", slug: "vaishali-first-republic", stateName: "Bihar", stateSlug: "bihar", latitude: 25.6833, longitude: 85.1333 }`,
  `{ name: "Golghar Patna Granary", period: "1786", location: "Patna, Bihar", description: "A beehive-shaped granary built by the British East India Company after the Great Bengal Famine, a heritage landmark overlooking the Ganges in central Patna.", wikiTitle: "Golghar", href: "/sites/golghar-patna-granary", slug: "golghar-patna-granary", stateName: "Bihar", stateSlug: "bihar", latitude: 25.6180, longitude: 85.1370 }`,
  `{ name: "Sher Shah Suri's Mausoleum", period: "1545", location: "Sasaram, Bihar", description: "The mausoleum of Sher Shah Suri — a magnificent octagonal structure rising from an artificial lake, the finest example of Afghan architecture in India.", wikiTitle: "Tomb of Sher Shah Suri", href: "/sites/sher-shah-suri-mausoleum", slug: "sher-shah-suri-mausoleum", stateName: "Bihar", stateSlug: "bihar", latitude: 24.9500, longitude: 84.0333 }`,
  `{ name: "Rohtas Fort Sher Shah", period: "16th century", location: "Rohtas, Bihar", description: "A magnificent fortress by Sher Shah Suri on a commanding plateau in the Son River valley, covering 45 sq km with 83 bastions and palaces.", wikiTitle: "Rohtas Fort", href: "/sites/rohtas-fort-sher-shah", slug: "rohtas-fort-sher-shah", stateName: "Bihar", stateSlug: "bihar", latitude: 24.5748, longitude: 83.8923 }`,

  // CHHATTISGARH
  `{ name: "Laxman Temple Sirpur Brick", period: "7th century", location: "Sirpur, Chhattisgarh", description: "One of the finest surviving brick temples of the Gupta-Somavamshi period, the Laxman Temple is celebrated for its terracotta decorative panels.", wikiTitle: "Laxman Temple, Sirpur", href: "/sites/laxman-temple-sirpur-brick", slug: "laxman-temple-sirpur-brick", stateName: "Chhattisgarh", stateSlug: "chhattisgarh", latitude: 21.3295, longitude: 82.1894 }`,
  `{ name: "Rajim Confluence Temples", period: "5th–8th century", location: "Rajim, Chhattisgarh", description: "A riverside complex of ancient temples at the confluence of three rivers — the Prayag of Chhattisgarh — featuring the Rajivalochana Vishnu temple.", wikiTitle: "Rajim", href: "/sites/rajim-confluence-temples", slug: "rajim-confluence-temples", stateName: "Chhattisgarh", stateSlug: "chhattisgarh", latitude: 20.9736, longitude: 81.8842 }`,
  `{ name: "Kutumsar Underground Caves", period: "Natural heritage", location: "Bastar, Chhattisgarh", description: "One of the longest natural caves in India within Kanger Valley National Park, featuring stalactites, stalagmites and an underground stream.", wikiTitle: "Kutumsar Caves", href: "/sites/kutumsar-underground-caves", slug: "kutumsar-underground-caves", stateName: "Chhattisgarh", stateSlug: "chhattisgarh", latitude: 19.0459, longitude: 81.9658 }`,
  `{ name: "Bhoramdeo Chalukya Temple", period: "11th–12th century", location: "Kawardha, Chhattisgarh", description: "The Khajuraho of Chhattisgarh — a magnificent Nagara-style temple in Kawardha with sculptural richness rivalling the temples of central India.", wikiTitle: "Bhoramdeo Temple", href: "/sites/bhoramdeo-chalukya-temple", slug: "bhoramdeo-chalukya-temple", stateName: "Chhattisgarh", stateSlug: "chhattisgarh", latitude: 22.0167, longitude: 81.2167 }`,
  `{ name: "Danteshwari Shakti Peetha", period: "14th century", location: "Dantewada, Chhattisgarh", description: "One of the 52 Shakti Peethas and the principal deity of Bastar, located at the confluence of Shankini and Dankini rivers.", wikiTitle: "Danteshwari Temple", href: "/sites/danteshwari-shakti-peetha", slug: "danteshwari-shakti-peetha", stateName: "Chhattisgarh", stateSlug: "chhattisgarh", latitude: 18.8975, longitude: 81.3498 }`,

  // DELHI
  `{ name: "Tughlaqabad Ruined City", period: "1321", location: "Delhi", description: "A vast ruined fortress-city built by Ghiyath al-Din Tughluq covering 6.5 sq km — the third major fortified city of Delhi.", wikiTitle: "Tughlaqabad Fort", href: "/sites/tughlaqabad-ruined-city", slug: "tughlaqabad-ruined-city", stateName: "Delhi", stateSlug: "delhi", latitude: 28.5209, longitude: 77.2748 }`,
  `{ name: "Safdarjung Garden Tomb", period: "1754", location: "New Delhi, Delhi", description: "The last notable Mughal garden-tomb in Delhi, built for Nawab Safdarjung of Awadh, with a large char-bagh garden and elaborately decorated mausoleum.", wikiTitle: "Safdarjung's Tomb", href: "/sites/safdarjung-garden-tomb", slug: "safdarjung-garden-tomb", stateName: "Delhi", stateSlug: "delhi", latitude: 28.5912, longitude: 77.2063 }`,
  `{ name: "Hauz Khas Reservoir Complex", period: "13th–14th century", location: "Delhi", description: "A medieval water reservoir, madrasa and tombs built by the Khalji and Tughlaq dynasties — one of Delhi's finest heritage complexes in South Delhi.", wikiTitle: "Hauz Khas", href: "/sites/hauz-khas-reservoir-complex", slug: "hauz-khas-reservoir-complex", stateName: "Delhi", stateSlug: "delhi", latitude: 28.5494, longitude: 77.1950 }`,
  `{ name: "Feroz Shah Kotla Ruins", period: "1354", location: "Delhi", description: "Ruins of Feroz Shah Kotla, capital of Feroz Shah Tughlaq, containing one of the best-preserved Ashokan pillars transported from Meerut.", wikiTitle: "Feroz Shah Kotla", href: "/sites/feroz-shah-kotla-ruins", slug: "feroz-shah-kotla-ruins", stateName: "Delhi", stateSlug: "delhi", latitude: 28.6395, longitude: 77.2470 }`,
  `{ name: "Mehrauli Archaeology Park", period: "10th–19th century", location: "Delhi", description: "A 100-acre park containing over 440 monuments from successive Delhi dynasties — Balban's tomb, Jamali Kamali mosque and Lodi era tombs.", wikiTitle: "Mehrauli Archaeological Park", href: "/sites/mehrauli-archaeology-park", slug: "mehrauli-archaeology-park", stateName: "Delhi", stateSlug: "delhi", latitude: 28.5204, longitude: 77.1811 }`,
  `{ name: "Nizamuddin Sufi Dargah", period: "14th century", location: "Nizamuddin, Delhi", description: "The dargah of Sufi saint Nizamuddin Auliya — the most revered Sufi shrine in India, known for Thursday evening qawwali performances.", wikiTitle: "Nizamuddin Dargah", href: "/sites/nizamuddin-sufi-dargah", slug: "nizamuddin-sufi-dargah", stateName: "Delhi", stateSlug: "delhi", latitude: 28.5926, longitude: 77.2460 }`,
  `{ name: "National Museum Delhi Heritage", period: "1949", location: "New Delhi, Delhi", description: "India's largest museum housing over 200,000 objects spanning 5,000 years of Indian history.", wikiTitle: "National Museum, New Delhi", href: "/sites/national-museum-delhi-heritage", slug: "national-museum-delhi-heritage", stateName: "Delhi", stateSlug: "delhi", latitude: 28.6124, longitude: 77.2197 }`,
  `{ name: "Siri Fort City Ruins", period: "1303", location: "Delhi", description: "Ruins of the second city of Delhi built by Alauddin Khalji as defence against Mongol invasions — scattered walls and an archaeological park.", wikiTitle: "Siri Fort", href: "/sites/siri-fort-city-ruins", slug: "siri-fort-city-ruins", stateName: "Delhi", stateSlug: "delhi", latitude: 28.5508, longitude: 77.2283 }`,

  // GOA
  `{ name: "Shri Shantadurga Kavlem Temple", period: "1738", location: "Kavlem, Goa", description: "One of the most important temples in Goa, dedicated to Shantadurga (Parvati as peacemaker), built by the Marathas in the distinctive Goan style.", wikiTitle: "Shantadurga Temple", href: "/sites/shri-shantadurga-kavlem", slug: "shri-shantadurga-kavlem", stateName: "Goa", stateSlug: "goa", latitude: 15.4347, longitude: 74.0014 }`,
  `{ name: "Rachol Jesuit Seminary", period: "1606", location: "Raia, Goa", description: "The oldest seminary in Asia, founded by Portuguese Jesuits, with a rare manuscript library and a beautiful baroque chapel.", wikiTitle: "Rachol Seminary", href: "/sites/rachol-jesuit-seminary", slug: "rachol-jesuit-seminary", stateName: "Goa", stateSlug: "goa", latitude: 15.3833, longitude: 74.0167 }`,
  `{ name: "Reis Magos River Fort", period: "1551", location: "Bardez, Goa", description: "One of the first forts built by the Portuguese in Goa, perched above the Mandovi River at Bardez, restored as a heritage cultural space.", wikiTitle: "Reis Magos Fort", href: "/sites/reis-magos-river-fort", slug: "reis-magos-river-fort", stateName: "Goa", stateSlug: "goa", latitude: 15.5086, longitude: 73.7992 }`,
  `{ name: "Goa Velha Kadamba Capital", period: "Ancient–medieval", location: "Goa Velha, Goa", description: "Site of the ancient city of Govapuri — former capital of the Kadamba dynasty — marked by the Pilar Seminary and excavated remains.", wikiTitle: "Goa Velha", href: "/sites/goa-velha-kadamba-capital", slug: "goa-velha-kadamba-capital", stateName: "Goa", stateSlug: "goa", latitude: 15.4500, longitude: 73.9667 }`,
  `{ name: "Corjuem River Island Fort", period: "1705", location: "Aldona, Goa", description: "A well-preserved small Portuguese fort on a river island in North Goa, notable for intact bastions and accessible only by bridge.", wikiTitle: "Corjuem Fort", href: "/sites/corjuem-river-island-fort", slug: "corjuem-river-island-fort", stateName: "Goa", stateSlug: "goa", latitude: 15.5833, longitude: 73.9167 }`,

  // GUJARAT
  `{ name: "Dholavira Indus Valley City", period: "3rd–2nd millennium BCE", location: "Kutch, Gujarat", description: "A UNESCO World Heritage Site — one of the five largest cities of the Indus Valley Civilisation with remarkable urban planning and water management.", wikiTitle: "Dholavira", href: "/sites/dholavira-indus-valley-city", slug: "dholavira-indus-valley-city", stateName: "Gujarat", stateSlug: "gujarat", latitude: 23.8869, longitude: 70.2170 }`,
  `{ name: "Somnath First Jyotirlinga", period: "Ancient, rebuilt multiple times", location: "Prabhas Patan, Gujarat", description: "One of the twelve Jyotirlinga shrines with a history of destruction and reconstruction spanning a millennium — the most sacred Shiva temple in Gujarat.", wikiTitle: "Somnath Temple", href: "/sites/somnath-first-jyotirlinga", slug: "somnath-first-jyotirlinga", stateName: "Gujarat", stateSlug: "gujarat", latitude: 20.8880, longitude: 70.4017 }`,
  `{ name: "Lothal Harappan Dockyard", period: "2400–1900 BCE", location: "Lothal, Gujarat", description: "One of the most important Indus Valley Civilisation sites, known for the world's earliest known dockyard and sophisticated bead-making industry.", wikiTitle: "Lothal", href: "/sites/lothal-harappan-dockyard", slug: "lothal-harappan-dockyard", stateName: "Gujarat", stateSlug: "gujarat", latitude: 22.5219, longitude: 72.2495 }`,
  `{ name: "Ahmedabad UNESCO Walled City", period: "15th–19th century", location: "Ahmedabad, Gujarat", description: "A UNESCO World Heritage Site — the first Indian city to receive this status — with ornate havelis, stepwells, mosques and Hindu temples in the walled city.", wikiTitle: "Historic City of Ahmedabad", href: "/sites/ahmedabad-unesco-walled-city", slug: "ahmedabad-unesco-walled-city", stateName: "Gujarat", stateSlug: "gujarat", latitude: 23.0225, longitude: 72.5714 }`,
  `{ name: "Palitana Shatrunjaya Temples", period: "11th–19th century", location: "Palitana, Gujarat", description: "The holiest Jain pilgrimage site — a hill with over 900 temples featuring extraordinary marble craftsmanship covering the entirety of Shatrunjaya hill.", wikiTitle: "Palitana temples", href: "/sites/palitana-shatrunjaya-temples", slug: "palitana-shatrunjaya-temples", stateName: "Gujarat", stateSlug: "gujarat", latitude: 21.5250, longitude: 71.8278 }`,
  `{ name: "Uparkot Ancient Citadel", period: "319 BCE onward", location: "Junagadh, Gujarat", description: "An ancient citadel in Junagadh with 2,300 years of history, containing Buddhist caves, Ashokan inscriptions, rock-cut steps and medieval mosques.", wikiTitle: "Uparkot Fort", href: "/sites/uparkot-ancient-citadel", slug: "uparkot-ancient-citadel", stateName: "Gujarat", stateSlug: "gujarat", latitude: 21.5245, longitude: 70.4634 }`,

  // HARYANA
  `{ name: "Panipat Historic Battlefield", period: "1526, 1556, 1761", location: "Panipat, Haryana", description: "Site of the three decisive Battles of Panipat, commemorated by Ibrahim Lodi's tomb, the Kala Amb memorial and the Panipat Museum.", wikiTitle: "Panipat", href: "/sites/panipat-historic-battlefield", slug: "panipat-historic-battlefield", stateName: "Haryana", stateSlug: "haryana", latitude: 29.3909, longitude: 76.9635 }`,
  `{ name: "Morni Hills Colonial Fort", period: "Natural and cultural heritage", location: "Panchkula, Haryana", description: "The only hill station in Haryana with twin lakes, an ancient fort and dense forest — associated with Mughal-era ruins and local tribal traditions.", wikiTitle: "Morni Hills", href: "/sites/morni-hills-colonial-fort", slug: "morni-hills-colonial-fort", stateName: "Haryana", stateSlug: "haryana", latitude: 30.6833, longitude: 77.1500 }`,
  `{ name: "Firoz Shah Hisar Palace", period: "14th century", location: "Hisar, Haryana", description: "Ruins of a palace built by Sultan Firoz Shah Tughlaq as a hunting and administrative base, featuring the Lat ki Masjid and an inscribed Ashokan pillar.", wikiTitle: "Firoz Shah Palace, Hisar", href: "/sites/firoz-shah-hisar-palace", slug: "firoz-shah-hisar-palace", stateName: "Haryana", stateSlug: "haryana", latitude: 29.1527, longitude: 75.7222 }`,
  `{ name: "Harshavardhana Mound Thanesar", period: "7th century", location: "Thanesar, Haryana", description: "The mound associated with Emperor Harshavardhana of Thanesar — one of the last great Hindu emperors of North India — with 7th-century archaeological remains.", wikiTitle: "Harshavardhana", href: "/sites/harshavardhana-mound-thanesar", slug: "harshavardhana-mound-thanesar", stateName: "Haryana", stateSlug: "haryana", latitude: 30.0333, longitude: 76.8167 }`,

  // HIMACHAL PRADESH
  `{ name: "Key Monastery Spiti Valley", period: "11th century", location: "Spiti, Himachal Pradesh", description: "The largest monastery in Spiti Valley at 4,166 metres, home to 300 monks, with extraordinary Tibetan Buddhist art and rare texts.", wikiTitle: "Key Monastery", href: "/sites/key-monastery-spiti-valley", slug: "key-monastery-spiti-valley", stateName: "Himachal Pradesh", stateSlug: "himachal-pradesh", latitude: 32.2978, longitude: 78.0144 }`,
  `{ name: "Jakhu Hanuman Temple", period: "Ancient", location: "Shimla, Himachal Pradesh", description: "An ancient Hanuman temple perched on the highest peak around Shimla at 2,455 metres, mentioned in the Ramayana, with views of the Himalayan peaks.", wikiTitle: "Jakhu Temple", href: "/sites/jakhu-hanuman-temple", slug: "jakhu-hanuman-temple", stateName: "Himachal Pradesh", stateSlug: "himachal-pradesh", latitude: 31.1082, longitude: 77.1783 }`,
  `{ name: "Rewalsar Tri-Faith Lake", period: "Ancient–medieval", location: "Mandi, Himachal Pradesh", description: "A sacred lake revered by Hindus, Sikhs and Buddhists, associated with the Tantric master Padmasambhava, with temples, gurdwaras and monasteries on its shores.", wikiTitle: "Rewalsar", href: "/sites/rewalsar-tri-faith-lake", slug: "rewalsar-tri-faith-lake", stateName: "Himachal Pradesh", stateSlug: "himachal-pradesh", latitude: 31.6333, longitude: 76.8333 }`,
  `{ name: "Tabo Spiti Monastery", period: "996 CE", location: "Tabo, Himachal Pradesh", description: "One of the oldest continuously operating Buddhist monasteries in the Himalayas, housing extraordinary 10th-century murals and rare manuscripts in the Spiti Valley.", wikiTitle: "Tabo Monastery", href: "/sites/tabo-spiti-monastery", slug: "tabo-spiti-monastery", stateName: "Himachal Pradesh", stateSlug: "himachal-pradesh", latitude: 32.0978, longitude: 78.3869 }`,
  `{ name: "Sarahan Bhimakali Wood Temple", period: "Ancient–18th century", location: "Sarahan, Himachal Pradesh", description: "The deodar-wood and stone temple of Bhimakali at Sarahan, a unique example of Kinnauri architectural style blending Hindu and Buddhist elements.", wikiTitle: "Bhimakali Temple, Sarahan", href: "/sites/sarahan-bhimakali-wood-temple", slug: "sarahan-bhimakali-wood-temple", stateName: "Himachal Pradesh", stateSlug: "himachal-pradesh", latitude: 31.5167, longitude: 77.7500 }`,

  // JAMMU AND KASHMIR
  `{ name: "Nishat Dal Lake Garden", period: "1633", location: "Srinagar, Jammu and Kashmir", description: "The Garden of Bliss — the second largest Mughal garden in the Indian subcontinent, with twelve terraces descending to Dal Lake.", wikiTitle: "Nishat Bagh", href: "/sites/nishat-dal-lake-garden", slug: "nishat-dal-lake-garden", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 34.1278, longitude: 74.8972 }`,
  `{ name: "Shalimar Jahangir Garden", period: "1619", location: "Srinagar, Jammu and Kashmir", description: "The Garden of Love, laid out by Emperor Jahangir for Empress Nur Jahan on the shore of Dal Lake — a classic Mughal charbagh with cascading water channels.", wikiTitle: "Shalimar Bagh, Srinagar", href: "/sites/shalimar-jahangir-garden", slug: "shalimar-jahangir-garden", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 34.1413, longitude: 74.9064 }`,
  `{ name: "Thiksey Ladakh Gompa", period: "15th century", location: "Thiksey, Ladakh, Jammu and Kashmir", description: "A twelve-storey gompa resembling the Potala Palace, housing a 15-metre Maitreya Buddha statue and extraordinary Tibetan Buddhist art.", wikiTitle: "Thiksey Monastery", href: "/sites/thiksey-ladakh-gompa", slug: "thiksey-ladakh-gompa", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 33.9697, longitude: 77.6697 }`,
  `{ name: "Hemis Ladakh Monastery", period: "17th century", location: "Hemis, Ladakh, Jammu and Kashmir", description: "The largest and wealthiest monastery in Ladakh, home to the famous Hemis festival and an extraordinary collection of thangkas, gold stupas and artefacts.", wikiTitle: "Hemis Monastery", href: "/sites/hemis-ladakh-monastery", slug: "hemis-ladakh-monastery", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 33.9183, longitude: 77.7008 }`,
  `{ name: "Pari Mahal Dara Shikoh", period: "17th century", location: "Srinagar, Jammu and Kashmir", description: "A seven-terraced garden palace above Srinagar on Zabarwan hill, built by Prince Dara Shikoh as a Sufi college, with views over Dal Lake.", wikiTitle: "Pari Mahal", href: "/sites/pari-mahal-dara-shikoh", slug: "pari-mahal-dara-shikoh", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 34.0833, longitude: 74.8667 }`,
  `{ name: "Achabal Nur Jahan Garden", period: "1620", location: "Achabal, Jammu and Kashmir", description: "A Mughal garden in Anantnag district laid out for Empress Nur Jahan, with large springs, waterfalls and chinar trees.", wikiTitle: "Achabal Garden", href: "/sites/achabal-nur-jahan-garden", slug: "achabal-nur-jahan-garden", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 33.7250, longitude: 75.1583 }`,
  `{ name: "Basgo Maitreya Monastery", period: "15th century", location: "Basgo, Ladakh, Jammu and Kashmir", description: "A hilltop palace-monastery complex with two gold-gilded Maitreya Buddha statues, one of the most important religious sites in Ladakh.", wikiTitle: "Basgo", href: "/sites/basgo-maitreya-monastery", slug: "basgo-maitreya-monastery", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 34.1992, longitude: 77.4042 }`,
  `{ name: "Verinag Jhelum Spring Garden", period: "1620", location: "Anantnag, Jammu and Kashmir", description: "A Mughal garden around the natural source of the Jhelum River, laid out by Emperor Akbar and developed by Jahangir.", wikiTitle: "Verinag", href: "/sites/verinag-jhelum-spring-garden", slug: "verinag-jhelum-spring-garden", stateName: "Jammu and Kashmir", stateSlug: "jammu-and-kashmir", latitude: 33.5833, longitude: 75.2500 }`,

  // JHARKHAND
  `{ name: "Deoghar Jyotirlinga Temple", period: "Ancient", location: "Deoghar, Jharkhand", description: "One of the twelve Jyotirlinga shrines of Shiva, among the most sacred Hindu pilgrimage sites, drawing millions of Kanwariyas during Shravan month.", wikiTitle: "Baidyanath Temple", href: "/sites/deoghar-jyotirlinga-temple", slug: "deoghar-jyotirlinga-temple", stateName: "Jharkhand", stateSlug: "jharkhand", latitude: 24.4917, longitude: 86.6944 }`,
  `{ name: "Parasnath Hill Jain", period: "Ancient", location: "Giridih, Jharkhand", description: "The highest peak in Jharkhand at 1,350 metres — the most sacred Jain pilgrimage site in eastern India, where 20 Tirthankaras attained moksha.", wikiTitle: "Parasnath Hill", href: "/sites/parasnath-hill-jain", slug: "parasnath-hill-jain", stateName: "Jharkhand", stateSlug: "jharkhand", latitude: 23.9594, longitude: 86.1286 }`,
  `{ name: "Betla Palamu Fort Heritage", period: "Historical", location: "Latehar, Jharkhand", description: "Ruins of the Palamu Fort within the Betla National Park, associated with the Chero dynasty and the Mughal-era history of Palamu.", wikiTitle: "Betla National Park", href: "/sites/betla-palamu-fort-heritage", slug: "betla-palamu-fort-heritage", stateName: "Jharkhand", stateSlug: "jharkhand", latitude: 23.9500, longitude: 84.1500 }`,
  `{ name: "Tagore Hill Literary Site", period: "19th–20th century", location: "Ranchi, Jharkhand", description: "A rocky hill where Rabindranath Tagore's family owned a retreat house — an important literary and cultural heritage site in Ranchi.", wikiTitle: "Tagore Hill", href: "/sites/tagore-hill-literary-site", slug: "tagore-hill-literary-site", stateName: "Jharkhand", stateSlug: "jharkhand", latitude: 23.3700, longitude: 85.3100 }`,
  `{ name: "Hundru Subarnarekha Falls", period: "Natural heritage", location: "Ranchi, Jharkhand", description: "One of the highest waterfalls in Jharkhand at 98 metres, where the Subarnarekha River plunges over a rocky ledge surrounded by forests.", wikiTitle: "Hundru Falls", href: "/sites/hundru-subarnarekha-falls", slug: "hundru-subarnarekha-falls", stateName: "Jharkhand", stateSlug: "jharkhand", latitude: 23.4342, longitude: 85.6356 }`,

  // KERALA
  `{ name: "Guruvayur Krishna Temple", period: "Ancient, rebuilt 16th century", location: "Guruvayur, Kerala", description: "One of the most important Vaishnava temples in India dedicated to Guruvayurappan (Krishna), visited by millions of pilgrims.", wikiTitle: "Guruvayur Temple", href: "/sites/guruvayur-krishna-temple", slug: "guruvayur-krishna-temple", stateName: "Kerala", stateSlug: "kerala", latitude: 10.5940, longitude: 76.0417 }`,
  `{ name: "Sabarimala Pilgrimage Temple", period: "Ancient", location: "Pathanamthitta, Kerala", description: "The world's second most visited pilgrimage site, dedicated to Lord Ayyappa, situated at 914 metres in the Periyar Tiger Reserve.", wikiTitle: "Sabarimala Temple", href: "/sites/sabarimala-pilgrimage-temple", slug: "sabarimala-pilgrimage-temple", stateName: "Kerala", stateSlug: "kerala", latitude: 9.4316, longitude: 77.0781 }`,
  `{ name: "Fort Kochi Heritage District", period: "16th century", location: "Fort Kochi, Kerala", description: "The heritage quarter of Kochi with Chinese fishing nets, the Dutch Palace, Paradesi Synagogue and St Francis Church — where Vasco da Gama was originally buried.", wikiTitle: "Fort Kochi", href: "/sites/fort-kochi-heritage-district", slug: "fort-kochi-heritage-district", stateName: "Kerala", stateSlug: "kerala", latitude: 9.9667, longitude: 76.2333 }`,
  `{ name: "Vadakkunnathan Shiva Temple", period: "Ancient, medieval form", location: "Thrissur, Kerala", description: "One of the oldest and largest Shiva temples in Kerala, the centrepiece of the annual Thrissur Pooram festival.", wikiTitle: "Vadakkumnathan Temple", href: "/sites/vadakkunnathan-shiva-temple", slug: "vadakkunnathan-shiva-temple", stateName: "Kerala", stateSlug: "kerala", latitude: 10.5244, longitude: 76.2135 }`,
  `{ name: "Edakkal Cave Rock Art", period: "Prehistoric", location: "Wayanad, Kerala", description: "Natural caves in Wayanad with Neolithic rock art engravings dating back over 6,000 years — among the most significant prehistoric heritage sites in South India.", wikiTitle: "Edakkal Caves", href: "/sites/edakkal-cave-rock-art", slug: "edakkal-cave-rock-art", stateName: "Kerala", stateSlug: "kerala", latitude: 11.5000, longitude: 76.0667 }`,

  // MADHYA PRADESH
  `{ name: "Sanchi Great Stupa", period: "3rd century BCE", location: "Sanchi, Madhya Pradesh", description: "A UNESCO World Heritage Site — the Great Stupa at Sanchi, commissioned by Emperor Ashoka, with elaborately carved gateways depicting scenes from the Buddha's life.", wikiTitle: "Sanchi", href: "/sites/sanchi-great-stupa", slug: "sanchi-great-stupa", stateName: "Madhya Pradesh", stateSlug: "madhya-pradesh", latitude: 23.4791, longitude: 77.7399 }`,
  `{ name: "Mandu City of Joy", period: "10th–16th century", location: "Mandu, Madhya Pradesh", description: "An ancient Afghan sultanate city known as the City of Joy — over 20 sq km of ruins including palaces, mosques, tombs and reservoirs.", wikiTitle: "Mandu", href: "/sites/mandu-city-of-joy", slug: "mandu-city-of-joy", stateName: "Madhya Pradesh", stateSlug: "madhya-pradesh", latitude: 22.3659, longitude: 75.3903 }`,
  `{ name: "Bhimbetka Prehistoric Caves", period: "30,000 BCE onward", location: "Raisen, Madhya Pradesh", description: "A UNESCO World Heritage Site — over 700 rock shelters with some of the world's oldest rock paintings, inhabited from the Stone Age through medieval times.", wikiTitle: "Bhimbetka rock shelters", href: "/sites/bhimbetka-prehistoric-caves", slug: "bhimbetka-prehistoric-caves", stateName: "Madhya Pradesh", stateSlug: "madhya-pradesh", latitude: 22.9394, longitude: 77.6136 }`,
  `{ name: "Mahakaleshwar Ujjain Temple", period: "Ancient, rebuilt 18th century", location: "Ujjain, Madhya Pradesh", description: "One of the twelve Jyotirlinga shrines of Shiva in the sacred city of Ujjain on the Shipra River — site of the Kumbh Mela every 12 years.", wikiTitle: "Mahakaleshwar Temple", href: "/sites/mahakaleshwar-ujjain-temple", slug: "mahakaleshwar-ujjain-temple", stateName: "Madhya Pradesh", stateSlug: "madhya-pradesh", latitude: 23.1828, longitude: 75.7682 }`,
  `{ name: "Khajuraho Chandela Temples", period: "950–1050 CE", location: "Chhatarpur, Madhya Pradesh", description: "A UNESCO World Heritage Site — Chandela-dynasty temples famous for Nagara architectural symbolism and extraordinary erotic and devotional sculptural panels.", wikiTitle: "Khajuraho Group of Monuments", href: "/sites/khajuraho-chandela-temples", slug: "khajuraho-chandela-temples", stateName: "Madhya Pradesh", stateSlug: "madhya-pradesh", latitude: 24.8318, longitude: 79.9199 }`,

  // MAHARASHTRA
  `{ name: "Ajanta Buddhist Cave Murals", period: "2nd century BCE – 6th century CE", location: "Aurangabad, Maharashtra", description: "A UNESCO World Heritage Site — 30 rock-cut Buddhist caves with extraordinary paintings and sculptures, the finest surviving examples of ancient Indian art.", wikiTitle: "Ajanta Caves", href: "/sites/ajanta-buddhist-cave-murals", slug: "ajanta-buddhist-cave-murals", stateName: "Maharashtra", stateSlug: "maharashtra", latitude: 20.5519, longitude: 75.7033 }`,
  `{ name: "Ellora Kailasa Rock Temple", period: "6th–11th century", location: "Aurangabad, Maharashtra", description: "A UNESCO World Heritage Site — 100 caves including the monolithic Kailasa Temple carved from a single basalt cliff, the largest monolithic rock excavation in the world.", wikiTitle: "Ellora Caves", href: "/sites/ellora-kailasa-rock-temple", slug: "ellora-kailasa-rock-temple", stateName: "Maharashtra", stateSlug: "maharashtra", latitude: 20.0269, longitude: 75.1790 }`,
  `{ name: "Raigad Maratha Capital Fort", period: "17th century", location: "Raigad, Maharashtra", description: "The capital of the Maratha Empire where Shivaji was crowned in 1674 — a dramatic hilltop fort accessible by ropeway with Shivaji's samadhi.", wikiTitle: "Raigad Fort", href: "/sites/raigad-maratha-capital-fort", slug: "raigad-maratha-capital-fort", stateName: "Maharashtra", stateSlug: "maharashtra", latitude: 18.2340, longitude: 73.4409 }`,
  `{ name: "Elephanta Shiva Caves", period: "5th–8th century", location: "Mumbai, Maharashtra", description: "A UNESCO World Heritage Site on Elephanta Island — rock-cut cave temples with monumental sculptures of Shiva including the famous Trimurti.", wikiTitle: "Elephanta Caves", href: "/sites/elephanta-shiva-caves", slug: "elephanta-shiva-caves", stateName: "Maharashtra", stateSlug: "maharashtra", latitude: 18.9633, longitude: 72.9315 }`,
  `{ name: "CSMT Gothic Railway Station", period: "1887", location: "Mumbai, Maharashtra", description: "A UNESCO World Heritage Site — the Victoria Terminus (now CSMT), the finest example of Victorian Gothic architecture in India, blending Mughal, Hindu and Victorian elements.", wikiTitle: "Chhatrapati Shivaji Maharaj Terminus", href: "/sites/csmt-gothic-railway-station", slug: "csmt-gothic-railway-station", stateName: "Maharashtra", stateSlug: "maharashtra", latitude: 18.9402, longitude: 72.8356 }`,

  // WEST BENGAL
  `{ name: "Dakshineswar Ramakrishna Temple", period: "1855", location: "Kolkata, West Bengal", description: "The temple where Ramakrishna Paramahamsa served and had his mystical visions — central to the Bhakti tradition of Bengal and the heritage of Swami Vivekananda.", wikiTitle: "Dakshineswar Kali Temple", href: "/sites/dakshineswar-ramakrishna-temple", slug: "dakshineswar-ramakrishna-temple", stateName: "West Bengal", stateSlug: "west-bengal", latitude: 22.6555, longitude: 88.3576 }`,
  `{ name: "Belur Math Vivekananda", period: "1938", location: "Howrah, West Bengal", description: "The headquarters of the Ramakrishna Math and Mission — a remarkable temple blending Hindu, Islamic, Buddhist and Christian architectural elements.", wikiTitle: "Belur Math", href: "/sites/belur-math-vivekananda", slug: "belur-math-vivekananda", stateName: "West Bengal", stateSlug: "west-bengal", latitude: 22.6269, longitude: 88.3561 }`,
  `{ name: "Indian Museum Oldest", period: "1814", location: "Kolkata, West Bengal", description: "The oldest and largest museum in India housing over 100,000 objects spanning 5,000 years — from Harappan artefacts and Gupta sculpture to Mughal miniatures.", wikiTitle: "Indian Museum", href: "/sites/indian-museum-oldest", slug: "indian-museum-oldest", stateName: "West Bengal", stateSlug: "west-bengal", latitude: 22.5574, longitude: 88.3511 }`,
  `{ name: "Kalighat Shakti Temple", period: "1809", location: "Kolkata, West Bengal", description: "One of the 51 Shakti Peethas, the most important Kali temple in Bengal — an ancient pilgrimage site on the Hooghly River and a namesake of the city of Kolkata.", wikiTitle: "Kalighat Kali Temple", href: "/sites/kalighat-shakti-temple", slug: "kalighat-shakti-temple", stateName: "West Bengal", stateSlug: "west-bengal", latitude: 22.5212, longitude: 88.3432 }`,
];

// ---- STEP 3: Combine and deduplicate ----
const allEntries = [...entries, ...newEntries];

// Dedup: for each slug, keep the LAST occurrence (newest/richest)
const bySlug = new Map();
for (const entry of allEntries) {
  const slugMatch = entry.match(/slug:\s*"([^"]+)"/);
  if (slugMatch) {
    bySlug.set(slugMatch[1], entry);
  }
}

console.log(`After dedup: ${bySlug.size} unique entries`);

// ---- STEP 4: Write clean file ----
const uniqueEntries = [...bySlug.values()];
const newBody = uniqueEntries.map(e => `  ${e}`).join(',\n');
const result = preamble + '\n' + newBody + '\n' + postamble;

writeFileSync('./lib/heritageSites.ts', result, 'utf8');
console.log('Written successfully.');

// ---- Count per state ----
const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Jammu and Kashmir','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const counts = {};
states.forEach(s => counts[s] = 0);
for (const entry of uniqueEntries) {
  const sn = entry.match(/stateName:\s*"([^"]+)"/);
  if (sn && counts[sn[1]] !== undefined) { counts[sn[1]]++; continue; }
  const loc = entry.match(/location:\s*"([^"]+)"/);
  if (loc) states.forEach(s => { if (loc[1].includes(s)) { counts[s]++; } });
}
console.log('\n=== FINAL COUNTS ===');
const sorted = Object.entries(counts).sort((a,b) => b[1]-a[1]);
let total = 0;
let under20 = 0;
sorted.forEach(([s,c]) => {
  total += c;
  if (c < 20) under20++;
  const flag = c < 20 ? ' <<' : ' OK';
  console.log(s.padEnd(28) + String(c).padStart(4) + flag);
});
console.log(`\nTotal: ${total}  |  Under 20: ${under20}`);
