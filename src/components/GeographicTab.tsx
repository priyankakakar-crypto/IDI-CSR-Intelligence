/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { Search, MapPin, Building2, Briefcase, ChevronRight, CornerDownRight, X, Sparkles, AlertCircle, Globe } from "lucide-react";
import { CSRRecord } from "../types";
import { STATES } from "../data";

interface GeographicTabProps {
  filteredData: CSRRecord[];
  allRecords: CSRRecord[];
  selectedStates: string[];
  onSelectState: (state: string) => void;
  onClearState: () => void;
}

// 1. Definition of State to Regional Hub classification
const STATE_REGION_MAP: { [state: string]: string } = {
  "Jammu & Kashmir": "North",
  "Himachal Pradesh": "North",
  "Punjab": "North",
  "Uttarakhand": "North",
  "Haryana": "North",
  "Delhi": "North",
  "Chandigarh": "North",
  "Rajasthan": "West",
  "Gujarat": "West",
  "Maharashtra": "West",
  "Goa": "West",
  "Karnataka": "South",
  "Kerala": "South",
  "Tamil Nadu": "South",
  "Andhra Pradesh": "South",
  "Telangana": "South",
  "Puducherry": "South",
  "Bihar": "East",
  "Jharkhand": "East",
  "West Bengal": "East",
  "Odisha": "East",
  "Sikkim": "North East",
  "Assam": "North East",
  "Meghalaya": "North East",
  "Tripura": "North East",
  "Uttar Pradesh": "Central",
  "Madhya Pradesh": "Central",
  "Chhattisgarh": "Central"
};

// Regional Design Themes mapping directly to the Brand Book greens
const REGION_THEMES: { [reg: string]: { border: string; text: string; bg: string; activeBg: string; activeBorder: string; activeText: string } } = {
  "North": { 
    border: "border-t-brand-green-dark", 
    text: "text-brand-green-dark",
    bg: "hover:bg-brand-green-dark/5",
    activeBg: "bg-brand-green-dark/10",
    activeBorder: "border-brand-green-dark",
    activeText: "text-brand-green-dark"
  },
  "South": { 
    border: "border-t-brand-green-primary", 
    text: "text-brand-green-primary",
    bg: "hover:bg-brand-green-primary/5",
    activeBg: "bg-brand-green-primary/10",
    activeBorder: "border-brand-green-primary",
    activeText: "text-brand-green-primary"
  },
  "East": { 
    border: "border-t-brand-green-supporting", 
    text: "text-brand-green-supporting",
    bg: "hover:bg-brand-green-supporting/5",
    activeBg: "bg-brand-green-supporting/10",
    activeBorder: "border-brand-green-supporting",
    activeText: "text-brand-green-supporting"
  },
  "West": { 
    border: "border-t-brand-green-light", 
    text: "text-brand-green-light",
    bg: "hover:bg-brand-green-light/5",
    activeBg: "bg-brand-green-light/10",
    activeBorder: "border-brand-green-light",
    activeText: "text-brand-green-light"
  },
  "Central": { 
    border: "border-t-brand-green-lime", 
    text: "text-brand-green-lime",
    bg: "hover:bg-brand-green-lime/5",
    activeBg: "bg-brand-green-lime/10",
    activeBorder: "border-brand-green-lime",
    activeText: "text-brand-green-lime"
  },
  "North East": { 
    border: "border-t-brand-green-light-lime", 
    text: "text-brand-green-light-lime",
    bg: "hover:bg-brand-green-light-lime/5",
    activeBg: "bg-brand-green-light-lime/10",
    activeBorder: "border-brand-green-light-lime",
    activeText: "text-brand-green-light-lime"
  }
};

