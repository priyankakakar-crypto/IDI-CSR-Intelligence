/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Layers, Landmark, BarChart3, Target, MapPin, DollarSign, Building, Sparkles, Coins } from "lucide-react";
import { CSRRecord } from "../types";

interface CategoryTabProps {
  filteredData: CSRRecord[];
}

export default function CategoryTab({ filteredData }: CategoryTabProps) {
  // We can toggle which category we want to inspect for detailed Sector & State distribution
  const [activeSegment, setActiveSegment] = useState<"Private" | "Public">("Private");
  const [selectedSpendCatId, setSelectedSpendCatId] = useState<string | null>(null);

  // 1. Ownership breakdown
  const ownershipBreakdown = useMemo(() => {
    const stats: { [own: string]: { spend: number; companies: Set<string>; projects: number } } = {
      "Private": { spend: 0, companies: new Set(), projects: 0 },
      "Public": { spend: 0, companies: new Set(), projects: 0 }
    };

    filteredData.forEach(r => {
      if (stats[r.companyOwnership]) {
        stats[r.companyOwnership].spend += r.amount;
        stats[r.companyOwnership].companies.add(r.companyName);
        stats[r.companyOwnership].projects += r.projectsCount;
      }
    });

    const totalSpend = Object.values(stats).reduce((sum, s) => sum + s.spend, 0);

    return Object.keys(stats).map(ownership => {
      const s = stats[ownership];
      const cosCount = s.companies.size;
      return {
        ownership,
        spend: Number(s.spend.toFixed(1)),
        companiesCount: cosCount,
        projectsCount: s.projects,
        avgSpend: cosCount > 0 ? Number((s.spend / cosCount).toFixed(2)) : 0,
        share: totalSpend > 0 ? (s.spend / totalSpend) * 100 : 0
      };
    });
  }, [filteredData]);

  // 2. Listed vs Unlisted breakdown
  const listingBreakdown = useMemo(() => {
    const stats: { [status: string]: { spend: number; companies: Set<string>; projects: number } } = {
      "Listed": { spend: 0, companies: new Set(), projects: 0 },
      "Unlisted": { spend: 0, companies: new Set(), projects: 0 }
    };

    filteredData.forEach(r => {
      if (stats[r.listedStatus]) {
        stats[r.listedStatus].spend += r.amount;
        stats[r.listedStatus].companies.add(r.companyName);
        stats[r.listedStatus].projects += r.projectsCount;
      }
    });

    const totalSpend = Object.values(stats).reduce((sum, s) => sum + s.spend, 0);

    return Object.keys(stats).map(status => {
      const s = stats[status];
      const cosCount = s.companies.size;
      return {
        status,
        spend: Number(s.spend.toFixed(1)),
        companiesCount: cosCount,
        projectsCount: s.projects,
        avgSpend: cosCount > 0 ? Number((s.spend / cosCount).toFixed(2)) : 0,
        share: totalSpend > 0 ? (s.spend / totalSpend) * 100 : 0
      };
    });
  }, [filteredData]);

  // 3. Number of companies by Average Spend Category
  const spendCategoryStats = useMemo(() => {
    // Group spends by company name
    const companySpends: { [name: string]: { total: number; years: Set<string> } } = {};
    filteredData.forEach(r => {
      if (!companySpends[r.companyName]) {
        companySpends[r.companyName] = { total: 0, years: new Set() };
      }
      companySpends[r.companyName].total += r.amount;
      companySpends[r.companyName].years.add(r.financialYear);
    });

    const categories = [
      { id: "under1", label: "< 1 Crore", min: 0, max: 1, count: 0, companies: [] as string[] },
      { id: "1to10", label: "1 - 10 Crores", min: 1, max: 10, count: 0, companies: [] as string[] },
      { id: "10to25", label: "10 - 25 Crores", min: 10, max: 25, count: 0, companies: [] as string[] },
      { id: "25to50", label: "25 - 50 Crores", min: 25, max: 50, count: 0, companies: [] as string[] },
      { id: "50to100", label: "50 - 100 Crores", min: 50, max: 100, count: 0, companies: [] as string[] },
      { id: "100to500", label: "100 - 500 Crores", min: 100, max: 500, count: 0, companies: [] as string[] },
      { id: "over500", label: "> 500 Crores", min: 500, max: Infinity, count: 0, companies: [] as string[] }
    ];

    Object.entries(companySpends).forEach(([name, data]) => {
      const avg = data.total / Math.max(1, data.years.size);
      const cat = categories.find(c => avg >= c.min && avg < c.max);
      if (cat) {
        cat.count++;
        cat.companies.push(name);
      }
    });

    return categories;
  }, [filteredData]);

  const selectedCategoryData = useMemo(() => {
    if (!selectedSpendCatId) return null;
    return spendCategoryStats.find(c => c.id === selectedSpendCatId) || null;
  }, [spendCategoryStats, selectedSpendCatId]);

  // 4. Dynamic Sector & Geographic (State) distributions for the active segment
  const segmentDistributions = useMemo(() => {
    const sectorStats: { [sec: string]: number } = {};
    const stateStats: { [st: string]: number } = {};

    const segmentRecs = filteredData.filter(r => r.companyOwnership === activeSegment);

    segmentRecs.forEach(r => {
      sectorStats[r.sector] = (sectorStats[r.sector] || 0) + r.amount;
      stateStats[r.state] = (stateStats[r.state] || 0) + r.amount;
    });

    const sectorList = Object.keys(sectorStats)
      .map(sector => ({ sector, spend: Number(sectorStats[sector].toFixed(1)) }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    const stateList = Object.keys(stateStats)
      .map(state => ({ state, spend: Number(stateStats[state].toFixed(1)) }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    return {
      sectors: sectorList,
      states: stateList,
      count: segmentRecs.length
    };
  }, [filteredData, activeSegment]);

  const formatCr = (val: number) => `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-6 md:px-12 py-6 font-roboto" id="company-category-tab">
      {/* Left panel: Category Metrics */}
      <div className="lg:col-span-4 flex flex-col gap-6 h-[610px]">
        {/* Ownership cards */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex-grow flex flex-col">
          <div className="mb-3.5">
            <h3 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5">
              <Building className="w-4 h-4 text-brand-green-primary" />
              Ownership category
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1">
              Select type to view sector & state distribution in the right column.
            </p>
          </div>

          <div className="flex-grow grid grid-cols-1 gap-2.5 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200">
            {ownershipBreakdown.map((own) => {
              const isSelected = activeSegment === own.ownership;
              return (
                <div
                  key={own.ownership}
                  onClick={() => setActiveSegment(own.ownership as any)}
                  className={`p-3 rounded-lg border text-xs cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? "border-brand-green-primary bg-brand-green-primary/5 shadow-xs"
                      : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-slate-800 leading-tight truncate">{own.ownership}</span>
                    <span className="text-[9px] font-mono font-bold bg-brand-green-primary/10 px-1.5 py-0.5 rounded text-brand-green-primary border border-brand-green-primary/10">
                      {own.share.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-2">
                    <div className="text-xs font-bold text-brand-text-primary font-roboto">{formatCr(own.spend)}</div>
                    <div className="flex justify-between items-center text-[9px] text-brand-text-secondary font-mono font-bold uppercase tracking-wider mt-0.5">
                      <span>{own.companiesCount} Cos</span>
                      <span>Avg: {formatCr(own.avgSpend)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Listed vs Unlisted */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex-grow flex flex-col justify-between max-h-[220px]">
          <div>
            <h3 className="text-xs font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5 mb-1">
              <Layers className="w-4 h-4 text-brand-green-primary" />
              Market listing status
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary">
              Listed vs. unlisted corporate funding ratios.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2.5">
            {listingBreakdown.map((list) => {
              const isListed = list.status === "Listed";
              return (
                <div 
                  key={list.status}
                  className={`p-3 rounded-lg border bg-white border-slate-200 shadow-2xs`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase tracking-wide ${isListed ? "text-brand-green-primary" : "text-brand-green-dark"}`}>
                      {list.status}
                    </span>
                    <span className="text-[9px] font-mono font-bold bg-slate-50 px-1 py-0.5 rounded text-slate-600 border border-slate-100">
                      {list.share.toFixed(0)}%
                    </span>
                  </div>

                  <div className="mt-2">
                    <div className="text-xs font-bold text-brand-text-primary">{formatCr(list.spend)}</div>
                    <div className="text-[9px] text-brand-text-secondary mt-1 flex flex-col gap-0.5 font-mono font-bold uppercase tracking-wider">
                      <div>Companies: <span className="text-slate-700">{list.companiesCount}</span></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Middle panel: Spend Bracket breakdown */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col h-[610px]" id="spend-bracket-panel">
        <div className="mb-3.5">
          <h3 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-brand-accent-gold" />
            Budget segment breakdown
          </h3>
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1">
            Count of corporate sponsors grouped by their average annual budget. Select a bracket to inspect contributor list.
          </p>
        </div>

        <div className="flex-grow flex flex-col gap-3.5 overflow-hidden">
          {/* Categories list */}
          <div className="space-y-1.5 overflow-y-auto pr-1 max-h-[300px] scrollbar-thin scrollbar-thumb-slate-200">
            {spendCategoryStats.map((cat) => {
              const isSelected = selectedSpendCatId === cat.id;
              const maxCount = Math.max(...spendCategoryStats.map(c => c.count), 1);
              const percentWidth = (cat.count / maxCount) * 100;
              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedSpendCatId(selectedSpendCatId === cat.id ? null : cat.id)}
                  className={`p-2 rounded-lg border text-xs cursor-pointer transition-all flex flex-col gap-1 ${
                    isSelected
                      ? "border-brand-accent-gold bg-brand-accent-gold/5 shadow-2xs"
                      : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="flex justify-between items-center font-medium font-roboto">
                    <span className="text-slate-800 text-[11px] font-medium">{cat.label}</span>
                    <span className="text-[9px] font-mono font-bold text-brand-accent-gold bg-brand-accent-gold/10 px-1.5 py-0.5 rounded border border-brand-accent-gold/20">
                      {cat.count} {cat.count === 1 ? "Co" : "Cos"}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="bg-brand-accent-gold h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentWidth}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Member companies roster */}
          <div className="flex-grow border border-slate-200 rounded-xl p-3 bg-slate-50/40 flex flex-col overflow-hidden">
            <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-2 shrink-0">
              <Building className="w-3.5 h-3.5 text-brand-text-secondary" />
              {selectedCategoryData 
                ? `Companies in ${selectedCategoryData.label}`
                : "Roster: Select a bracket above"}
            </h4>

            <div className="flex-grow overflow-y-auto pr-1 space-y-1 scrollbar-thin scrollbar-thumb-slate-200">
              {!selectedCategoryData ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <Sparkles className="w-6 h-6 text-slate-300 mb-1.5 animate-pulse" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Click a funding bracket above to list matching contributors
                  </span>
                </div>
              ) : selectedCategoryData.companies.length === 0 ? (
                <div className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 py-6">
                  No active companies in this bracket
                </div>
              ) : (
                selectedCategoryData.companies.map((co, idx) => (
                  <div
                    key={co}
                    className="p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex justify-between items-center shadow-3xs"
                  >
                    <span className="truncate pr-2 text-slate-800">{idx + 1}. {co}</span>
                    <span className="shrink-0 text-[9px] font-mono text-brand-green-primary font-bold uppercase">
                      Active
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right panel: Segment Focus distributions */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[610px] shadow-sm justify-between">
        <div>
          <div className="border-b border-slate-200 pb-3 mb-4">
            <span className="text-[9px] font-bold text-brand-green-primary bg-brand-green-primary/10 border border-brand-green-primary/25 px-2.5 py-1 rounded uppercase tracking-wider">
              Distribution profiles
            </span>
            <h3 className="text-base font-bold text-brand-text-primary mt-2 font-tahoma leading-none">
              {activeSegment} distribution profile
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              Top causes and geographic destinations funded by this group.
            </p>
          </div>

          <div className="space-y-4">
            {/* Sector Distribution */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs">
              <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Target className="w-3.5 h-3.5 text-brand-green-primary" />
                Target cause sectors
              </h4>
              <div className="space-y-2.5">
                {segmentDistributions.sectors.length === 0 ? (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 py-3 text-center">No data matches filters</div>
                ) : (
                  segmentDistributions.sectors.map((sec) => (
                    <div key={sec.sector} className="text-xs">
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span className="truncate pr-2">{sec.sector}</span>
                        <span className="font-mono text-slate-900 font-bold">{formatCr(sec.spend)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-green-primary h-full rounded-full" 
                          style={{ width: `${(sec.spend / segmentDistributions.sectors[0].spend) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* State Distribution */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs">
              <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <MapPin className="w-3.5 h-3.5 text-brand-green-dark" />
                Beneficiary states
              </h4>
              <div className="space-y-2.5">
                {segmentDistributions.states.length === 0 ? (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 py-3 text-center">No data matches filters</div>
                ) : (
                  segmentDistributions.states.map((st) => (
                    <div key={st.state} className="text-xs">
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>{st.state}</span>
                        <span className="font-mono text-slate-900 font-bold">{formatCr(st.spend)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-green-dark h-full rounded-full" 
                          style={{ width: `${(st.spend / segmentDistributions.states[0].spend) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-1.5 text-[10px] font-medium text-brand-text-secondary bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-4 leading-relaxed font-roboto">
          <Sparkles className="w-3.5 h-3.5 text-brand-accent-gold shrink-0 mt-0.5" />
          <span>Notice regional allocations: Public sector groups emphasize heavy industrial areas while Private groups skew towards service hubs.</span>
        </div>
      </div>
    </div>
  );
}
