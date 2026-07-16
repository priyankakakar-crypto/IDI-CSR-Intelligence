/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Trophy, Award, Medal, Landmark, Target, Building2, MapPin, Layers } from "lucide-react";
import { CSRRecord } from "../types";

interface ContributorsTabProps {
  filteredData: CSRRecord[];
}

type RankDimension = "company" | "industry" | "state" | "district" | "sector";
type RankLimit = 10 | 25 | 50;

export default function ContributorsTab({ filteredData }: ContributorsTabProps) {
  const [activeDimension, setActiveDimension] = useState<RankDimension>("company");
  const [activeLimit, setActiveLimit] = useState<RankLimit>(10);

  // Compile rankings based on selected dimension
  const rankings = useMemo(() => {
    const sumMap: { [key: string]: { spend: number; count: number; secondary: string } } = {};

    filteredData.forEach(r => {
      let key = "";
      let secondary = "";

      if (activeDimension === "company") {
        key = r.companyName;
        secondary = `${r.industry} • ${r.companyOwnership}`;
      } else if (activeDimension === "industry") {
        key = r.industry;
        secondary = "Contributing Corporations";
      } else if (activeDimension === "state") {
        key = r.state;
        secondary = "Regions";
      } else if (activeDimension === "district") {
        key = r.district;
        secondary = `${r.state}`;
      } else if (activeDimension === "sector") {
        key = r.sector;
        secondary = "Social Impact Sector";
      }

      if (!sumMap[key]) {
        sumMap[key] = { spend: 0, count: 0, secondary };
      }
      sumMap[key].spend += r.amount;
      sumMap[key].count += r.projectsCount;
    });

    return Object.keys(sumMap)
      .map(name => ({
        name,
        spend: Number(sumMap[name].spend.toFixed(1)),
        projectsCount: sumMap[name].count,
        secondary: sumMap[name].secondary
      }))
      .sort((a, b) => b.spend - a.spend)
      .slice(0, activeLimit);
  }, [filteredData, activeDimension, activeLimit]);

  const maxRankSpend = rankings[0]?.spend || 100;

  const formatCr = (val: number) => `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;

  const getDimensionIcon = () => {
    if (activeDimension === "company") return <Building2 className="w-5 h-5 text-brand-green-primary" />;
    if (activeDimension === "industry") return <Landmark className="w-5 h-5 text-brand-green-supporting" />;
    if (activeDimension === "state") return <Layers className="w-5 h-5 text-brand-green-dark" />;
    if (activeDimension === "district") return <MapPin className="w-5 h-5 text-brand-green-light" />;
    return <Target className="w-5 h-5 text-brand-green-lime" />;
  };

  const getBadge = (idx: number) => {
    if (idx === 0) return <Trophy className="w-4 h-4 text-brand-green-primary fill-brand-green-primary/10" />;
    if (idx === 1) return <Award className="w-4 h-4 text-brand-green-supporting fill-brand-green-supporting/10" />;
    if (idx === 2) return <Medal className="w-4 h-4 text-brand-green-dark fill-brand-green-dark/10" />;
    return <span className="text-[10px] text-brand-text-secondary font-mono font-bold">#{idx + 1}</span>;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 px-6 md:px-12 py-6 shadow-sm flex flex-col h-[610px] font-roboto" id="contributors-tab-card">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-5 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-base font-bold text-brand-text-primary flex items-center gap-2 font-tahoma">
            {getDimensionIcon()}
            CSR leaders & contributors leaderboard
          </h3>
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
            Dynamic standings aggregated on-the-fly based on currently selected filter criteria.
          </p>
        </div>

        {/* Controllers */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto" id="contributors-controls">
          {/* Dimension selectors */}
          <div className="flex bg-slate-100 border border-slate-200 rounded-lg p-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-roboto">
            <button
              onClick={() => setActiveDimension("company")}
              className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeDimension === "company" ? "bg-white text-brand-green-primary shadow-xs" : "hover:text-slate-800"
              }`}
            >
              Companies
            </button>
            <button
              onClick={() => setActiveDimension("industry")}
              className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeDimension === "industry" ? "bg-white text-brand-green-primary shadow-xs" : "hover:text-slate-800"
              }`}
            >
              Industries
            </button>
            <button
              onClick={() => setActiveDimension("state")}
              className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeDimension === "state" ? "bg-white text-brand-green-primary shadow-xs" : "hover:text-slate-800"
              }`}
            >
              States
            </button>
            <button
              onClick={() => setActiveDimension("district")}
              className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeDimension === "district" ? "bg-white text-brand-green-primary shadow-xs" : "hover:text-slate-800"
              }`}
            >
              Districts
            </button>
            <button
              onClick={() => setActiveDimension("sector")}
              className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                activeDimension === "sector" ? "bg-white text-brand-green-primary shadow-xs" : "hover:text-slate-800"
              }`}
            >
              Sectors
            </button>
          </div>

          {/* Depth Limits */}
          <div className="flex bg-slate-100 border border-slate-200 rounded-lg p-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 font-roboto">
            {([10, 25, 50] as RankLimit[]).map((limit) => (
              <button
                key={limit}
                onClick={() => setActiveLimit(limit)}
                className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
                  activeLimit === limit ? "bg-white text-slate-800 shadow-xs" : "hover:text-slate-800"
                }`}
              >
                Top {limit}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard list container */}
      <div className="flex-grow overflow-y-auto pr-1 space-y-2.5 scrollbar-thin scrollbar-thumb-slate-200 font-roboto">
        {rankings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            No records match current filters
          </div>
        ) : (
          rankings.map((item, idx) => {
            const widthPct = (item.spend / maxRankSpend) * 100;
            return (
              <div 
                key={item.name}
                className="p-3 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-2xs group"
              >
                {/* Info block */}
                <div className="flex items-center gap-3.5 min-w-0 flex-grow">
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                    idx === 0 
                      ? "bg-brand-green-primary/5 border border-brand-green-primary/15 shadow-3xs" 
                      : idx === 1 
                      ? "bg-brand-green-supporting/5 border border-brand-green-supporting/15" 
                      : idx === 2 
                      ? "bg-brand-green-dark/5 border border-brand-green-dark/15" 
                      : "bg-slate-50 border border-slate-200"
                  }`}>
                    {getBadge(idx)}
                  </div>

                  <div className="min-w-0 flex-grow">
                    <div className="font-bold text-slate-800 text-xs md:text-sm truncate group-hover:text-brand-green-primary transition-colors font-roboto">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-brand-text-secondary font-bold uppercase tracking-wider truncate mt-0.5 font-roboto">
                      {item.secondary}
                    </div>
                  </div>
                </div>

                {/* Progress bar and values */}
                <div className="flex items-center gap-4 w-full sm:w-64 shrink-0 justify-between sm:justify-end text-xs">
                  {/* Progress bar */}
                  <div className="hidden sm:block flex-grow h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="bg-brand-green-primary h-full rounded-full transition-all duration-300" 
                      style={{ width: `${widthPct}%` }}
                    ></div>
                  </div>

                  {/* Quantitative values */}
                  <div className="text-right shrink-0 min-w-[90px] font-roboto">
                    <div className="font-bold text-brand-text-primary leading-tight">
                      {formatCr(item.spend)}
                    </div>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-brand-text-secondary font-mono">
                      {item.projectsCount.toLocaleString()} projects
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
