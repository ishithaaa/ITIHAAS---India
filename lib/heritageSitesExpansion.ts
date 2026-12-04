import type { HeritageSite } from "./heritageSites";

type ExpansionEntry = Pick<
  HeritageSite,
  "name" | "location" | "description" | "wikiTitle" | "stateName"
> & {
  slug: string;
};

function createSite(entry: ExpansionEntry): HeritageSite {
  const wikiPage = encodeURIComponent(entry.wikiTitle.replace(/ /g, "_"));

  return {
    name: entry.name,
    location: entry.location,
    description: entry.description,
    wikiTitle: entry.wikiTitle,
    href: `/sites/${entry.slug}`,
    stateName: entry.stateName,
    stateSlug: entry.stateName?.toLowerCase().replace(/\s+/g, "-"),
    wikipediaUrl: `https://en.wikipedia.org/wiki/${wikiPage}`,
  };
}

export const heritageSitesExpansion: HeritageSite[] = [
  createSite({
    name: "Guntupalle Buddhist Caves",
    location: "Kamavarapukota, Andhra Pradesh",
    description:
      "A Buddhist archaeological complex of rock-cut caves, a chaitya hall and stupas near Kamavarapukota.",
    wikiTitle: "Guntupalle Buddhist Caves",
    stateName: "Andhra Pradesh",
    slug: "guntupalle-buddhist-caves",
  }),
  createSite({
    name: "Sankaram",
    location: "Anakapalli district, Andhra Pradesh",
    description:
      "An archaeological site near Sankaram village with Buddhist caves at the adjacent Bojjannakonda and Lingalametta hillocks.",
    wikiTitle: "Sankaram",
    stateName: "Andhra Pradesh",
    slug: "sankaram-archaeological-site",
  }),
  createSite({
    name: "Kumararama Bhimeswara Temple",
    location: "Samalkota, Kakinada district, Andhra Pradesh",
    description:
      "A Pancharama Shiva temple at Samalkota, also known as Chalukya Kumararama Bhimeswara Temple.",
    wikiTitle: "Kumararama",
    stateName: "Andhra Pradesh",
    slug: "kumararama-bhimeswara-temple",
  }),
  createSite({
    name: "Yaganti Temple",
    location: "Nandyal district, Andhra Pradesh",
    description:
      "A Shiva temple at Yaganti, known as Sri Yaganti Uma Maheswara Temple.",
    wikiTitle: "Yaganti temple",
    stateName: "Andhra Pradesh",
    slug: "yaganti-temple",
  }),

  createSite({
    name: "Gomsi Archaeological Site",
    location: "East Siang district, Arunachal Pradesh",
    description:
      "An ancient archaeological site associated with the Chutia kingdom, dated by the Arunachal Pradesh Directorate of Research to the 13th–14th centuries.",
    wikiTitle: "Gomsi",
    stateName: "Arunachal Pradesh",
    slug: "gomsi-archaeological-site",
  }),

  createSite({
    name: "Deopahar",
    location: "Numaligarh, Golaghat district, Assam",
    description:
      "An archaeological site with remains of an ancient stone temple and sculptures in Numaligarh.",
    wikiTitle: "Deopahar",
    stateName: "Assam",
    slug: "deopahar",
  }),
  createSite({
    name: "Doul Govinda Temple",
    location: "North Guwahati, Assam",
    description:
      "A Krishna temple on the northern bank of the Brahmaputra at Rajaduar, North Guwahati.",
    wikiTitle: "Doul Govinda Temple",
    stateName: "Assam",
    slug: "doul-govinda-temple",
  }),
  createSite({
    name: "Surya Pahar",
    location: "Goalpara district, Assam",
    description:
      "An archaeological and pilgrimage site on a hill in Goalpara district.",
    wikiTitle: "Surya Pahar",
    stateName: "Assam",
    slug: "surya-pahar",
  }),
  createSite({
    name: "Negheriting Shiva Doul",
    location: "Golaghat district, Assam",
    description:
      "A Shiva temple complex in Assam, situated on a hillock near Dergaon.",
    wikiTitle: "Negheriting Shiva Doul",
    stateName: "Assam",
    slug: "negheriting-shiva-doul",
  }),

  createSite({
    name: "Ancestral House of Rajendra Prasad",
    location: "Ziradei, Siwan district, Bihar",
    description:
      "The ancestral home of India's first president, Rajendra Prasad, in Ziradei.",
    wikiTitle: "Ancestral House of Rajendra Prasad",
    stateName: "Bihar",
    slug: "ancestral-house-rajendra-prasad",
  }),
  createSite({
    name: "Vishnupad Temple",
    location: "Gaya, Bihar",
    description:
      "A Hindu temple in Gaya dedicated to Vishnu and associated with the sacred footprint preserved at the shrine.",
    wikiTitle: "Vishnupad Temple",
    stateName: "Bihar",
    slug: "vishnupad-temple",
  }),
  createSite({
    name: "Chirand Archaeological Site",
    location: "Saran district, Bihar",
    description:
      "A settlement mound in Saran district known for archaeological evidence spanning prehistoric periods.",
    wikiTitle: "Chirand",
    stateName: "Bihar",
    slug: "chirand-archaeological-site",
  }),
  createSite({
    name: "Munger Fort",
    location: "Munger, Bihar",
    description:
      "A historic fort overlooking the Ganges at Munger.",
    wikiTitle: "Munger Fort",
    stateName: "Bihar",
    slug: "munger-fort",
  }),

  createSite({
    name: "Chaiturgarh",
    location: "Korba district, Chhattisgarh",
    description:
      "An Archaeological Survey of India-protected hill fort near Katghora in Korba district.",
    wikiTitle: "Chaiturgarh",
    stateName: "Chhattisgarh",
    slug: "chaiturgarh",
  }),
  createSite({
    name: "Mata Kaushalya Temple",
    location: "Chandkhuri, Raipur district, Chhattisgarh",
    description:
      "A temple dedicated to Mata Kaushalya at Chandkhuri in Chhattisgarh.",
    wikiTitle: "Mata Kaushalya Temple",
    stateName: "Chhattisgarh",
    slug: "mata-kaushalya-temple",
  }),
  createSite({
    name: "Mama Bhanja Temple",
    location: "Barsur, Dantewada district, Chhattisgarh",
    description:
      "A historic temple at Barsur, a site of medieval temple remains in Dantewada district.",
    wikiTitle: "Mama Bhanja Temple",
    stateName: "Chhattisgarh",
    slug: "mama-bhanja-temple",
  }),

  createSite({
    name: "Salimgarh Fort",
    location: "Old Delhi, Delhi",
    description:
      "A 16th-century fort built by Salim Shah Suri on an island of the Yamuna in what is now Old Delhi.",
    wikiTitle: "Salimgarh Fort",
    stateName: "Delhi",
    slug: "salimgarh-fort",
  }),
  createSite({
    name: "Kalkaji Mandir",
    location: "Kalkaji, Delhi",
    description:
      "A Hindu temple dedicated to Kali in southern Delhi.",
    wikiTitle: "Kalkaji Mandir",
    stateName: "Delhi",
    slug: "kalkaji-mandir",
  }),
  createSite({
    name: "Yogmaya Temple",
    location: "Mehrauli, Delhi",
    description:
      "A historic Hindu temple in Mehrauli dedicated to the goddess Yogmaya.",
    wikiTitle: "Yogmaya Temple",
    stateName: "Delhi",
    slug: "yogmaya-temple",
  }),
  createSite({
    name: "Hanuman Temple, Connaught Place",
    location: "Connaught Place, Delhi",
    description:
      "A temple dedicated to Hanuman in Connaught Place, one of the traditional five temples of Delhi.",
    wikiTitle: "Hanuman Temple, Connaught Place",
    stateName: "Delhi",
    slug: "hanuman-temple-connaught-place",
  }),

  createSite({
    name: "Safa Mosque",
    location: "Ponda, Goa",
    description:
      "A historic mosque in Ponda with a complex that includes a garden and fountains.",
    wikiTitle: "Safa Mosque, Goa",
    stateName: "Goa",
    slug: "safa-mosque",
  }),
  createSite({
    name: "Chapel of St. Catherine",
    location: "Old Goa, Goa",
    description:
      "A 16th-century chapel in Old Goa, part of the UNESCO-listed churches and convents ensemble.",
    wikiTitle: "Chapel of St. Catherine",
    stateName: "Goa",
    slug: "chapel-of-st-catherine",
  }),
  createSite({
    name: "Church of St. Anne, Talaulim",
    location: "Talaulim, Old Goa, Goa",
    description:
      "A 17th-century church and religious monument in the Santana district of Old Goa.",
    wikiTitle: "Church of St. Anne, Talaulim",
    stateName: "Goa",
    slug: "church-of-st-anne-talaulim",
  }),

  createSite({
    name: "Jami Masjid, Bharuch",
    location: "Bharuch, Gujarat",
    description:
      "A 14th-century Friday mosque located on the hill at Bharuch Fort.",
    wikiTitle: "Jami Masjid, Bharuch",
    stateName: "Gujarat",
    slug: "jami-masjid-bharuch",
  }),
  createSite({
    name: "Bhadreshwar Jain Temple",
    location: "Bhadreshwar, Kutch district, Gujarat",
    description:
      "A historic Jain temple complex in Bhadreshwar, also known as Vasai Jain Temple.",
    wikiTitle: "Bhadreshwar Jain Temple",
    stateName: "Gujarat",
    slug: "bhadreshwar-jain-temple",
  }),
  createSite({
    name: "Gop Temple",
    location: "Gop, Jamnagar district, Gujarat",
    description:
      "An early stone temple at Gop in the Jamnagar region of Gujarat.",
    wikiTitle: "Gop Temple",
    stateName: "Gujarat",
    slug: "gop-temple",
  }),
  createSite({
    name: "Kanthkot Fort",
    location: "Kutch district, Gujarat",
    description:
      "A historic fort in Kutch, Gujarat.",
    wikiTitle: "Kanthkot Fort",
    stateName: "Gujarat",
    slug: "kanthkot-fort",
  }),

  createSite({
    name: "Adi Badri",
    location: "Yamunanagar district, Haryana",
    description:
      "An archaeological and religious site in the Shivalik foothills of northern Haryana.",
    wikiTitle: "Adi Badri, Haryana",
    stateName: "Haryana",
    slug: "adi-badri-haryana",
  }),
  createSite({
    name: "Mangar Bani",
    location: "Faridabad district, Haryana",
    description:
      "A Paleolithic archaeological site and sacred grove in the Aravalli hills near Mangar village.",
    wikiTitle: "Mangar Bani",
    stateName: "Haryana",
    slug: "mangar-bani",
  }),
  createSite({
    name: "Kunal Archaeological Site",
    location: "Fatehabad district, Haryana",
    description:
      "A pre-Harappan settlement site in Fatehabad district.",
    wikiTitle: "Kunal, Haryana",
    stateName: "Haryana",
    slug: "kunal-archaeological-site",
  }),
  createSite({
    name: "Madhogarh Fort",
    location: "Madhogarh, Mahendragarh district, Haryana",
    description:
      "A historic fort in Madhogarh, Haryana.",
    wikiTitle: "Madhogarh Fort, Haryana",
    stateName: "Haryana",
    slug: "madhogarh-fort-haryana",
  }),

  createSite({
    name: "Arki Fort",
    location: "Arki, Solan district, Himachal Pradesh",
    description:
      "A historic hill fort that served as the palace and stronghold of the rulers of Baghal.",
    wikiTitle: "Arki Fort",
    stateName: "Himachal Pradesh",
    slug: "arki-fort",
  }),
  createSite({
    name: "Shikari Devi Temple",
    location: "Mandi district, Himachal Pradesh",
    description:
      "A hilltop temple dedicated to the goddess Shikari Devi in Mandi district.",
    wikiTitle: "Shikari Devi Temple",
    stateName: "Himachal Pradesh",
    slug: "shikari-devi-temple",
  }),
  createSite({
    name: "Lakshana Devi Temple, Bharmour",
    location: "Bharmour, Chamba district, Himachal Pradesh",
    description:
      "An early medieval temple in Bharmour, in the historic Chamba region.",
    wikiTitle: "Lakshana Devi Temple, Bharmour",
    stateName: "Himachal Pradesh",
    slug: "lakshana-devi-temple-bharmour",
  }),
  createSite({
    name: "Kamlah Fort",
    location: "Mandi district, Himachal Pradesh",
    description:
      "A 17th-century fort, also known as Kamlahgarh, in Mandi district.",
    wikiTitle: "Kamlah Fort",
    stateName: "Himachal Pradesh",
    slug: "kamlah-fort",
  }),

  createSite({
    name: "Kauleshwari Temple",
    location: "Chatra district, Jharkhand",
    description:
      "A temple complex on Chatra district's Kauleshwari hill.",
    wikiTitle: "Kauleshwari Temple",
    stateName: "Jharkhand",
    slug: "kauleshwari-temple",
  }),
  createSite({
    name: "Khukhragarh",
    location: "Khunti district, Jharkhand",
    description:
      "An archaeological site associated with the historic Nagvanshi capital of Khukhragarh.",
    wikiTitle: "Khukhragarh",
    stateName: "Jharkhand",
    slug: "khukhragarh",
  }),
  createSite({
    name: "Bindudham Temple",
    location: "Barharwa, Sahibganj district, Jharkhand",
    description:
      "A Hindu temple complex at Barharwa dedicated to the forms of the Tridevi.",
    wikiTitle: "Bindudham",
    stateName: "Jharkhand",
    slug: "bindudham-temple",
  }),

  createSite({
    name: "Wangath Temple Complex",
    location: "Ganderbal district, Jammu and Kashmir",
    description:
      "A group of Hindu temple monuments at Wangath near Naranag in the Kashmir Valley.",
    wikiTitle: "Wangath temple complex",
    stateName: "Jammu and Kashmir",
    slug: "wangath-temple-complex",
  }),
  createSite({
    name: "Shankaragaurishvara Temple",
    location: "Pattan, Baramulla district, Jammu and Kashmir",
    description:
      "A 9th-century Shiva temple attributed to the Utpala dynasty.",
    wikiTitle: "Shankaragaurishvara Temple",
    stateName: "Jammu and Kashmir",
    slug: "shankaragaurishvara-temple",
  }),
  createSite({
    name: "Gufkral Archaeological Site",
    location: "Pulwama district, Jammu and Kashmir",
    description:
      "A cave and archaeological site at Banmir village in the Kashmir Valley.",
    wikiTitle: "Gufkral",
    stateName: "Jammu and Kashmir",
    slug: "gufkral-archaeological-site",
  }),
  createSite({
    name: "Ancient Temple, Ladhoo",
    location: "Ladhoo, Pulwama district, Jammu and Kashmir",
    description:
      "An ancient temple located beside a natural spring at Ladhoo village.",
    wikiTitle: "Ancient Temple, Ladhoo",
    stateName: "Jammu and Kashmir",
    slug: "ancient-temple-ladhoo",
  }),

  createSite({
    name: "Kanaganahalli Buddhist Site",
    location: "Kalaburagi district, Karnataka",
    description:
      "An important Buddhist site near Sannati where an ancient stupa was built.",
    wikiTitle: "Kanaganahalli",
    stateName: "Karnataka",
    slug: "kanaganahalli-buddhist-site",
  }),
  createSite({
    name: "Maski Archaeological Site",
    location: "Raichur district, Karnataka",
    description:
      "An archaeological site on the Maski River known for an Ashokan inscription.",
    wikiTitle: "Maski",
    stateName: "Karnataka",
    slug: "maski-archaeological-site",
  }),
  createSite({
    name: "Hallur Archaeological Site",
    location: "Haveri district, Karnataka",
    description:
      "An archaeological site in Karnataka associated with prehistoric settlement.",
    wikiTitle: "Hallur",
    stateName: "Karnataka",
    slug: "hallur-archaeological-site",
  }),
  createSite({
    name: "Ramalingeshwara Temples, Avani",
    location: "Avani, Kolar district, Karnataka",
    description:
      "A group of temples at Avani, described as being in the Dravida architectural style.",
    wikiTitle: "Ramalingeshwara group of temples, Avani",
    stateName: "Karnataka",
    slug: "ramalingeshwara-temples-avani",
  }),

  createSite({
    name: "Palakkad Fort",
    location: "Palakkad, Kerala",
    description:
      "An old fort situated in the heart of Palakkad city.",
    wikiTitle: "Palakkad Fort",
    stateName: "Kerala",
    slug: "palakkad-fort",
  }),
  createSite({
    name: "St. Angelo Fort",
    location: "Kannur, Kerala",
    description:
      "A coastal fort, also known as Kannur Fort, facing the Arabian Sea.",
    wikiTitle: "St. Angelo Fort",
    stateName: "Kerala",
    slug: "st-angelo-fort",
  }),
  createSite({
    name: "Ariyannur Umbrellas",
    location: "Thrissur district, Kerala",
    description:
      "A prehistoric megalithic burial site with umbrella-shaped laterite monuments.",
    wikiTitle: "Ariyannur Umbrellas",
    stateName: "Kerala",
    slug: "ariyannur-umbrellas",
  }),
  createSite({
    name: "Kudakkallu Parambu",
    location: "Thrissur district, Kerala",
    description:
      "A prehistoric megalithic burial site at Chermanangad with dozens of monuments.",
    wikiTitle: "Kudakkallu Parambu",
    stateName: "Kerala",
    slug: "kudakkallu-parambu",
  }),

  createSite({
    name: "Takthok Monastery",
    location: "Sakti, Leh district, Ladakh",
    description:
      "A Buddhist monastery in Sakti, Ladakh, whose name means 'Stone Roof'.",
    wikiTitle: "Takthok Monastery",
    stateName: "Ladakh",
    slug: "takthok-monastery",
  }),
  createSite({
    name: "Korzok Monastery",
    location: "Korzok, Leh district, Ladakh",
    description:
      "A Tibetan Buddhist monastery of the Drukpa lineage on the northwestern shore of Tso Moriri.",
    wikiTitle: "Korzok Monastery",
    stateName: "Ladakh",
    slug: "korzok-monastery",
  }),
  createSite({
    name: "Saspol Caves",
    location: "Saspol, Leh district, Ladakh",
    description:
      "Buddhist cave temples in the hills behind Saspol, near Leh.",
    wikiTitle: "Saspol Caves",
    stateName: "Ladakh",
    slug: "saspol-caves",
  }),
  createSite({
    name: "Tso Moriri",
    location: "Changthang, Leh district, Ladakh",
    description:
      "A high-altitude lake in Ladakh and a protected wetland of international importance.",
    wikiTitle: "Tso Moriri",
    stateName: "Ladakh",
    slug: "tso-moriri",
  }),

  createSite({
    name: "Tikla Rock Shelters",
    location: "Madhya Pradesh",
    description:
      "An archaeological site and ancient rock shelter known for its petroglyphs.",
    wikiTitle: "Tikla",
    stateName: "Madhya Pradesh",
    slug: "tikla-rock-shelters",
  }),
  createSite({
    name: "Pahargarh Caves",
    location: "Morena district, Madhya Pradesh",
    description:
      "A cave complex near Pahargarh with prehistoric paintings.",
    wikiTitle: "Pahargarh Caves",
    stateName: "Madhya Pradesh",
    slug: "pahargarh-caves",
  }),
  createSite({
    name: "Bharhut Stupa",
    location: "Satna district, Madhya Pradesh",
    description:
      "A Buddhist stupa site known for its carved panels with Brahmi labels.",
    wikiTitle: "Bharhut",
    stateName: "Madhya Pradesh",
    slug: "bharhut-stupa",
  }),
  createSite({
    name: "Eran Archaeological Site",
    location: "Sagar district, Madhya Pradesh",
    description:
      "An ancient town and archaeological site with Gupta-period temple remains.",
    wikiTitle: "Eran",
    stateName: "Madhya Pradesh",
    slug: "eran-archaeological-site",
  }),

  createSite({
    name: "Panhala Fort",
    location: "Panhala, Kolhapur district, Maharashtra",
    description:
      "A hill fort overlooking a strategic pass in the Western Ghats.",
    wikiTitle: "Panhala Fort",
    stateName: "Maharashtra",
    slug: "panhala-fort",
  }),
  createSite({
    name: "Soneri Mahal",
    location: "Aurangabad, Maharashtra",
    description:
      "A historic monument in Aurangabad, also known as the Golden Palace.",
    wikiTitle: "Soneri Mahal",
    stateName: "Maharashtra",
    slug: "soneri-mahal",
  }),
  createSite({
    name: "Pandavleni Caves",
    location: "Nashik, Maharashtra",
    description:
      "A group of ancient Buddhist caves in the hills near Nashik.",
    wikiTitle: "Pandavleni Caves",
    stateName: "Maharashtra",
    slug: "pandavleni-caves",
  }),
  createSite({
    name: "Naldurg Fort",
    location: "Naldurg, Dharashiv district, Maharashtra",
    description:
      "A historic fort at Naldurg, notable for its fortified waterworks and medieval architecture.",
    wikiTitle: "Naldurg Fort",
    stateName: "Maharashtra",
    slug: "naldurg-fort",
  }),

  createSite({
    name: "Pakhangba Temple, Kangla",
    location: "Kangla Fort, Imphal, Manipur",
    description:
      "A Meitei temple dedicated to Pakhangba, located beside the Nungseng Eekon at Kangla.",
    wikiTitle: "Pakhangba Temple, Kangla",
    stateName: "Manipur",
    slug: "pakhangba-temple-kangla",
  }),
  createSite({
    name: "Sekta Archaeological Living Museum",
    location: "Sekta, Imphal East district, Manipur",
    description:
      "An archaeological museum at Sekta, an important site in the history of the Meitei people.",
    wikiTitle: "Sekta Archaeological Living Museum",
    stateName: "Manipur",
    slug: "sekta-archaeological-living-museum",
  }),
  createSite({
    name: "Stonehenge of Manipur",
    location: "Willong Khullen, Senapati district, Manipur",
    description:
      "A prehistoric megalithic monument in the northern mountains of Willong Khullen.",
    wikiTitle: "Stonehenge of Manipur",
    stateName: "Manipur",
    slug: "stonehenge-of-manipur",
  }),
  createSite({
    name: "Site of the Sacred Jackfruit Tree",
    location: "Kaina, Manipur",
    description:
      "A sacred heritage site in Manipur associated with a revered jackfruit tree.",
    wikiTitle: "Sacred Jackfruit Tree",
    stateName: "Manipur",
    slug: "sacred-jackfruit-tree",
  }),

  createSite({
    name: "Mawmluh Cave",
    location: "Meghalaya",
    description:
      "A 7.2-kilometre maze cave formed at the junction of several limestone formations.",
    wikiTitle: "Mawmluh Cave",
    stateName: "Meghalaya",
    slug: "mawmluh-cave",
  }),
  createSite({
    name: "Krem Synrang Pamiang",
    location: "Jaintia Hills district, Meghalaya",
    description:
      "A cave in the Jaintia Hills district of Meghalaya.",
    wikiTitle: "Krem Synrang Pamiang",
    stateName: "Meghalaya",
    slug: "krem-synrang-pamiang",
  }),

  createSite({
    name: "Jaugada",
    location: "Ganjam district, Odisha",
    description:
      "A ruined fortress at the ancient Mauryan provincial capital of Samapa.",
    wikiTitle: "Jaugada",
    stateName: "Odisha",
    slug: "jaugada",
  }),
  createSite({
    name: "Asurgarh",
    location: "Kalahandi district, Odisha",
    description:
      "An archaeological site of an early fortified settlement in Odisha.",
    wikiTitle: "Asurgarh",
    stateName: "Odisha",
    slug: "asurgarh",
  }),
  createSite({
    name: "Langudi Buddhist Complex",
    location: "Jajpur district, Odisha",
    description:
      "A Buddhist archaeological site on Langudi Hill in Jajpur district.",
    wikiTitle: "Langudi",
    stateName: "Odisha",
    slug: "langudi-buddhist-complex",
  }),
  createSite({
    name: "Simhanath Temple",
    location: "Cuttack district, Odisha",
    description:
      "A temple dedicated to Shiva on an island in the Mahanadi River.",
    wikiTitle: "Simhanath Temple",
    stateName: "Odisha",
    slug: "simhanath-temple",
  }),

  createSite({
    name: "Dakhni Sarai",
    location: "Mallian Kalan, Punjab",
    description:
      "A 17th-century Mughal caravanserai on the historic route between Agra and Lahore.",
    wikiTitle: "Dakhni Sarai",
    stateName: "Punjab",
    slug: "dakhni-sarai",
  }),
  createSite({
    name: "Phillaur Fort",
    location: "Phillaur, Punjab",
    description:
      "A historic fort on the Grand Trunk Road, also known as Maharaja Ranjit Singh Fort.",
    wikiTitle: "Phillaur Fort",
    stateName: "Punjab",
    slug: "phillaur-fort",
  }),
  createSite({
    name: "Qila Mubarak, Faridkot",
    location: "Faridkot, Punjab",
    description:
      "A historic fortress associated with the princely state of Faridkot.",
    wikiTitle: "Qila Mubarak, Faridkot",
    stateName: "Punjab",
    slug: "qila-mubarak-faridkot",
  }),

  createSite({
    name: "Chand Baori",
    location: "Abhaneri, Dausa district, Rajasthan",
    description:
      "A deep stepwell at Abhaneri, among the largest and deepest in India.",
    wikiTitle: "Chand Baori",
    stateName: "Rajasthan",
    slug: "chand-baori",
  }),
  createSite({
    name: "Bhandasar Jain Temple",
    location: "Bikaner, Rajasthan",
    description:
      "A protected Śvetāmbara Jain temple in Bikaner, known for its wall paintings.",
    wikiTitle: "Bhandasar Jain Temple",
    stateName: "Rajasthan",
    slug: "bhandasar-jain-temple",
  }),
  createSite({
    name: "Lohagarh Fort",
    location: "Bharatpur, Rajasthan",
    description:
      "An 18th-century fort commissioned by Maharaja Suraj Mal at Bharatpur.",
    wikiTitle: "Lohagarh Fort",
    stateName: "Rajasthan",
    slug: "lohagarh-fort",
  }),
  createSite({
    name: "Juna Mahal",
    location: "Dungarpur, Rajasthan",
    description:
      "A palace complex at the foothills of Dhanmata Hill in Dungarpur.",
    wikiTitle: "Juna Mahal",
    stateName: "Rajasthan",
    slug: "juna-mahal",
  }),

  createSite({
    name: "Keezhadi Excavation Site",
    location: "Sivaganga district, Tamil Nadu",
    description:
      "A Sangam-period settlement site excavated by the Archaeological Survey of India and Tamil Nadu State Department of Archaeology.",
    wikiTitle: "Keezhadi excavation site",
    stateName: "Tamil Nadu",
    slug: "keezhadi-excavation-site",
  }),
  createSite({
    name: "Narasimhaswamy Temple, Namakkal",
    location: "Namakkal, Tamil Nadu",
    description:
      "A Dravidian-style temple in Namakkal dedicated to Narasimha.",
    wikiTitle: "Narasimhaswamy Temple, Namakkal",
    stateName: "Tamil Nadu",
    slug: "narasimhaswamy-temple-namakkal",
  }),
  createSite({
    name: "Sankagiri Fort",
    location: "Sankagiri, Salem district, Tamil Nadu",
    description:
      "A historic hill fort at Sankagiri in Salem district.",
    wikiTitle: "Sankagiri Fort",
    stateName: "Tamil Nadu",
    slug: "sankagiri-fort",
  }),
  createSite({
    name: "Vijayalaya Choleeswaram",
    location: "Narthamalai, Pudukkottai district, Tamil Nadu",
    description:
      "An early Chola-era Shiva temple at Narthamalai.",
    wikiTitle: "Vijayalaya Choleeswaram",
    stateName: "Tamil Nadu",
    slug: "vijayalaya-choleeswaram",
  }),

  createSite({
    name: "Medak Fort",
    location: "Medak district, Telangana",
    description:
      "A fort built by the Kakatiya rulers north of Medak town.",
    wikiTitle: "Medak Fort",
    stateName: "Telangana",
    slug: "medak-fort",
  }),
  createSite({
    name: "Rachakonda Fort",
    location: "Yadadri Bhuvanagiri district, Telangana",
    description:
      "A 14th-century fort built by the Recherla Nayaka ruler Anapotanayaka.",
    wikiTitle: "Rachakonda Fort",
    stateName: "Telangana",
    slug: "rachakonda-fort",
  }),

  createSite({
    name: "Devtamura Rock Sculptures",
    location: "South Tripura district, Tripura",
    description:
      "An archaeological site of carved Hindu deities on a hill beside the Gomati River.",
    wikiTitle: "Devtamura",
    stateName: "Tripura",
    slug: "devtamura-rock-sculptures",
  }),

  createSite({
    name: "Jetavana",
    location: "Sravasti district, Uttar Pradesh",
    description:
      "An ancient Buddhist monastery site traditionally associated with Jeta's Grove.",
    wikiTitle: "Jetavana",
    stateName: "Uttar Pradesh",
    slug: "jetavana",
  }),

  createSite({
    name: "Maya Devi Temple, Haridwar",
    location: "Haridwar, Uttarakhand",
    description:
      "A Hindu temple in Haridwar dedicated to the goddess Maya.",
    wikiTitle: "Maya Devi Temple, Haridwar",
    stateName: "Uttarakhand",
    slug: "maya-devi-temple-haridwar",
  }),
  createSite({
    name: "Kasar Devi",
    location: "Almora district, Uttarakhand",
    description:
      "A temple and pilgrimage site in the hills near Almora.",
    wikiTitle: "Kasar Devi",
    stateName: "Uttarakhand",
    slug: "kasar-devi",
  }),
  createSite({
    name: "Kalpeshwar Temple",
    location: "Chamoli district, Uttarakhand",
    description:
      "A Himalayan Shiva temple and one of the Panch Kedar pilgrimage shrines.",
    wikiTitle: "Kalpeshwar",
    stateName: "Uttarakhand",
    slug: "kalpeshwar-temple",
  }),
  createSite({
    name: "Mahasu Devta Temple",
    location: "Hanol, Dehradun district, Uttarakhand",
    description:
      "A temple dedicated to Mahasu Devta at Hanol in Uttarakhand.",
    wikiTitle: "Mahasu Devta Temple",
    stateName: "Uttarakhand",
    slug: "mahasu-devta-temple",
  }),

  createSite({
    name: "Char Bangla Temples",
    location: "Baranagar, Murshidabad district, West Bengal",
    description:
      "A group of temples at Baranagar in the Murshidabad district.",
    wikiTitle: "Char Bangla Temples",
    stateName: "West Bengal",
    slug: "char-bangla-temples",
  }),
  createSite({
    name: "Gokulchand Temple",
    location: "Gokulnagar, Bankura district, West Bengal",
    description:
      "A historic temple in Bankura district, built in the traditional temple style of the region.",
    wikiTitle: "Gokulchand temple",
    stateName: "West Bengal",
    slug: "gokulchand-temple",
  }),
  createSite({
    name: "Jalpesh Temple",
    location: "Jalpaiguri district, West Bengal",
    description:
      "A Hindu temple in Jalpaiguri district dedicated to Shiva.",
    wikiTitle: "Jalpesh Temple",
    stateName: "West Bengal",
    slug: "jalpesh-temple",
  }),
];