export default function GeographicTab({
  filteredData,
  allRecords,
  selectedStates,
  onSelectState,
  onClearState
}: GeographicTabProps) {
  const [stateSearch, setStateSearch] = useState("");
  const [districtSearch, setDistrictSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const activeState = selectedStates[0] || null;

  // Synchronize region selection with state selection
  useEffect(() => {
    if (activeState) {
      const reg = STATE_REGION_MAP[activeState];
      if (reg) {
        setSelectedRegion(reg);
      }
    }
  }, [activeState]);

  // Dynamic regional aggregate stats based on filtered data (updates on sliders/filters)
  const regionsStats = useMemo(() => {
    const regions = ["North", "South", "East", "West", "Central", "North East"];
    const stats: { [r: string]: { spend: number; projects: number; states: Set<string>; companies: Set<string> } } = {};
    
    regions.forEach(r => {
      stats[r] = { spend: 0, projects: 0, states: new Set(), companies: new Set() };
    });

    filteredData.forEach(r => {
      const reg = STATE_REGION_MAP[r.state];
      if (reg && stats[reg]) {
        stats[reg].spend += r.amount;
        stats[reg].projects += r.projectsCount;
        stats[reg].states.add(r.state);
        stats[reg].companies.add(r.companyName);
      }
    });

    const totalSpend = filteredData.reduce((sum, r) => sum + r.amount, 0);

    return regions.map(reg => {
      const s = stats[reg];
      return {
        region: reg,
        spend: s.spend,
        projectsCount: s.projects,
        statesCount: s.states.size,
        companiesCount: s.companies.size,
        percentage: totalSpend > 0 ? (s.spend / totalSpend) * 100 : 0
      };
    });
  }, [filteredData]);

  const allIndiaStats = useMemo(() => {
    const spend = filteredData.reduce((sum, r) => sum + r.amount, 0);
    const projectsCount = filteredData.reduce((sum, r) => sum + r.projectsCount, 0);
    const statesCount = new Set(filteredData.map(r => r.state)).size;
    const companiesCount = new Set(filteredData.map(r => r.companyName)).size;
    return {
      spend,
      projectsCount,
      statesCount,
      companiesCount
    };
  }, [filteredData]);

  // Aggregate metrics for states
  const stateRankings = useMemo(() => {
    const stats: { [state: string]: { spend: number; companies: Set<string>; projects: number } } = {};
    
    // Seed all states with 0
    STATES.forEach(s => {
      stats[s] = { spend: 0, companies: new Set(), projects: 0 };
    });

    filteredData.forEach(r => {
      if (stats[r.state]) {
        stats[r.state].spend += r.amount;
        stats[r.state].companies.add(r.companyName);
        stats[r.state].projects += r.projectsCount;
      }
    });

    return Object.keys(stats)
      .map(state => ({
        state,
        spend: Number(stats[state].spend.toFixed(1)),
        companiesCount: stats[state].companies.size,
        projectsCount: stats[state].projects
      }))
      .sort((a, b) => b.spend - a.spend);
  }, [filteredData]);

  // Filtered states for the sidebar list (takes selected region and text search into account)
  const filteredStatesList = useMemo(() => {
    return stateRankings.filter(s => {
      const matchesSearch = s.state.toLowerCase().includes(stateSearch.toLowerCase());
      if (!selectedRegion) return matchesSearch;
      return matchesSearch && STATE_REGION_MAP[s.state] === selectedRegion;
    });
  }, [stateRankings, stateSearch, selectedRegion]);

  // Aggregate district-level data for the active state (or selected region / nationwide if none)
  const districtRankings = useMemo(() => {
    const stats: { [dist: string]: { spend: number; companies: Set<string>; projects: number; state: string } } = {};

    let sourceData = filteredData;
    if (activeState) {
      sourceData = filteredData.filter(r => r.state === activeState);
    } else if (selectedRegion) {
      sourceData = filteredData.filter(r => STATE_REGION_MAP[r.state] === selectedRegion);
    }

    sourceData.forEach(r => {
      const key = r.district;
      if (!stats[key]) {
        stats[key] = { spend: 0, companies: new Set(), projects: 0, state: r.state };
      }
      stats[key].spend += r.amount;
      stats[key].companies.add(r.companyName);
      stats[key].projects += r.projectsCount;
    });

    return Object.keys(stats)
      .map(district => ({
        district,
        state: stats[district].state,
        spend: Number(stats[district].spend.toFixed(1)),
        companiesCount: stats[district].companies.size,
        projectsCount: stats[district].projects
      }))
      .sort((a, b) => b.spend - a.spend);
  }, [filteredData, activeState, selectedRegion]);

  const filteredDistricts = useMemo(() => {
    return districtRankings.filter(d =>
      d.district.toLowerCase().includes(districtSearch.toLowerCase())
    );
  }, [districtRankings, districtSearch]);

  const totalStateSpend = useMemo(() => {
    if (!activeState && !selectedRegion) return allIndiaStats.spend;
    return districtRankings.reduce((sum, d) => sum + d.spend, 0);
  }, [districtRankings, activeState, selectedRegion, allIndiaStats.spend]);

  // Top and bottom funded districts for the state, region, or country
  const topDistricts = useMemo(() => filteredDistricts.slice(0, 10), [filteredDistricts]);
  const bottomDistricts = useMemo(() => {
    const sortedAsc = [...filteredDistricts].sort((a, b) => a.spend - b.spend);
    return sortedAsc.slice(0, 5);
  }, [filteredDistricts]);

  const formatCr = (val: number) => `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;

  return (
    <div className="flex flex-col gap-6 px-6 md:px-12 py-6 font-roboto" id="geographic-tab-container">
      {/* 2. Horizontal Region Grid Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs" id="regional-breakdown-panel">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5 leading-none">
            <Globe className="w-4 h-4 text-brand-green-primary" />
            Geographic hub: regional allocations & territories
          </h3>
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
            Dynamic distribution breakdown across regional territories of India. Click a card to filter standings list and district analysis.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {/* All India Card */}
          <div
            onClick={() => {
              setSelectedRegion(null);
              onClearState();
            }}
            className={`p-3.5 rounded-lg border-t-4 transition-all cursor-pointer flex flex-col justify-between h-[110px] border ${
              selectedRegion === null
                ? "bg-brand-green-primary/5 border-brand-green-primary border-t-brand-green-primary shadow-xs ring-1 ring-brand-green-primary/10"
                : "border-slate-200 bg-white hover:bg-slate-50 border-t-brand-green-primary"
            }`}
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-text-primary">All India</span>
              <div className="text-base font-bold text-brand-text-primary mt-1">
                {formatCr(allIndiaStats.spend)}
              </div>
            </div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-brand-text-secondary">
              {allIndiaStats.statesCount} States &bull; {allIndiaStats.projectsCount} Projs
            </div>
          </div>

          {/* Region Cards */}
          {regionsStats.map((r) => {
            const isSelected = selectedRegion === r.region;
            const theme = REGION_THEMES[r.region];
            return (
              <div
                key={r.region}
                onClick={() => {
                  setSelectedRegion(r.region);
                  onClearState(); // clear specific state to show region-level lists
                }}
                className={`p-3.5 rounded-lg border-t-4 transition-all cursor-pointer flex flex-col justify-between h-[110px] border ${
                  isSelected
                    ? `${theme.activeBg} ${theme.activeBorder} shadow-xs ring-1 ring-slate-200`
                    : `border-slate-200 bg-white hover:bg-slate-50 border-t-${theme.border.split("-").slice(2).join("-")}`
                }`}
              >
                <div>
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? theme.activeText : theme.text}`}>
                      {r.region}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-50 border border-slate-100 px-1 rounded">
                      {r.percentage.toFixed(0)}%
                    </span>
                  </div>
                  <div className="text-base font-bold text-brand-text-primary mt-1">
                    {formatCr(r.spend)}
                  </div>
                </div>
                <div className="text-[9px] font-bold uppercase tracking-wider text-brand-text-secondary leading-tight">
                  {r.statesCount} States &bull; {r.projectsCount} Projs
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Columns: Standings and Drill Downs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar: State Rankings */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[630px] shadow-sm">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-brand-text-primary font-tahoma leading-none">
              {selectedRegion ? `${selectedRegion} state standings` : "State-level standings"}
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              {selectedRegion 
                ? `Ranked states in ${selectedRegion} territory. Click to drill down.` 
                : "Ranked by overall CSR expenditure. Click a state to drill down."}
            </p>
          </div>

          {/* State Search */}
          <div className="relative mb-3.5">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={stateSearch}
              onChange={(e) => setStateSearch(e.target.value)}
              placeholder="Search states..."
              className="w-full pl-8.5 pr-3 py-2 text-[10px] font-bold uppercase tracking-wider border border-slate-200 bg-white rounded-lg outline-none focus:border-brand-green-primary transition-all text-slate-700"
            />
          </div>

          {/* State List Scroll Container */}
          <div className="flex-grow overflow-y-auto pr-1 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-200">
            {filteredStatesList.length === 0 ? (
              <div className="text-center py-8 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                No states found {selectedRegion ? `in ${selectedRegion}` : ""}
              </div>
            ) : (
              filteredStatesList.map((st, idx) => {
                const isSelected = activeState === st.state;
                return (
                  <div
                    key={st.state}
                    onClick={() => onSelectState(st.state)}
                    className={`p-3 rounded-lg border text-xs cursor-pointer transition-all flex justify-between items-center ${
                      isSelected
                        ? "border-brand-green-primary bg-brand-green-primary/5 shadow-xs"
                        : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-bold ${
                        idx < 3 ? "bg-brand-green-primary text-white" : "bg-slate-100 text-slate-600"
                      }`}>
                        {idx + 1}
                      </span>
                      <span className="font-bold truncate text-slate-800 font-roboto">{st.state}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold text-brand-text-primary">{formatCr(st.spend)}</div>
                      <div className="text-[9px] font-bold uppercase tracking-wider text-brand-text-secondary">
                        {st.companiesCount} Cos &bull; {st.projectsCount} Projs
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Main Panel: District Drill Down */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[630px] shadow-sm">
          {/* Breadcrumb Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 mb-4 font-roboto">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary">
              <span 
                onClick={() => {
                  setSelectedRegion(null);
                  onClearState();
                }}
                className="hover:text-brand-green-primary cursor-pointer transition-colors"
              >
                All India
              </span>
              {selectedRegion && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <span 
                    onClick={() => onClearState()}
                    className={`cursor-pointer hover:text-brand-green-primary ${!activeState ? "text-brand-green-primary" : ""}`}
                  >
                    {selectedRegion} Region
                  </span>
                </>
              )}
              {activeState && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  <span className="text-brand-green-primary">
                    {activeState}
                  </span>
                </>
              )}
            </div>

            {(activeState || selectedRegion) && (
              <button
                onClick={() => {
                  setSelectedRegion(null);
                  onClearState();
                }}
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg text-brand-green-primary hover:bg-brand-green-primary/5 bg-white border border-brand-green-primary transition-colors cursor-pointer shadow-xs"
              >
                <X className="w-3.5 h-3.5" />
                Reset regional focus
              </button>
            )}
          </div>

          {/* State/Region Summary Stats */}
          {activeState ? (
            <div className="grid grid-cols-4 gap-3 bg-brand-green-primary/5 border border-brand-green-primary/10 rounded-xl p-3.5 mb-4">
              <div className="text-center border-r border-slate-200">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">State Total</div>
                <div className="text-sm font-bold text-brand-green-primary mt-0.5">{formatCr(totalStateSpend)}</div>
              </div>
              <div className="text-center border-r border-slate-200">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">Districts</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">
                  {districtRankings.length}
                </div>
              </div>
              <div className="text-center border-r border-slate-200">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">Companies</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">
                  {new Set(filteredData.filter(r => r.state === activeState).map(r => r.companyName)).size}
                </div>
              </div>
              <div className="text-center">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">Projects</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">
                  {filteredData.filter(r => r.state === activeState).reduce((s, r) => s + r.projectsCount, 0)}
                </div>
              </div>
            </div>
          ) : selectedRegion ? (
            <div className="grid grid-cols-4 gap-3 bg-brand-green-supporting/5 border border-brand-green-supporting/10 rounded-xl p-3.5 mb-4">
              <div className="text-center border-r border-slate-200">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">Region Total</div>
                <div className="text-sm font-bold text-brand-green-supporting mt-0.5">{formatCr(totalStateSpend)}</div>
              </div>
              <div className="text-center border-r border-slate-200">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">States Covered</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">
                  {new Set(filteredData.filter(r => STATE_REGION_MAP[r.state] === selectedRegion).map(r => r.state)).size}
                </div>
              </div>
              <div className="text-center border-r border-slate-200">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">Companies</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">
                  {new Set(filteredData.filter(r => STATE_REGION_MAP[r.state] === selectedRegion).map(r => r.companyName)).size}
                </div>
              </div>
              <div className="text-center">
                <div className="text-[9px] font-bold text-brand-text-secondary uppercase tracking-wider">Projects</div>
                <div className="text-sm font-bold text-slate-800 mt-0.5">
                  {filteredData.filter(r => STATE_REGION_MAP[r.state] === selectedRegion).reduce((s, r) => s + r.projectsCount, 0)}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-[10px] font-bold uppercase tracking-wide text-brand-text-secondary bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-4 leading-relaxed">
              <Sparkles className="w-4 h-4 text-brand-green-primary shrink-0 mt-0.5" />
              <span>Select any <strong>Territory Card</strong> or a <strong>State Standing</strong> to trigger context-focused district drills. Currently presenting countrywide statistics.</span>
            </div>
          )}

          {/* District exploration lists */}
          <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-5 overflow-hidden font-roboto">
            {/* Top 10 Districts chart */}
            <div className="border border-slate-200 rounded-xl p-4 flex flex-col h-full bg-white shadow-2xs border-t-4 border-t-brand-green-primary">
              <div className="mb-3.5">
                <h4 className="text-[11px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-green-primary" />
                  {activeState 
                    ? `Top districts in ${activeState}` 
                    : selectedRegion 
                    ? `Top districts in ${selectedRegion} region` 
                    : "Top 10 districts in India"}
                </h4>
              </div>

              <div className="flex-grow overflow-y-auto pr-1 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-200">
                {topDistricts.length === 0 ? (
                  <div className="text-center py-10 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    No records available
                  </div>
                ) : (
                  topDistricts.map((dist, idx) => {
                    const share = totalStateSpend > 0 ? (dist.spend / totalStateSpend) * 100 : 0;
                    return (
                      <div key={dist.district} className="text-xs">
                        <div className="flex justify-between font-medium text-slate-700 mb-1">
                          <span className="truncate pr-2">
                            {idx + 1}. {dist.district} 
                            {!activeState && <span className="text-[9px] text-slate-400 font-bold ml-1">({dist.state})</span>}
                          </span>
                          <span className="font-mono text-slate-900 font-bold">{formatCr(dist.spend)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-grow h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="bg-brand-green-primary h-full rounded-full transition-all duration-500" 
                              style={{ width: `${(activeState || selectedRegion) ? share : (dist.spend / topDistricts[0].spend) * 100}%` }}
                            ></div>
                          </div>
                          {(activeState || selectedRegion) && (
                            <span className="text-[9px] font-mono font-bold text-slate-400 shrink-0 min-w-[30px] text-right">
                              {share.toFixed(1)}%
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Underserved / Less funded Districts */}
            <div className="flex flex-col gap-4 h-full overflow-hidden">
              {/* Search inside Districts */}
              <div className="relative shrink-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={districtSearch}
                  onChange={(e) => setDistrictSearch(e.target.value)}
                  placeholder="Search districts..."
                  className="w-full pl-8.5 pr-3 py-2 text-[10px] font-bold uppercase tracking-wider border border-slate-200 bg-white rounded-lg outline-none focus:border-brand-green-primary transition-all text-slate-700"
                />
              </div>

              {/* Bottom Districts (or search result) */}
              <div className="flex-grow border border-slate-200 rounded-xl p-4 flex flex-col overflow-hidden bg-white shadow-2xs border-t-4 border-t-brand-green-lime">
                <div className="mb-2.5">
                  <h4 className="text-[11px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-brand-green-lime" />
                    {districtSearch ? "Search results" : activeState ? "Comparatively underserved districts" : selectedRegion ? `Lowest funded in ${selectedRegion}` : "Lowest funded districts"}
                  </h4>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1">
                    {districtSearch ? "Filtered results matches" : "Districts receiving low relative allocations."}
                  </p>
                </div>

                <div className="flex-grow overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-slate-200">
                  {(districtSearch ? filteredDistricts : bottomDistricts).length === 0 ? (
                    <div className="text-center py-12 text-[10px] font-bold uppercase tracking-wider text-slate-400">No matching records</div>
                  ) : (
                    (districtSearch ? filteredDistricts : bottomDistricts).map((dist) => (
                      <div 
                        key={dist.district}
                        className="p-2.5 bg-white border border-slate-200 rounded-lg flex justify-between items-center text-xs shadow-2xs"
                      >
                        <div className="truncate pr-2">
                          <div className="font-bold text-slate-800 truncate">{dist.district}</div>
                          <div className="text-[9px] text-brand-text-secondary font-mono font-bold uppercase tracking-wider">
                            {dist.companiesCount} companies &bull; {dist.projectsCount} projects
                          </div>
                        </div>
                        <div className="text-right shrink-0 font-bold text-[10px] uppercase tracking-wider text-brand-green-lime bg-brand-green-lime/10 px-2.5 py-1 rounded border border-brand-green-lime/20 font-roboto">
                          {formatCr(dist.spend)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
