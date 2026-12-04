export type IndianState = {
  id: string;
  name: string;
  slug: string;
};

export const indianStates: IndianState[] = [
  { id: "IN-AP", name: "Andhra Pradesh", slug: "andhra-pradesh" },
  { id: "IN-AR", name: "Arunachal Pradesh", slug: "arunachal-pradesh" },
  { id: "IN-AS", name: "Assam", slug: "assam" },
  { id: "IN-BR", name: "Bihar", slug: "bihar" },
  { id: "IN-CT", name: "Chhattisgarh", slug: "chhattisgarh" },
  { id: "IN-DL", name: "Delhi", slug: "delhi" },
  { id: "IN-GA", name: "Goa", slug: "goa" },
  { id: "IN-GJ", name: "Gujarat", slug: "gujarat" },
  { id: "IN-HR", name: "Haryana", slug: "haryana" },
  { id: "IN-HP", name: "Himachal Pradesh", slug: "himachal-pradesh" },
  { id: "IN-JH", name: "Jharkhand", slug: "jharkhand" },
  { id: "IN-JK", name: "Jammu and Kashmir", slug: "jammu-and-kashmir" },
  { id: "IN-KA", name: "Karnataka", slug: "karnataka" },
  { id: "IN-KL", name: "Kerala", slug: "kerala" },
  { id: "IN-LA", name: "Ladakh", slug: "ladakh" },
  { id: "IN-MP", name: "Madhya Pradesh", slug: "madhya-pradesh" },
  { id: "IN-MH", name: "Maharashtra", slug: "maharashtra" },
  { id: "IN-MN", name: "Manipur", slug: "manipur" },
  { id: "IN-ML", name: "Meghalaya", slug: "meghalaya" },
  { id: "IN-MZ", name: "Mizoram", slug: "mizoram" },
  { id: "IN-NL", name: "Nagaland", slug: "nagaland" },
  { id: "IN-OD", name: "Odisha", slug: "odisha" },
  { id: "IN-PB", name: "Punjab", slug: "punjab" },
  { id: "IN-RJ", name: "Rajasthan", slug: "rajasthan" },
  { id: "IN-SK", name: "Sikkim", slug: "sikkim" },
  { id: "IN-TN", name: "Tamil Nadu", slug: "tamil-nadu" },
  { id: "IN-TG", name: "Telangana", slug: "telangana" },
  { id: "IN-TR", name: "Tripura", slug: "tripura" },
  { id: "IN-UP", name: "Uttar Pradesh", slug: "uttar-pradesh" },
  { id: "IN-UT", name: "Uttarakhand", slug: "uttarakhand" },
  { id: "IN-WB", name: "West Bengal", slug: "west-bengal" },
];

export const getStateBySlug = (slug: string) =>
  indianStates.find((state) => state.slug === slug);

export const getStateById = (id: string) =>
  indianStates.find((state) => state.id === id);