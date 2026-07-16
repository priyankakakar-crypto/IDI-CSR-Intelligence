/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { Target, Info, ChevronRight, Landmark, Layers, MapPin, X } from "lucide-react";
import { CSRRecord } from "../types";
import { SECTORS, FINANCIAL_YEARS } from "../data";

interface SectorTabProps {
  filteredData: CSRRecord[];
  selectedSectors: string[];
  onSelectSector: (sector: string) => void;
  onClearSector: () => void;
}

export default function SectorTab({
  filteredData,
  selectedSectors,
  onSelectSector,
  onClearSector
}: SectorTabProps) {
  const activeSector = selectedSectors[0] || null;

  // Aggregate metrics for all sectors
  const sectorStandings = useMemo(() => {
    const stats: { [sec: string]: { spend: number; projects: number; companies: Set<string> } } = {};
    
    // Seed all sectors with 0
    SECTORS.forEach(s => {
      stats[s] = { spend: 0, projects: 0, companies: new Set() };
    });

    filteredData.forEach(r => {
      if (stats[r.sector]) {
        stats[r.sector].spend += r.amount;
        stats[r.sector].projects += r.projectsCount;
        stats[r.sector].companies.add(r.companyName);
      }
    });

    const totalSpend = Object.values(stats).reduce((sum, s) => sum + s.spend, 0);

    return Object.keys(stats)
      .map(sector => ({
        sector,
        spend: Number(stats[sector].spend.toFixed(1)),
        projectsCount: stats[sector].projects,
        companiesCount: stats[sector].companies.size,
        share: totalSpend > 0 ? (stats[sector].spend / totalSpend) * 100 : 0
      }))
      .sort((a, b) => b.spend - a.spend);
  }, [filteredData]);

  // Aggregate trends and geo for the selected active sector (or first/top sector if none)
  const focalSector = activeSector || (sectorStandings[0]?.spend > 0 ? sectorStandings[0].sector : SECTORS[0]);

  const sectorFocusStats = useMemo(() => {
    const yearsStats: { [yr: string]: number } = {};
    const statesStats: { [st: string]: number } = {};
    const indStats: { [ind: string]: number } = {};

    FINANCIAL_YEARS.forEach(y => { yearsStats[y] = 0; });

    filteredData.forEach(r => {
      if (r.sector === focalSector) {
        yearsStats[r.financialYear] = (yearsStats[r.financialYear] || 0) + r.amount;
        statesStats[r.state] = (statesStats[r.state] || 0) + r.amount;
        indStats[r.industry] = (indStats[r.industry] || 0) + r.amount;
      }
    });

    const topStates = Object.keys(statesStats)
      .map(state => ({ state, spend: Number(statesStats[state].toFixed(1)) }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    const topIndustries = Object.keys(indStats)
      .map(industry => ({ industry, spend: Number(indStats[industry].toFixed(1)) }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    const trends = FINANCIAL_YEARS.map(year => ({
      year,
      spend: Number(yearsStats[year].toFixed(1))
    }));

    return {
      trends,
      topStates,
      topIndustries
    };
  }, [filteredData, focalSector]);

  const formatCr = (val: number) => `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-6 md:px-12 py-6 font-roboto" id="sectors-tab-container">
      {/* Left panel: Sector Standings and Shares */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[610px] shadow-sm">
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5 leading-none">
              <Target className="w-4 h-4 text-brand-green-primary" />
              Development sectors standings & share
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              Click on a development sector below to filter the entire dashboard.
            </p>
          </div>
          {activeSector && (
            <button
              onClick={onClearSector}
              className="text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 text-brand-green-primary hover:bg-brand-green-primary/5 bg-white border border-brand-green-primary rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-xs"
            >
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {/* Sector Rows */}
        <div className="flex-grow overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-slate-200">
          {sectorStandings.map((sec, idx) => {
            const isSelected = activeSector === sec.sector;
            return (
              <div
                key={sec.sector}
                onClick={() => onSelectSector(sec.sector)}
                className={`p-3.5 rounded-lg border text-xs cursor-pointer transition-all flex flex-col gap-2 ${
                  isSelected
                    ? "border-brand-green-primary bg-brand-green-primary/5 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="font-bold text-slate-800 leading-tight flex-grow">
                    {idx + 1}. {sec.sector}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-brand-text-primary">{formatCr(sec.spend)}</div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-brand-text-secondary">{sec.share.toFixed(1)}% Share</div>
                  </div>
                </div>

                {/* Loading indicator bar */}
                <div className="flex items-center gap-2.5">
                  <div className="flex-grow h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="bg-brand-green-primary h-full rounded-full transition-all duration-300"
                      style={{ width: `${sec.share}%` }}
                    ></div>
                  </div>
                  <div className="text-[9px] text-brand-text-secondary shrink-0 font-mono font-bold uppercase tracking-wider">
                    {sec.companiesCount} Cos &bull; {sec.projectsCount} Projs
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right panel: Focal Sector Deep Dive */}
      <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 flex flex-col h-[610px] shadow-sm justify-between">
        <div>
          <div className="border-b border-slate-200 pb-3 mb-4">
            <span className="text-[9px] font-bold text-brand-green-primary bg-brand-green-primary/10 border border-brand-green-primary/25 px-2.5 py-1 rounded uppercase tracking-wider">
              {activeSector ? "Development sector filter active" : "Focal deep dive"}
            </span>
            <h3 className="text-base font-bold text-brand-text-primary mt-2 leading-tight font-tahoma">
              {focalSector}
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              Geographic dispersion, funding trends, and backing industries.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Top States for Sector */}
            <div className="border border-slate-200 bg-white rounded-xl p-4 shadow-2xs">
              <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <MapPin className="w-3.5 h-3.5 text-brand-green-primary" />
                State beneficiaries
              </h4>
              <div className="space-y-2.5">
                {sectorFocusStats.topStates.length === 0 ? (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 py-4 text-center">No data available</div>
                ) : (
                  sectorFocusStats.topStates.map((st, i) => (
                    <div key={st.state} className="text-xs">
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span>{st.state}</span>
                        <span className="font-mono text-slate-900 font-bold">{formatCr(st.spend)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-green-light h-full rounded-full" 
                          style={{ width: `${(st.spend / sectorFocusStats.topStates[0].spend) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Top Supporting Industries */}
            <div className="border border-slate-200 bg-white rounded-xl p-4 shadow-2xs">
              <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Landmark className="w-3.5 h-3.5 text-brand-green-dark" />
                Sponsoring industries
              </h4>
              <div className="space-y-2.5">
                {sectorFocusStats.topIndustries.length === 0 ? (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 py-4 text-center">No data available</div>
                ) : (
                  sectorFocusStats.topIndustries.map((ind, i) => (
                    <div key={ind.industry} className="text-xs">
                      <div className="flex justify-between text-slate-700 font-medium mb-1">
                        <span className="truncate pr-1.5">{ind.industry}</span>
                        <span className="shrink-0 font-mono text-slate-900 font-bold">{formatCr(ind.spend)}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-green-dark h-full rounded-full" 
                          style={{ width: `${(ind.spend / sectorFocusStats.topIndustries[0].spend) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sector trend over time bar chart */}
          <div className="border border-slate-200 rounded-xl p-4 mt-4 bg-white shadow-2xs">
            <h4 className="text-[10px] font-bold text-brand-text-primary font-tahoma uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Layers className="w-3.5 h-3.5 text-brand-green-primary" />
              Annual allocation curve
            </h4>
            <div className="flex items-end justify-between gap-1.5 h-28 pt-4">
              {sectorFocusStats.trends.map((t, idx) => {
                const maxTrendVal = Math.max(...sectorFocusStats.trends.map(x => x.spend)) || 1;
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
          <span>Selecting a development sector focuses all visual slices (map, KPIs, raw tables, and trends) solely to records targeting that specific social cause.</span>
        </div>
      </div>
    </div>
  );
}
