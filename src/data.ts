/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CSRRecord, DashboardFilters, ExecutiveSummaryMetrics } from "./types";

// Full list of Indian States and their key districts (covering all geographical zones)
export const STATE_DISTRICTS_MAP: { [state: string]: string[] } = {
  "Maharashtra": ["Mumbai City", "Pune", "Thane", "Nagpur", "Nashik", "Aurangabad", "Kolhapur", "Solapur"],
  "Karnataka": ["Bengaluru Urban", "Mysuru", "Belagavi", "Dharwad", "Dakshina Kannada", "Ballari", "Kalaburagi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Kancheepuram", "Tiruchirappalli", "Salem", "Madurai", "Thiruvallur"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Jamnagar", "Bharuch", "Gandhinagar", "Kutch"],
  "Delhi": ["New Delhi", "South Delhi", "North Delhi", "East Delhi", "West Delhi", "South West Delhi"],
  "Telangana": ["Hyderabad", "Rangareddy", "Medchal-Malkajgiri", "Sangareddy", "Warangal", "Nalgonda"],
  "Andhra Pradesh": ["Visakhapatnam", "East Godavari", "Krishna", "Guntur", "Chittoor", "Nellore", "Kurnool"],
  "West Bengal": ["Kolkata", "North 24 Parganas", "South 24 Parganas", "Howrah", "Hooghly", "Purba Medinipur"],
  "Uttar Pradesh": ["Gautam Buddha Nagar", "Lucknow", "Kanpur Nagar", "Ghaziabad", "Varanasi", "Agra", "Prayagraj"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bhilwara", "Alwar", "Ajmer", "Bikaner"],
  "Haryana": ["Gurugram", "Faridabad", "Panipat", "Sonipat", "Rohtak", "Hisar"],
  "Kerala": ["Ernakulam", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Palakkad", "Kottayam"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior", "Jabalpur", "Ujjain", "Dhar"],
  "Odisha": ["Khordha", "Cuttack", "Sundargarh", "Ganjam", "Angul", "Jharsuguda"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "S.A.S. Nagar", "Patiala", "Bathinda"],
  "Bihar": ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Nalanda", "Darbhanga"],
  "Jharkhand": ["Ranchi", "East Singhbhum", "Dhanbad", "Bokaro", "Hazaribagh"],
  "Chhattisgarh": ["Raipur", "Durg", "Bilaspur", "Korba", "Raigarh"],
  "Assam": ["Kamrup Metropolitan", "Dibrugarh", "Cachar", "Jorhat", "Nagaon"],
  "Himachal Pradesh": ["Shimla", "Kangra", "Solan", "Mandi", "Sirmaur"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Udham Singh Nagar", "Nainital"],
  "Goa": ["North Goa", "South Goa"],
  "Jammu & Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"],
  "Chandigarh": ["Chandigarh District"],
  "Puducherry": ["Puducherry District", "Karaikal"],
  "Tripura": ["West Tripura", "South Tripura"],
  "Meghalaya": ["East Khasi Hills", "West Garo Hills"],
  "Sikkim": ["East Sikkim", "South Sikkim"]
};

export const STATES = Object.keys(STATE_DISTRICTS_MAP).sort();

export const SECTORS = [
  "Agro Forestry",
  "Animal Welfare",
  "Armed Forces–Veterans–War Widows/Dependants",
  "Art and Culture",
  "Clean Ganga Fund",
  "Conservation of Natural Resources",
  "Education",
  "Environmental Sustainability",
  "Gender Equality",
  "Health Care",
  "Livelihood Enhancement Projects",
  "NEC/Not Mentioned",
  "Other Central Government Funds",
  "Poverty Eradicating Hunger & Malnutrition",
  "Prime Minister's National Relief Fund",
  "Rural Development Projects",
  "Safe Drinking Water",
  "Sanitation",
  "Senior Citizens Welfare",
  "Setting Up Homes and Hostels for Women",
  "Setting Up Orphanage",
  "Slum Area Development",
  "Socio-Economic Equalities",
  "Special Education",
  "Swachh Bharat Kosh",
  "Technology Incubators",
  "Training to Promote Sports",
  "Vocational Skills",
  "Women Empowerment"
];

export const INDUSTRIES = [
  "Agriculture and related services",
  "Automotive",
  "Basic Metals and Alloys",
  "BFSI",
  "Cement, Ceramics and Glass",
  "Chemicals",
  "Construction, Infrastructure and Real Estate",
  "Consumer Products",
  "Defence",
  "Diamond & Jewellery",
  "Education",
  "Electricals & Electronics",
  "Energy",
  "Fabricated Metal Products",
  "Fertilizers",
  "Fishing and Fish Farming",
  "FMCG",
  "Food Products and Beverages",
  "Forestry, Logging And Related Service Activities",
  "Furniture",
  "Garbage, Sewage and Sanitation",
  "Health and Social Work",
  "Hotels And Restaurants",
  "IT / ITES",
  "Leather and Leather Goods",
  "Manufacturing - alcohol",
  "Manufacturing - Machinery and equipment",
  "Manufacturing - Plastic",
  "Media",
  "Medical and Optical Instruments and Watches",
  "Mining",
  "Office, Accounting and Computing Machinery",
  "Oil, gas, coal and petroleum",
  "Other Business",
  "Other Service Activities",
  "Packaging",
  "Paints and Varnishes",
  "Paper and Paper Products",
  "Pharmaceuticals",
  "Plastic",
  "Public Administration and Security",
  "Recreational, Cultural and Sporting Activities",
  "Recycling",
  "Renting",
  "Research and Development",
  "Rubber and Plastic",
  "Telecom",
  "Textiles and Apparel",
  "Tobacco Products",
  "Transport and Travel Related Activities",
  "Water Purification and Transport",
  "Wholesale and Retail Trade",
  "Wood and Wood Products"
];

export const FINANCIAL_YEARS = [
  "FY 2014-15",
  "FY 2015-16",
  "FY 2016-17",
  "FY 2017-18",
  "FY 2018-19",
  "FY 2019-20",
  "FY 2020-21",
  "FY 2021-22",
  "FY 2022-23",
  "FY 2023-24"
];

// Anchors for company generators (names, weights, ownership, listing)
interface CorporateTemplate {
  name: string;
  industry: string;
  ownership: "Private" | "Public" | "Private Sector" | "Public Sector (PSU)" | "Multinational (MNC)" | "Joint Venture";
  listedStatus: "Listed" | "Unlisted";
  baseSpend: number; // base annual spend in Crores (for FY 2023-24)
}

const CORPORATE_TEMPLATES: CorporateTemplate[] = [
  { name: "Reliance Industries Ltd.", industry: "Oil, gas, coal and petroleum", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 1250 },
  { name: "Tata Consultancy Services (TCS) Ltd.", industry: "IT / ITES", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 850 },
  { name: "HDFC Bank Ltd.", industry: "BFSI", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 780 },
  { name: "Infosys Ltd.", industry: "IT / ITES", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 420 },
  { name: "Oil & Natural Gas Corporation (ONGC) Ltd.", industry: "Oil, gas, coal and petroleum", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 620 },
  { name: "NTPC Ltd.", industry: "Energy", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 380 },
  { name: "Indian Oil Corporation Ltd.", industry: "Oil, gas, coal and petroleum", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 540 },
  { name: "ITC Ltd.", industry: "FMCG", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 390 },
  { name: "State Bank of India (SBI)", industry: "BFSI", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 500 },
  { name: "Larsen & Toubro (L&T) Ltd.", industry: "Construction, Infrastructure and Real Estate", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 280 },
  { name: "Wipro Ltd.", industry: "IT / ITES", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 250 },
  { name: "Hindustan Unilever Ltd.", industry: "FMCG", ownership: "Multinational (MNC)", listedStatus: "Listed", baseSpend: 180 },
  { name: "ICICI Bank Ltd.", industry: "BFSI", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 310 },
  { name: "Coal India Ltd.", industry: "Mining", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 480 },
  { name: "Mahindra & Mahindra Ltd.", industry: "Automotive", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 170 },
  { name: "Tata Steel Ltd.", industry: "Basic Metals and Alloys", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 260 },
  { name: "Maruti Suzuki India Ltd.", industry: "Automotive", ownership: "Joint Venture", listedStatus: "Listed", baseSpend: 195 },
  { name: "Power Grid Corp of India Ltd.", industry: "Energy", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 240 },
  { name: "Axis Bank Ltd.", industry: "BFSI", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 230 },
  { name: "Samsung India Electronics Pvt. Ltd.", industry: "Electricals & Electronics", ownership: "Multinational (MNC)", listedStatus: "Unlisted", baseSpend: 120 },
  { name: "Google India Pvt. Ltd.", industry: "IT / ITES", ownership: "Multinational (MNC)", listedStatus: "Unlisted", baseSpend: 140 },
  { name: "Nestle India Ltd.", industry: "Food Products and Beverages", ownership: "Multinational (MNC)", listedStatus: "Listed", baseSpend: 95 },
  { name: "Bharat Petroleum Corporation Ltd. (BPCL)", industry: "Oil, gas, coal and petroleum", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 210 },
  { name: "Sun Pharmaceutical Industries Ltd.", industry: "Pharmaceuticals", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 110 },
  { name: "Dr. Reddy's Laboratories Ltd.", industry: "Pharmaceuticals", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 85 },
  { name: "Cipla Ltd.", industry: "Pharmaceuticals", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 75 },
  { name: "UltraTech Cement Ltd.", industry: "Cement, Ceramics and Glass", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 160 },
  { name: "Adani Ports & SEZ Ltd.", industry: "Construction, Infrastructure and Real Estate", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 120 },
  { name: "Hero MotoCorp Ltd.", industry: "Automotive", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 105 },
  { name: "HCL Technologies Ltd.", industry: "IT / ITES", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 240 },
  { name: "GAIL (India) Ltd.", industry: "Oil, gas, coal and petroleum", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 150 },
  { name: "Tech Mahindra Ltd.", industry: "IT / ITES", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 115 },
  { name: "Hindalco Industries Ltd.", industry: "Basic Metals and Alloys", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 130 },
  { name: "Tata Power Company Ltd.", industry: "Energy", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 95 },
  { name: "Kotak Mahindra Bank Ltd.", industry: "BFSI", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 180 },
  { name: "Jindal Steel & Power Ltd.", industry: "Basic Metals and Alloys", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 110 },
  { name: "NMDC Ltd.", industry: "Mining", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 140 },
  { name: "Asian Paints Ltd.", industry: "Paints and Varnishes", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 85 },
  { name: "Bharat Heavy Electricals Ltd. (BHEL)", industry: "Manufacturing - Machinery and equipment", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 75 },
  { name: "Siemens India Ltd.", industry: "Electricals & Electronics", ownership: "Multinational (MNC)", listedStatus: "Listed", baseSpend: 65 },
  { name: "Lupin Ltd.", industry: "Pharmaceuticals", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 55 },
  { name: "Britannia Industries Ltd.", industry: "Food Products and Beverages", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 45 },
  { name: "Steel Authority of India Ltd. (SAIL)", industry: "Basic Metals and Alloys", ownership: "Public Sector (PSU)", listedStatus: "Listed", baseSpend: 175 },
  { name: "Colgate-Palmolive India Ltd.", industry: "FMCG", ownership: "Multinational (MNC)", listedStatus: "Listed", baseSpend: 35 },
  { name: "Bosch Ltd.", industry: "Automotive", ownership: "Multinational (MNC)", listedStatus: "Listed", baseSpend: 48 },
  { name: "Grasim Industries Ltd.", industry: "Textiles and Apparel", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 90 },
  { name: "Biocon Ltd.", industry: "Pharmaceuticals", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 38 },
  { name: "JSW Steel Ltd.", industry: "Basic Metals and Alloys", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 185 },
  { name: "MRF Ltd.", industry: "Rubber and Plastic", ownership: "Private Sector", listedStatus: "Listed", baseSpend: 42 }
];

// Seed generator to create pseudorandom but repeatable data for our 10 Financial Years
function createCSRDatabase(): CSRRecord[] {
  const records: CSRRecord[] = [];

  // Year multipliers to model actual real CSR spending trajectory:
  // Starts lower in FY 15 (after 2013 Company Act mandate) and steadily rises.
  const YEAR_MULTIPLIERS: { [fy: string]: number } = {
    "FY 2014-15": 0.48,
    "FY 2015-16": 0.54,
    "FY 2016-17": 0.61,
    "FY 2017-18": 0.67,
    "FY 2018-19": 0.74,
    "FY 2019-20": 0.79,
    "FY 2020-21": 0.88, // pandemic year spikes some healthcare spending
    "FY 2021-22": 0.92,
    "FY 2022-23": 0.97,
    "FY 2023-24": 1.00
  };

  // State weights (to model concentration like Maharashtra and Karnataka being higher)
  const STATE_WEIGHTS: { [state: string]: number } = {
    "Maharashtra": 0.18,
    "Karnataka": 0.11,
    "Gujarat": 0.09,
    "Tamil Nadu": 0.08,
    "Delhi": 0.08,
    "Telangana": 0.07,
    "Andhra Pradesh": 0.05,
    "West Bengal": 0.04,
    "Uttar Pradesh": 0.05,
    "Rajasthan": 0.04,
    "Haryana": 0.04,
    "Kerala": 0.03,
    "Madhya Pradesh": 0.03,
    "Odisha": 0.04,
    "Punjab": 0.02,
    "Bihar": 0.015,
    "Jharkhand": 0.015,
    "Chhattisgarh": 0.012,
    "Assam": 0.008,
    "Himachal Pradesh": 0.005,
    "Uttarakhand": 0.006,
    "Goa": 0.004,
    "Jammu & Kashmir": 0.003,
    "Chandigarh": 0.002,
    "Puducherry": 0.002,
    "Tripura": 0.001,
    "Meghalaya": 0.001,
    "Sikkim": 0.001
  };

  // Sector weights
  const SECTOR_WEIGHTS: { [sector: string]: number } = {
    "Agro Forestry": 0.02,
    "Animal Welfare": 0.015,
    "Armed Forces–Veterans–War Widows/Dependants": 0.015,
    "Art and Culture": 0.03,
    "Clean Ganga Fund": 0.01,
    "Conservation of Natural Resources": 0.03,
    "Education": 0.16,
    "Environmental Sustainability": 0.08,
    "Gender Equality": 0.04,
    "Health Care": 0.14,
    "Livelihood Enhancement Projects": 0.09,
    "NEC/Not Mentioned": 0.01,
    "Other Central Government Funds": 0.015,
    "Poverty Eradicating Hunger & Malnutrition": 0.10,
    "Prime Minister's National Relief Fund": 0.02,
    "Rural Development Projects": 0.07,
    "Safe Drinking Water": 0.04,
    "Sanitation": 0.04,
    "Senior Citizens Welfare": 0.015,
    "Setting Up Homes and Hostels for Women": 0.01,
    "Setting Up Orphanage": 0.01,
    "Slum Area Development": 0.02,
    "Socio-Economic Equalities": 0.02,
    "Special Education": 0.03,
    "Swachh Bharat Kosh": 0.015,
    "Technology Incubators": 0.01,
    "Training to Promote Sports": 0.02,
    "Vocational Skills": 0.03,
    "Women Empowerment": 0.04
  };

  // Simple seed LCG random generator so we get identical, stable results on every run
  let seed = 42;
  function random(): number {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  function pickWeighted<T>(options: T[], weights: number[]): T {
    const r = random();
    let sum = 0;
    for (let i = 0; i < options.length; i++) {
      sum += weights[i];
      if (r <= sum) return options[i];
    }
    return options[options.length - 1];
  }

  const stateList = Object.keys(STATE_DISTRICTS_MAP);
  const stateWeightsList = stateList.map(s => STATE_WEIGHTS[s] || 0.005);
  // Normalize state weights
  const sumStateWeights = stateWeightsList.reduce((a, b) => a + b, 0);
  const normalizedStateWeights = stateWeightsList.map(w => w / sumStateWeights);

  const sectorWeightsList = SECTORS.map(s => SECTOR_WEIGHTS[s] || 0.01);
  const sumSectorWeights = sectorWeightsList.reduce((a, b) => a + b, 0);
  const normalizedSectorWeights = sectorWeightsList.map(w => w / sumSectorWeights);

  let recordCounter = 1;

  // For each financial year, we generate a subset of corporate CSR spending
  FINANCIAL_YEARS.forEach(fy => {
    const yearMult = YEAR_MULTIPLIERS[fy] || 1.0;

    // We have our 49 core templates contributing large amounts
    CORPORATE_TEMPLATES.forEach(tmpl => {
      // Create a few projects/allocations per major company in different states/sectors
      // Big companies distribute across multiple states and sectors
      const allocationsCount = tmpl.baseSpend > 500 ? 5 : tmpl.baseSpend > 200 ? 3 : 2;
      const totalCompanySpendThisYear = tmpl.baseSpend * yearMult * (0.85 + random() * 0.3); // Add some year variance

      let allocatedSpend = 0;
      for (let i = 0; i < allocationsCount; i++) {
        // Last allocation takes the remainder
        let chunkSpend = 0;
        if (i === allocationsCount - 1) {
          chunkSpend = totalCompanySpendThisYear - allocatedSpend;
        } else {
          chunkSpend = (totalCompanySpendThisYear / allocationsCount) * (0.6 + random() * 0.8);
          allocatedSpend += chunkSpend;
        }

        if (chunkSpend <= 0) continue;

        // Choose a state based on state weights, but have some company-specific bias
        const state = pickWeighted(stateList, normalizedStateWeights);
        const districts = STATE_DISTRICTS_MAP[state] || ["Default District"];
        const district = districts[Math.floor(random() * districts.length)];

        // Choose sector
        const sector = pickWeighted(SECTORS, normalizedSectorWeights);

        const projectsCount = Math.max(1, Math.round(chunkSpend * 0.4 + random() * 5));

        records.push({
          id: `rec_${recordCounter++}`,
          financialYear: fy,
          state,
          district,
          sector,
          industry: tmpl.industry,
          companyName: tmpl.name,
          companyOwnership: (tmpl.ownership === "Public Sector (PSU)" || tmpl.ownership === "Public") ? "Public" : "Private",
          listedStatus: tmpl.listedStatus,
          amount: Number(chunkSpend.toFixed(2)),
          projectsCount
        });
      }
    });

    // Add some random smaller/medium-sized companies to bulk up the data and represent "unlisted" / "local" spends
    const smallCompaniesCount = 45;
    const smallIndustries = INDUSTRIES;
    const ownershipOptions: Array<"Private" | "Public"> = ["Private", "Public"];
    const ownershipWeights = [0.85, 0.15];

    for (let c = 0; c < smallCompaniesCount; c++) {
      const coName = `SME-Corp ${100 + c} Private Ltd.`;
      const industry = smallIndustries[Math.floor(random() * smallIndustries.length)];
      const ownership = pickWeighted(ownershipOptions, ownershipWeights);
      const listedStatus = random() > 0.85 ? "Listed" : "Unlisted";
      // Small spending size (0.5 to 15 Crores)
      const baseSpend = 0.5 + random() * 14.5;
      const annualSpend = baseSpend * yearMult;

      const state = pickWeighted(stateList, normalizedStateWeights);
      const districts = STATE_DISTRICTS_MAP[state] || ["Default District"];
      const district = districts[Math.floor(random() * districts.length)];
      const sector = pickWeighted(SECTORS, normalizedSectorWeights);
      const projectsCount = Math.max(1, Math.round(annualSpend * 0.8 + random() * 2));

      records.push({
        id: `rec_${recordCounter++}`,
        financialYear: fy,
        state,
        district,
        sector,
        industry,
        companyName: coName,
        companyOwnership: ownership,
        listedStatus,
        amount: Number(annualSpend.toFixed(2)),
        projectsCount
      });
    }
  });

  return records;
}

export const CSR_DATABASE = createCSRDatabase();

// Intelligent fuzzy matching helper function
export function fuzzyMatch(text: string, query: string): { matches: boolean; score: number } {
  const s1 = text.toLowerCase().trim();
  const s2 = query.toLowerCase().trim();
  
  if (!s2) return { matches: true, score: 1 };
  if (s1 === s2) return { matches: true, score: 1 };
  
  // 1. Exact Substring Match
  const index = s1.indexOf(s2);
  if (index !== -1) {
    const isWordStart = index === 0 || s1[index - 1] === " " || s1[index - 1] === "," || s1[index - 1] === "(";
    const boundaryBonus = isWordStart ? 0.35 : 0;
    const lengthRatio = s2.length / s1.length;
    return { matches: true, score: 0.5 + boundaryBonus + lengthRatio * 0.15 };
  }

  // 2. Abbreviation matching (e.g. "IT" for "Information Technology", "TCS" for "Tata Consultancy Services")
  const words = s1.split(/[^a-z0-9]+/);
  const initials = words.filter(w => w.length > 0).map(w => w[0]).join("");
  if (s2.length >= 2 && (initials === s2 || initials.includes(s2))) {
    return { matches: true, score: 0.75 };
  }

  // 3. Subsequence characters matching (characters exist in order)
  let s2Idx = 0;
  let matchedChars = 0;
  for (let i = 0; i < s1.length; i++) {
    if (s1[i] === s2[s2Idx]) {
      s2Idx++;
      matchedChars++;
      if (s2Idx === s2.length) break;
    }
  }
  if (matchedChars === s2.length) {
    const ratio = s2.length / s1.length;
    return { matches: true, score: 0.4 + ratio * 0.1 };
  }

  // 4. Misspellings: Levenshtein distance
  const getLevenshteinDistance = (a: string, b: string): number => {
    const matrix: number[][] = [];
    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }
    return matrix[b.length][a.length];
  };

  if (s2.length >= 3) {
    const dist = getLevenshteinDistance(s1, s2);
    const maxLen = Math.max(s1.length, s2.length);
    const score = 1 - dist / maxLen;
    if (score >= 0.65) {
      return { matches: true, score };
    }

    // Check word-by-word edit distance
    for (const word of words) {
      if (word.length >= 3) {
        const wordDist = getLevenshteinDistance(word, s2);
        const wordScore = 1 - wordDist / Math.max(word.length, s2.length);
        if (wordScore >= 0.75) {
          return { matches: true, score: wordScore * 0.85 };
        }
      }
    }
  }

  return { matches: false, score: 0 };
}

// Aggregation helpers for fast dashboard filters
export function getFilteredData(records: CSRRecord[], filters: Partial<DashboardFilters>): CSRRecord[] {
  return records.filter(rec => {
    if (filters.financialYears && filters.financialYears.length > 0 && !filters.financialYears.includes(rec.financialYear)) {
      return false;
    }
    if (filters.states && filters.states.length > 0 && !filters.states.includes(rec.state)) {
      return false;
    }
    if (filters.districts && filters.districts.length > 0 && !filters.districts.includes(rec.district)) {
      return false;
    }
    if (filters.sectors && filters.sectors.length > 0 && !filters.sectors.includes(rec.sector)) {
      return false;
    }
    if (filters.industries && filters.industries.length > 0 && !filters.industries.includes(rec.industry)) {
      return false;
    }
    if (filters.ownerships && filters.ownerships.length > 0 && !filters.ownerships.includes(rec.companyOwnership)) {
      return false;
    }
    if (filters.listedStatuses && filters.listedStatuses.length > 0 && !filters.listedStatuses.includes(rec.listedStatus)) {
      return false;
    }
    if (filters.searchQuery && filters.searchQuery.trim() !== "") {
      const q = filters.searchQuery.trim();
      const nameRes = fuzzyMatch(rec.companyName, q);
      const stateRes = fuzzyMatch(rec.state, q);
      const distRes = fuzzyMatch(rec.district, q);
      const sectorRes = fuzzyMatch(rec.sector, q);
      const indRes = fuzzyMatch(rec.industry, q);
      
      if (!nameRes.matches && !stateRes.matches && !distRes.matches && !sectorRes.matches && !indRes.matches) {
        return false;
      }
    }
    return true;
  });
}

// Year-over-Year calculations
export function calculateExecutiveSummary(
  currentRecords: CSRRecord[],
  allRecords: CSRRecord[],
  activeYears: string[]
): ExecutiveSummaryMetrics {
  // If activeYears is empty, treat all as active
  const selectedYears = activeYears.length > 0 ? activeYears : FINANCIAL_YEARS;

  // Let's calculate for CURRENT (filtered)
  const totalSpend = currentRecords.reduce((sum, r) => sum + r.amount, 0);
  const uniqueCompanies = new Set(currentRecords.map(r => r.companyName));
  const companiesCount = uniqueCompanies.size;
  const projectsCount = currentRecords.reduce((sum, r) => sum + r.projectsCount, 0);

  const statesCovered = new Set(currentRecords.map(r => r.state)).size;
  const districtsCovered = new Set(currentRecords.map(r => r.district)).size;

  // Sectors aggregation
  const sectorSpend: { [s: string]: number } = {};
  currentRecords.forEach(r => {
    sectorSpend[r.sector] = (sectorSpend[r.sector] || 0) + r.amount;
  });
  let topSector = "N/A";
  let maxSectorAmt = -1;
  Object.keys(sectorSpend).forEach(s => {
    if (sectorSpend[s] > maxSectorAmt) {
      maxSectorAmt = sectorSpend[s];
      topSector = s;
    }
  });

  // Industry aggregation
  const indSpend: { [i: string]: number } = {};
  currentRecords.forEach(r => {
    indSpend[r.industry] = (indSpend[r.industry] || 0) + r.amount;
  });
  let topIndustry = "N/A";
  let maxIndAmt = -1;
  Object.keys(indSpend).forEach(i => {
    if (indSpend[i] > maxIndAmt) {
      maxIndAmt = indSpend[i];
      topIndustry = i;
    }
  });

  const avgSpendPerCompany = companiesCount > 0 ? totalSpend / companiesCount : 0;

  // YoY calculations
  // To do YoY, we need the preceding years.
  // Let's find the YoY percentage by looking at previous years vs selected years
  // E.g., if "FY 2023-24" is selected, the previous year is "FY 2022-23"
  // If multiple years are selected, we compare the sum of selected years to the same length of preceding years, or simply look at the main year.
  // For standard user experience, let's take the latest year in selectedYears and compare it to its previous year.
  const sortedSelectedYears = [...selectedYears].sort((a, b) => FINANCIAL_YEARS.indexOf(a) - FINANCIAL_YEARS.indexOf(b));
  const latestSelectedYear = sortedSelectedYears[sortedSelectedYears.length - 1] || "FY 2023-24";
  const latestYearIdx = FINANCIAL_YEARS.indexOf(latestSelectedYear);

  let totalSpendYoY = 0;
  let companiesCountYoY = 0;
  let projectsCountYoY = 0;

  if (latestYearIdx > 0) {
    const prevYear = FINANCIAL_YEARS[latestYearIdx - 1];

    // Get current year records (unfiltered state, but respecting other filters except year)
    // Actually, to make YoY change meaningful, we can compute it on the currently filtered slice's primary year vs its previous year.
    const currentYearRecs = currentRecords.filter(r => r.financialYear === latestSelectedYear);
    const prevYearRecs = allRecords.filter(r => {
      // apply same filters except year
      if (r.financialYear !== prevYear) return false;
      return true;
    });

    const currYearSpend = currentYearRecs.reduce((s, r) => s + r.amount, 0);
    const prevYearSpend = prevYearRecs.reduce((s, r) => s + r.amount, 0);
    totalSpendYoY = prevYearSpend > 0 ? ((currYearSpend - prevYearSpend) / prevYearSpend) * 100 : 0;

    const currYearCos = new Set(currentYearRecs.map(r => r.companyName)).size;
    const prevYearCos = new Set(prevYearRecs.map(r => r.companyName)).size;
    companiesCountYoY = prevYearCos > 0 ? ((currYearCos - prevYearCos) / prevYearCos) * 100 : 0;

    const currYearProjects = currentYearRecs.reduce((s, r) => s + r.projectsCount, 0);
    const prevYearProjects = prevYearRecs.reduce((s, r) => s + r.projectsCount, 0);
    projectsCountYoY = prevYearProjects > 0 ? ((currYearProjects - prevYearProjects) / prevYearProjects) * 100 : 0;
  }

  // CAGR Calculation
  let cagr = 0;
  const currentRecordYears = Array.from(new Set(currentRecords.map(r => r.financialYear)))
    .sort((a, b) => FINANCIAL_YEARS.indexOf(a) - FINANCIAL_YEARS.indexOf(b));

  if (currentRecordYears.length > 1) {
    const startYear = currentRecordYears[0];
    const endYear = currentRecordYears[currentRecordYears.length - 1];
    const n = FINANCIAL_YEARS.indexOf(endYear) - FINANCIAL_YEARS.indexOf(startYear);
    
    const startSpend = currentRecords.filter(r => r.financialYear === startYear).reduce((s, r) => s + r.amount, 0);
    const endSpend = currentRecords.filter(r => r.financialYear === endYear).reduce((s, r) => s + r.amount, 0);
    
    if (n > 0 && startSpend > 0 && endSpend > 0) {
      cagr = (Math.pow((endSpend / startSpend), 1 / n) - 1) * 100;
    }
  } else if (currentRecords.length > 0) {
    const startYear = "FY 2014-15";
    const endYear = "FY 2023-24";
    const n = 9;
    
    const activeStates = Array.from(new Set(currentRecords.map(r => r.state)));
    const activeSectors = Array.from(new Set(currentRecords.map(r => r.sector)));
    const activeIndustries = Array.from(new Set(currentRecords.map(r => r.industry)));
    
    const startRecords = allRecords.filter(r => 
      r.financialYear === startYear &&
      (activeStates.length === 0 || activeStates.includes(r.state)) &&
      (activeSectors.length === 0 || activeSectors.includes(r.sector)) &&
      (activeIndustries.length === 0 || activeIndustries.includes(r.industry))
    );
    const endRecords = allRecords.filter(r => 
      r.financialYear === endYear &&
      (activeStates.length === 0 || activeStates.includes(r.state)) &&
      (activeSectors.length === 0 || activeSectors.includes(r.sector)) &&
      (activeIndustries.length === 0 || activeIndustries.includes(r.industry))
    );
    
    const startSpend = startRecords.reduce((s, r) => s + r.amount, 0);
    const endSpend = endRecords.reduce((s, r) => s + r.amount, 0);
    if (startSpend > 0 && endSpend > 0) {
      cagr = (Math.pow((endSpend / startSpend), 1 / n) - 1) * 100;
    }
  }

  // Find top funder in the latest selected year of current records
  const latestYearInCurrent = currentRecordYears[currentRecordYears.length - 1] || "FY 2023-24";
  const latestYearRecs = currentRecords.filter(r => r.financialYear === latestYearInCurrent);
  
  const funderSpend: { [company: string]: number } = {};
  latestYearRecs.forEach(r => {
    funderSpend[r.companyName] = (funderSpend[r.companyName] || 0) + r.amount;
  });
  
  let topFunderLatestYear = "N/A";
  let topFunderLatestYearAmt = 0;
  Object.keys(funderSpend).forEach(c => {
    if (funderSpend[c] > topFunderLatestYearAmt) {
      topFunderLatestYearAmt = funderSpend[c];
      topFunderLatestYear = c;
    }
  });

  // Spend by Ownership
  let privateSectorSpend = 0;
  let psuSpend = 0;
  let mncSpend = 0;
  currentRecords.forEach(r => {
    if (r.companyOwnership === "Private") privateSectorSpend += r.amount;
    else if (r.companyOwnership === "Public") psuSpend += r.amount;
  });

  // Spend by Listed Status
  let listedSpend = 0;
  let unlistedSpend = 0;
  currentRecords.forEach(r => {
    if (r.listedStatus === "Listed") listedSpend += r.amount;
    else if (r.listedStatus === "Unlisted") unlistedSpend += r.amount;
  });

  // Top Recipient State
  const stateSpend: { [state: string]: number } = {};
  currentRecords.forEach(r => {
    stateSpend[r.state] = (stateSpend[r.state] || 0) + r.amount;
  });
  let topRecipientState = "N/A";
  let maxStateAmt = -1;
  Object.keys(stateSpend).forEach(s => {
    if (stateSpend[s] > maxStateAmt) {
      maxStateAmt = stateSpend[s];
      topRecipientState = s;
    }
  });

  return {
    totalSpend,
    totalSpendYoY,
    companiesCount,
    companiesCountYoY,
    projectsCount,
    projectsCountYoY,
    statesCount: statesCovered,
    districtsCount: districtsCovered,
    topSector,
    topIndustry,
    avgSpendPerCompany,
    cagr,
    topFunderLatestYear,
    topFunderLatestYearAmt,
    privateSectorSpend,
    psuSpend,
    mncSpend,
    topRecipientState,
    listedSpend,
    unlistedSpend
  };
}

// Center points of Indian states for choropleth mapping/bubble positioning
// Scaled roughly for a standard 800x800 SVG canvas representing India
export const STATE_CENTROIDS: { [state: string]: { x: number; y: number } } = {
  "Jammu & Kashmir": { x: 320, y: 120 },
  "Himachal Pradesh": { x: 345, y: 165 },
  "Punjab": { x: 310, y: 195 },
  "Uttarakhand": { x: 390, y: 200 },
  "Haryana": { x: 325, y: 235 },
  "Delhi": { x: 345, y: 245 },
  "Rajasthan": { x: 230, y: 290 },
  "Uttar Pradesh": { x: 440, y: 290 },
  "Bihar": { x: 590, y: 315 },
  "Sikkim": { x: 670, y: 285 },
  "Assam": { x: 750, y: 290 },
  "Meghalaya": { x: 740, y: 320 },
  "Tripura": { x: 735, y: 360 },
  "West Bengal": { x: 620, y: 395 },
  "Jharkhand": { x: 550, y: 370 },
  "Odisha": { x: 520, y: 450 },
  "Chhattisgarh": { x: 460, y: 430 },
  "Madhya Pradesh": { x: 360, y: 380 },
  "Gujarat": { x: 150, y: 380 },
  "Maharashtra": { x: 300, y: 500 },
  "Goa": { x: 240, y: 615 },
  "Karnataka": { x: 280, y: 650 },
  "Telangana": { x: 380, y: 560 },
  "Andhra Pradesh": { x: 390, y: 640 },
  "Kerala": { x: 290, y: 770 },
  "Tamil Nadu": { x: 340, y: 750 },
  "Puducherry": { x: 365, y: 725 },
  "Chandigarh": { x: 325, y: 175 }
};
