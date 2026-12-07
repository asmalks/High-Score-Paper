export interface GeoItem {
  name: string;
  slug: string;
  code: string;
  authority: string;
}

export const INDIA_STATES: GeoItem[] = [
  { name: "Andhra Pradesh", slug: "andhra-pradesh", code: "AP", authority: "APPSC" },
  { name: "Arunachal Pradesh", slug: "arunachal-pradesh", code: "AR", authority: "APPSC" },
  { name: "Assam", slug: "assam", code: "AS", authority: "APSC" },
  { name: "Bihar", slug: "bihar", code: "BR", authority: "BPSC" },
  { name: "Chhattisgarh", slug: "chhattisgarh", code: "CG", authority: "CGPSC" },
  { name: "Goa", slug: "goa", code: "GA", authority: "GPSC" },
  { name: "Gujarat", slug: "gujarat", code: "GJ", authority: "GPSC" },
  { name: "Haryana", slug: "haryana", code: "HR", authority: "HPSC" },
  { name: "Himachal Pradesh", slug: "himachal-pradesh", code: "HP", authority: "HPPSC" },
  { name: "Jharkhand", slug: "jharkhand", code: "JH", authority: "JPSC" },
  { name: "Karnataka", slug: "karnataka", code: "KA", authority: "KPSC" },
  { name: "Kerala", slug: "kerala", code: "KL", authority: "Kerala PSC" },
  { name: "Madhya Pradesh", slug: "madhya-pradesh", code: "MP", authority: "MPPSC" },
  { name: "Maharashtra", slug: "maharashtra", code: "MH", authority: "MPSC" },
  { name: "Manipur", slug: "manipur", code: "MN", authority: "MPSC" },
  { name: "Meghalaya", slug: "meghalaya", code: "ML", authority: "MPSC" },
  { name: "Mizoram", slug: "mizoram", code: "MZ", authority: "MPSC" },
  { name: "Nagaland", slug: "nagaland", code: "NL", authority: "NPSC" },
  { name: "Odisha", slug: "odisha", code: "OD", authority: "OPSC" },
  { name: "Punjab", slug: "punjab", code: "PB", authority: "PPSC" },
  { name: "Rajasthan", slug: "rajasthan", code: "RJ", authority: "RPSC" },
  { name: "Sikkim", slug: "sikkim", code: "SK", authority: "SPSC" },
  { name: "Tamil Nadu", slug: "tamil-nadu", code: "TN", authority: "TNPSC" },
  { name: "Telangana", slug: "telangana", code: "TG", authority: "TGPSC" },
  { name: "Tripura", slug: "tripura", code: "TR", authority: "TPSC" },
  { name: "Uttar Pradesh", slug: "uttar-pradesh", code: "UP", authority: "UPPSC" },
  { name: "Uttarakhand", slug: "uttarakhand", code: "UK", authority: "UKPSC" },
  { name: "West Bengal", slug: "west-bengal", code: "WB", authority: "WBPSC" },
];

export const INDIA_UNION_TERRITORIES: GeoItem[] = [
  { name: "Andaman and Nicobar Islands", slug: "andaman-and-nicobar-islands", code: "AN", authority: "A&N Administration" },
  { name: "Chandigarh", slug: "chandigarh", code: "CH", authority: "Chandigarh Administration" },
  { name: "Dadra and Nagar Haveli and Daman and Diu", slug: "dadra-and-nagar-haveli-and-daman-and-diu", code: "DN", authority: "DNH & DD Administration" },
  { name: "Delhi", slug: "delhi", code: "DL", authority: "DSSSB" },
  { name: "Jammu and Kashmir", slug: "jammu-and-kashmir", code: "JK", authority: "JKPSC" },
  { name: "Ladakh", slug: "ladakh", code: "LA", authority: "Ladakh Administration" },
  { name: "Lakshadweep", slug: "lakshadweep", code: "LD", authority: "Lakshadweep Administration" },
  { name: "Puducherry", slug: "puducherry", code: "PY", authority: "Puducherry Govt" },
];

export const DEFAULT_QUALIFICATIONS = [
  { name: "10th Pass", slug: "10th-pass" },
  { name: "12th Pass", slug: "12th-pass" },
  { name: "Diploma", slug: "diploma" },
  { name: "ITI", slug: "iti" },
  { name: "Undergraduate", slug: "undergraduate" },
  { name: "Graduate", slug: "graduation" },
  { name: "Postgraduate", slug: "postgraduate" },
  { name: "Professional Degree", slug: "professional-degree" },
  { name: "Other", slug: "other" },
];
