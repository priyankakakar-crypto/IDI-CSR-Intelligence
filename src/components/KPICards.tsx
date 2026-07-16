/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { DollarSign, Landmark, Briefcase, Map, MapPin, Target, Layers, Percent, TrendingUp, TrendingDown, Award, Building2, Globe, Plus, Check } from "lucide-react";
import { ExecutiveSummaryMetrics } from "../types";

interface KPICardsProps {
  metrics: ExecutiveSummaryMetrics;
}

export default function KPICards({ metrics }: KPICardsProps) {
  // Track selected optional card ids. Initially empty, so only the 4 default cards are shown.
  const [selectedOptionalIds, setSelectedOptionalIds] = React.useState<string[]>([]);

  // Format numbers to Indian CSR representation (Crores INR)
  // 1 Crore = 10,000,000 INR = 10 Million.
  const formatCurrency = (val: number) => {
    if (val >= 1000) {
      return `₹${(val / 100).toFixed(2)}K Cr`; // e.g., ₹12.54K Cr
    }
    return `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;
  };

  const formatCount = (val: number) => {
    if (val >= 1000) {
      return `${(val / 1000).toFixed(1)}K`;
    }
    return val.toLocaleString("en-IN");
  };

  const renderYoY = (yoy: number) => {
    if (yoy === 0 || isNaN(yoy) || !isFinite(yoy)) return null;
    const isPositive = yoy > 0;
    return (
      <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${
        isPositive 
          ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
          : "bg-rose-50 text-rose-600 border border-rose-100"
      }`}>
        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {isPositive ? "+" : ""}{yoy.toFixed(1)}% YoY
      </span>
    );
  };

  const cardConfig = [
    // ROW 1: CORE INVESTMENT & GROWTH
    {
      id: "kpi-spend",
      title: "Total CSR Spend",
      value: formatCurrency(metrics.totalSpend),
      yoy: metrics.totalSpendYoY,
      icon: <DollarSign className="w-5 h-5 text-brand-green-primary" />,
      bg: "bg-brand-green-primary/10",
      border: "border-l-4 border-brand-green-primary"
    },
    {
      id: "kpi-cagr",
      title: "CSR Spend CAGR",
      value: `${metrics.cagr.toFixed(1)}%`,
      yoy: 0,
      icon: <Percent className="w-5 h-5 text-brand-green-light" />,
      bg: "bg-brand-green-light/10",
      border: "border-l-4 border-brand-green-light"
    },
    {
      id: "kpi-companies",
      title: "Number of Companies",
      value: formatCount(metrics.companiesCount),
      yoy: metrics.companiesCountYoY,
      icon: <Landmark className="w-5 h-5 text-brand-green-dark" />,
      bg: "bg-brand-green-dark/10",
      border: "border-l-4 border-brand-green-dark"
    },
    {
      id: "kpi-projects",
      title: "Number of Projects",
      value: formatCount(metrics.projectsCount),
      yoy: metrics.projectsCountYoY,
      icon: <Briefcase className="w-5 h-5 text-brand-green-supporting" />,
      bg: "bg-brand-green-supporting/10",
      border: "border-l-4 border-brand-green-supporting"
    },

    // ROW 2: STRATEGIC & REGIONAL STANDINGS (SIDE-BY-SIDE)
    {
      id: "kpi-top-funder",
      title: "Top Funder (Latest Year)",
      value: metrics.topFunderLatestYear,
      subtitle: formatCurrency(metrics.topFunderLatestYearAmt),
      yoy: 0,
      icon: <Award className="w-5 h-5 text-brand-accent-gold" />,
      bg: "bg-brand-accent-gold/15",
      border: "border-l-4 border-brand-accent-gold",
      truncate: true
    },
    {
      id: "kpi-top-industry",
      title: "Top Contributor Industry",
      value: metrics.topIndustry,
      yoy: 0,
      icon: <Layers className="w-5 h-5 text-brand-green-lime" />,
      bg: "bg-brand-green-lime/10",
      border: "border-l-4 border-brand-green-lime",
      truncate: true
    },
    {
      id: "kpi-top-sector",
      title: "Top Sector Spend",
      value: metrics.topSector,
      yoy: 0,
      icon: <Target className="w-5 h-5 text-brand-green-supporting" />,
      bg: "bg-brand-green-supporting/10",
      border: "border-l-4 border-brand-green-supporting",
      truncate: true
    },
    {
      id: "kpi-top-recipient-state",
      title: "Top Recipient State",
      value: metrics.topRecipientState,
      yoy: 0,
      icon: <MapPin className="w-5 h-5 text-brand-green-primary" />,
      bg: "bg-brand-green-primary/10",
      border: "border-l-4 border-brand-green-primary",
      truncate: true
    },

    // ROW 3: COVERAGE & SECTOR SPLITS
    {
      id: "kpi-coverage",
      title: "Geographic Coverage",
      value: `${metrics.statesCount} States / ${metrics.districtsCount} Dist.`,
      yoy: 0,
      icon: <Map className="w-5 h-5 text-brand-green-dark" />,
      bg: "bg-brand-green-dark/10",
      border: "border-l-4 border-brand-green-dark",
      truncate: true
    },
    {
      id: "kpi-private-spend",
      title: "Private Sector Spend",
      value: formatCurrency(metrics.privateSectorSpend),
      yoy: 0,
      icon: <Building2 className="w-5 h-5 text-brand-green-light" />,
      bg: "bg-brand-green-light/10",
      border: "border-l-4 border-brand-green-light"
    },
    {
      id: "kpi-avg-spend",
      title: "Avg Spend / Company",
      value: formatCurrency(metrics.avgSpendPerCompany),
      yoy: 0,
      icon: <Layers className="w-5 h-5 text-brand-green-lime" />,
      bg: "bg-brand-green-lime/10",
      border: "border-l-4 border-brand-green-lime"
    }
  ];

  const defaultCardIds = ["kpi-spend", "kpi-cagr", "kpi-companies", "kpi-projects"];

  const optionalCardConfigs = [
    { id: "kpi-top-funder", label: "Top Funder" },
    { id: "kpi-top-industry", label: "Top Industry" },
    { id: "kpi-top-sector", label: "Top Sector" },
    { id: "kpi-top-recipient-state", label: "Top State" },
    { id: "kpi-coverage", label: "Geo Coverage" },
    { id: "kpi-private-spend", label: "Private Spend" },
    { id: "kpi-avg-spend", label: "Avg Spend/Co" },
  ];

  const visibleCards = cardConfig.filter(
    (card) => defaultCardIds.includes(card.id) || selectedOptionalIds.includes(card.id)
  );

  return (
    <div className="bg-[#FFFFFF] border-b border-slate-200 pb-3" id="kpi-section-container">
      {/* KPI Selection Bar */}
      <div className="px-6 md:px-12 pt-3 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase text-brand-text-secondary tracking-wider font-roboto">
            Executive Key Metrics
          </span>
          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200">
            {visibleCards.length} of {cardConfig.length} Active
          </span>
        </div>
        
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mr-1 font-roboto">
            Toggle Additional KPIs:
          </span>
          {optionalCardConfigs.map((item) => {
            const isSelected = selectedOptionalIds.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (isSelected) {
                    setSelectedOptionalIds(prev => prev.filter(id => id !== item.id));
                  } else {
                    setSelectedOptionalIds(prev => [...prev, item.id]);
                  }
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border transition-all cursor-pointer select-none ${
                  isSelected
                    ? "bg-brand-green-primary text-white border-brand-green-primary shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                {isSelected ? (
                  <Check className="w-2.5 h-2.5 stroke-[3px]" />
                ) : (
                  <Plus className="w-2.5 h-2.5 text-slate-400 stroke-[3.5px]" />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 px-6 md:px-12 pt-3.5" id="executive-summary-kpis">
        {visibleCards.map((card) => (
          <div
            key={card.id}
            id={card.id}
            className={`px-4 py-3.5 rounded-lg border border-slate-200 ${card.border} bg-white shadow-xs flex flex-col justify-between transition-all hover:shadow-md`}
          >
            {/* Top row: Value and Icon */}
            <div className="flex justify-between items-start gap-1.5">
              <div className="flex flex-col min-w-0">
                <div 
                  className={`text-lg md:text-xl lg:text-2xl font-bold text-brand-text-primary tracking-tight font-roboto ${
                    card.truncate ? "line-clamp-1 leading-snug text-sm font-bold" : ""
                  }`}
                  title={card.value}
                >
                  {card.value}
                </div>
                {card.yoy !== 0 && (
                  <div className="mt-1 flex items-center gap-1">
                    {renderYoY(card.yoy)}
                    <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">vs prev y</span>
                  </div>
                )}
              </div>
              <div className={`p-1.5 rounded-md shrink-0 ${card.bg}`}>
                {React.cloneElement(card.icon, { className: "w-4 h-4 " + card.icon.props.className?.split(" ").filter((c: string) => !c.startsWith("w-") && !c.startsWith("h-")).join(" ") })}
              </div>
            </div>

            {/* Bottom row: Textual KPI Label */}
            <div className="mt-3.5 pt-2 border-t border-slate-100">
              <span className="text-[10px] font-medium uppercase text-brand-text-secondary tracking-wider block truncate font-roboto">
                {card.title}
              </span>
              {"subtitle" in card && card.subtitle && (
                <div className="text-[9px] text-slate-500 font-medium mt-0.5 uppercase tracking-wide truncate">
                  Budget: {card.subtitle}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
