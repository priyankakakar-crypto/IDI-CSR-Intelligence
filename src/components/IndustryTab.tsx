/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Landmark, Search, Layers, MapPin, X, Info, Sparkles, Target } from "lucide-react";
import { CSRRecord } from "../types";
import { INDUSTRIES, FINANCIAL_YEARS } from "../data";

interface IndustryTabProps {
  filteredData: CSRRecord[];
  selectedIndustries: string[];
  onSelectIndustry: (industry: string) => void;
  onClearIndustry: () => void;
}

export default function IndustryTab({
  filteredData,
  selectedIndustries,
  onSelectIndustry,
  onClearIndustry
}: IndustryTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const activeIndustry = selectedIndustries[0] || null;

  // Aggregate metrics for all industries
  const industryStandings = useMemo(() => {
    const stats: { [ind: string]: { spend: number; companies: Set<string>; projects: number } } = {};
    
    // Seed all with 0
    INDUSTRIES.forEach(i => {
      stats[i] = { spend: 0, companies: new Set(), projects: 0 };
    });

    filteredData.forEach(r => {
      if (stats[r.industry]) {
        stats[r.industry].spend += r.amount;
        stats[r.industry].companies.add(r.companyName);
        stats[r.industry].projects += r.projectsCount;
      }
    });

    const totalSpend = Object.values(stats).reduce((sum, s) => sum + s.spend, 0);

    return Object.keys(stats)
      .map(industry => ({
        industry,
        spend: Number(stats[industry].spend.toFixed(1)),
        companiesCount: stats[industry].companies.size,
        projectsCount: stats[industry].projects,
        share: totalSpend > 0 ? (stats[industry].spend / totalSpend) * 100 : 0
      }))
      .filter(i => i.industry.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => b.spend - a.spend);
  }, [filteredData, searchQuery]);

  // Aggregate deep dive stats for the selected active industry (or top one)
  const focalIndustry = activeIndustry || (industryStandings[0]?.spend > 0 ? industryStandings[0].industry : INDUSTRIES[0]);

  const industryFocusStats = useMemo(() => {
    const yearsStats: { [yr: string]: number } = {};
    const sectorsStats: { [sec: string]: number } = {};
    const statesStats: { [st: string]: number } = {};

    FINANCIAL_YEARS.forEach(y => { yearsStats[y] = 0; });

    filteredData.forEach(r => {
      if (r.industry === focalIndustry) {
        yearsStats[r.financialYear] = (yearsStats[r.financialYear] || 0) + r.amount;
        sectorsStats[r.sector] = (sectorsStats[r.sector] || 0) + r.amount;
        statesStats[r.state] = (statesStats[r.state] || 0) + r.amount;
      }
    });

    const topSectors = Object.keys(sectorsStats)
      .map(sector => ({ sector, spend: Number(sectorsStats[sector].toFixed(1)) }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    const topStates = Object.keys(statesStats)
      .map(state => ({ state, spend: Number(statesStats[state].toFixed(1)) }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    const trends = FINANCIAL_YEARS.map(year => ({
      year,
      spend: Number(yearsStats[year].toFixed(1))
    }));

    return {
      trends,
      topSectors,
      topStates
    };
  }, [filteredData, focalIndustry]);

  const formatCr = (val: number) => `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-6 md:px-12 py-6 font-roboto" id="industries-tab-container">
      {/* Left panel: Industry Rankings */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[610px] shadow-sm">
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5 leading-none">
              <Landmark className="w-4 h-4 text-brand-green-primary" />
              All industries
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              Compare different Industry contributions. Click to focus.
            </p>
          </div>
          {activeIndustry && (
            <button
              onClick={onClearIndustry}
              className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 text-brand-green-primary hover:bg-brand-green-primary/5 bg-white border border-brand-green-primary rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-xs"
            >
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {/* Industry Search */}
        <div className="relative mb-3.5">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search industries..."
            className="w-full pl-8.5 pr-3 py-2 text-[10px] font-bold uppercase tracking-wider border border-slate-200 bg-white rounded-lg outline-none focus:border-brand-green-primary transition-all text-slate-700"
          />
        </div>

        {/* Industry Rows scrollable */}
        <div className="flex-grow overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-slate-200 font-roboto">
          {industryStandings.length === 0 ? (
            <div className="text-center py-10 text-[10px] font-bold uppercase tracking-wider text-slate-400">No matching industries</div>
          ) : (
            industryStandings.map((ind, idx) => {
              const isSelected = activeIndustry === ind.industry;
              return (
                <div
                  key={ind.industry}
                  onClick={() => onSelectIndustry(ind.industry)}
                  className={`p-3.5 rounded-lg border text-xs cursor-pointer transition-all flex flex-col gap-2 ${
                    isSelected
                      ? "border-brand-green-primary bg-brand-green-primary/5 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="font-bold text-slate-800 leading-tight">
                      {idx + 1}. {ind.industry}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold text-brand-text-primary">{formatCr(ind.spend)}</div>
                      <div className="text-[9px] font-bold uppercase tracking-wider text-brand-text-secondary">{ind.share.toFixed(1)}% share</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex-grow h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="bg-brand-green-primary h-full rounded-full transition-all duration-300"
                        style={{ width: `${ind.share}%` }}
                      ></div>
                    </div>
                    <div className="text-[9px] text-brand-text-secondary font-mono font-bold uppercase tracking-wider shrink-0">
                      {ind.companiesCount} Cos &bull; {ind.projectsCount} Projs
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right panel: Deep Dive */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[610px] shadow-sm justify-between">
        <div>
          <div className="border-b border-slate-200 pb-3 mb-4">
            <span className="text-[9px] font-bold text-brand-green-primary bg-brand-green-primary/10 border border-brand-green-primary/25 px-2.5 py-1 rounded uppercase tracking-wider">
              {activeIndustry ? "Industry filter active" : "Focal deep dive"}
            </span>
            <h3 className="text-base font-bold text-brand-text-primary mt-2 leading-tight font-tahoma">
              {focalIndustry}
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              Analyze yearly trend compliance, target geographic nodes, and priority sectors.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Top Sectors Funded */}
            <div className="border border-slate-200 bg-white rounded-xl p-4 shadow-2xs">
              <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Target className="w-3.5 h-3.5 text-brand-green-primary" />
                Favored CSR sectors
              </h4>
              <div className="space-y-2.5">
                {industryFocusStats.topSectors.length === 0 ? (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 py-4 text-center">No data matches</div>
                ) : (
                  industryFocusStats.topSectors.map((sec, i) => (
                    <div key={sec.sector} className="text-xs">
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span className="truncate pr-1.5">{sec.sector}</span>
                        <span className="font-mono text-slate-900 font-bold">{formatCr(sec.spend)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-green-supporting h-full rounded-full" 
                          style={{ width: `${(sec.spend / industryFocusStats.topSectors[0].spend) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Top Geographic Targets */}
            <div className="border border-slate-200 bg-white rounded-xl p-4 shadow-2xs">
              <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <MapPin className="w-3.5 h-3.5 text-brand-green-dark" />
                Primary state recipient
              </h4>
              <div className="space-y-2.5">
                {industryFocusStats.topStates.length === 0 ? (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 py-4 text-center">No data matches</div>
                ) : (
                  industryFocusStats.topStates.map((st, i) => (
                    <div key={st.state} className="text-xs">
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>{st.state}</span>
                        <span className="font-mono text-slate-900 font-bold">{formatCr(st.spend)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-green-light h-full rounded-full" 
                          style={{ width: `${(st.spend / industryFocusStats.topStates[0].spend) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Industry trend line/bar visualizer */}
          <div className="border border-slate-200 rounded-xl p-4 mt-4 bg-white shadow-2xs font-roboto">
            <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Layers className="w-3.5 h-3.5 text-brand-green-primary" />
              Allocation curve over time
            </h4>
            <div className="flex items-end justify-between gap-1.5 h-28 pt-4">
              {industryFocusStats.trends.map((t, idx) => {
                const maxTrendVal = Math.max(...industryFocusStats.trends.map(x => x.spend)) || 1;
                const pct = (t.spend / maxTrendVal) * 100;
                return (
                  <div key={t.year} className="flex-grow flex flex-col items-center group relative cursor-help">
                    <div className="w-full bg-brand-green-primary/5 hover:bg-brand-green-primary/15 h-16 rounded-sm relative transition-all duration-200">
                      <div 
                        className="bg-brand-green-primary w-full absolute bottom-0 rounded-sm hover:opacity-85" 
                        style={{ height: `${pct}%` }}
                      ></div>
                    </div>
                    <span className="text-[8px] font-mono font-bold text-slate-400 mt-1.5 rotate-45 origin-left truncate shrink-0 uppercase">
                      {t.year.replace("FY ", "")}
                    </span>

                    {/* Tooltip */}
                    <div className="absolute opacity-0 group-hover:opacity-100 bg-slate-900 text-white rounded px-1.5 py-1 text-[9px] -top-10 transition-opacity z-50 pointer-events-none whitespace-nowrap shadow-md font-roboto">
                      {t.year}: <strong className="text-brand-green-light">{formatCr(t.spend)}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-medium text-brand-text-secondary bg-slate-50 p-2.5 rounded-lg mt-4 border border-slate-200 leading-relaxed font-roboto">
          <Info className="w-3.5 h-3.5 text-brand-green-primary shrink-0" />
          <span>Interactive update: Slicing by Industry propagates dynamically across the map, KPI counts, and detailed corporate worksheets.</span>
        </div>
      </div>
    </div>
  );
}
