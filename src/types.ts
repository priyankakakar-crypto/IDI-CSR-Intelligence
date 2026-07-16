/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CSRRecord {
  id: string;
  financialYear: string; // e.g., "FY 2023-24"
  state: string;
  district: string;
  sector: string;
  industry: string;
  companyName: string;
  companyOwnership: "Private" | "Public";
  listedStatus: "Listed" | "Unlisted";
  amount: number; // in Crores INR (1 Crore = 10 million rupees)
  projectsCount: number;
}

export interface DashboardFilters {
  financialYears: string[];
  states: string[];
  districts: string[];
  sectors: string[];
  industries: string[];
  ownerships: string[];
  listedStatuses: string[];
  searchQuery: string;
}

export interface ExecutiveSummaryMetrics {
  totalSpend: number; // Crores
  totalSpendYoY: number; // percentage
  companiesCount: number;
  companiesCountYoY: number;
  projectsCount: number;
  projectsCountYoY: number;
  statesCount: number;
  districtsCount: number;
  topSector: string;
  topIndustry: string;
  avgSpendPerCompany: number; // Crores
  cagr: number; // percentage
  topFunderLatestYear: string;
  topFunderLatestYearAmt: number;
  privateSectorSpend: number;
  psuSpend: number;
  mncSpend: number;
  topRecipientState: string;
  listedSpend: number;
  unlistedSpend: number;
}

export interface MapHoverInfo {
  state: string;
  spend: number;
  companies: number;
  projects: number;
  x: number;
  y: number;
}

export type ActiveTab = "overview" | "geographic" | "sector" | "industry" | "category" | "contributors" | "crossDimensional" | "rawTable";
