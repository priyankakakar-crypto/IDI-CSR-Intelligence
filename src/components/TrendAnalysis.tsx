/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { TrendingUp, ChevronRight, Info } from "lucide-react";
import { CSRRecord } from "../types";
import { FINANCIAL_YEARS } from "../data";

interface TrendAnalysisProps {
  filteredData: CSRRecord[];
}

type TrendMetric = "spend" | "companies" | "projects";

interface HoveredSegment {
  year: string;
  sector: string;
  value: number;
  total: number;
  percentage: number;
  x: number;
  y: number;
  colorHex: string;
}

// Configured using the Sattva brand book green values
const SECTOR_STYLES = [
  { fill: "#01B253", bg: "bg-brand-green-primary", text: "text-brand-green-primary" },       // Primary Brand Green
  { fill: "#4F7E71", bg: "bg-brand-green-dark", text: "text-brand-green-dark" },             // Dark Green
  { fill: "#4FAD2F", bg: "bg-brand-green-supporting", text: "text-brand-green-supporting" }, // Supporting Green
  { fill: "#73CA9A", bg: "bg-brand-green-light", text: "text-brand-green-light" },           // Light Green
];

const OTHER_STYLE = { fill: "#81BA26", bg: "bg-brand-green-lime", text: "text-brand-green-lime" }; // Lime Green

export default function TrendAnalysis({ filteredData }: TrendAnalysisProps) {
  const [activeMetric, setActiveMetric] = useState<TrendMetric>("spend");
  const [hoveredSegment, setHoveredSegment] = useState<HoveredSegment | null>(null);

  // Helper to shorten long Indian CSR sector names for visual polish
  const shortenSector = (name: string) => {
    if (name.includes("Education")) return "Education & Skill Dev";
    if (name.includes("Healthcare")) return "Healthcare & Sanitation";
    if (name.includes("Rural")) return "Rural Development";
    if (name.includes("Environmental")) return "Environment & Ecology";
    if (name.includes("Gender")) return "Gender Equality";
    if (name.includes("Heritage")) return "Art & Culture";
    if (name.includes("Sports")) return "Rural Sports";
    if (name.includes("Armed Forces")) return "Armed Veterans";
    if (name.includes("Technology")) return "Tech Incubators";
    if (name.includes("Slum")) return "Slum Development";
    if (name.includes("Disaster")) return "Disaster Relief";
    return name;
  };

  // Dynamically determine the top 4 sectors in the current filtered dataset based on Spend
  // This keeps the sector stack stable and proportional even when toggling other metrics
  const topSectors = useMemo(() => {
    const sectorTotals: { [sector: string]: number } = {};
    filteredData.forEach(r => {
      sectorTotals[r.sector] = (sectorTotals[r.sector] || 0) + r.amount;
    });

    const sorted = Object.entries(sectorTotals)
      .filter(([_, total]) => total > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([sector]) => sector);

    return sorted.slice(0, 4);
  }, [filteredData]);

  // Aggregate values by year, stacking by topSectors and grouping the rest as "Others"
  const trendData = useMemo(() => {
    return FINANCIAL_YEARS.map(year => {
      const yearRecs = filteredData.filter(r => r.financialYear === year);
      const sectorValues: { [sector: string]: number } = {};

      if (activeMetric === "spend") {
        topSectors.forEach(sec => {
          sectorValues[sec] = yearRecs.filter(r => r.sector === sec).reduce((sum, r) => sum + r.amount, 0);
        });
        const othersSpend = yearRecs.filter(r => !topSectors.includes(r.sector)).reduce((sum, r) => sum + r.amount, 0);
        const sumParts = Object.values(sectorValues).reduce((a, b) => a + b, 0) + othersSpend;

        return {
          year,
          sectorValues,
          othersValue: Number(othersSpend.toFixed(1)),
          total: Number(sumParts.toFixed(1))
        };
      } else if (activeMetric === "projects") {
        topSectors.forEach(sec => {
          sectorValues[sec] = yearRecs.filter(r => r.sector === sec).reduce((sum, r) => sum + r.projectsCount, 0);
        });
        const othersProjects = yearRecs.filter(r => !topSectors.includes(r.sector)).reduce((sum, r) => sum + r.projectsCount, 0);
        const sumParts = Object.values(sectorValues).reduce((a, b) => a + b, 0) + othersProjects;

        return {
          year,
          sectorValues,
          othersValue: othersProjects,
          total: sumParts
        };
      } else { // companies
        topSectors.forEach(sec => {
          sectorValues[sec] = new Set(yearRecs.filter(r => r.sector === sec).map(r => r.companyName)).size;
        });
        const othersCompanies = new Set(yearRecs.filter(r => !topSectors.includes(r.sector)).map(r => r.companyName)).size;
        const sumParts = Object.values(sectorValues).reduce((a, b) => a + b, 0) + othersCompanies;

        return {
          year,
          sectorValues,
          othersValue: othersCompanies,
          total: sumParts
        };
      }
    });
  }, [filteredData, topSectors, activeMetric]);

  // Max stack total across all years to scale the Y axis
  const chartMax = useMemo(() => {
    const totals = trendData.map(d => d.total);
    const max = Math.max(...totals);
    return max > 0 ? max * 1.12 : 100; // Add padding to top of chart
  }, [trendData]);

  const formatYAxis = (val: number) => {
    if (activeMetric === "spend") {
      if (val >= 1000) return `₹${(val / 1000).toFixed(1)}K Cr`;
      return `₹${val.toFixed(0)} Cr`;
    }
    if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
    return val.toFixed(0);
  };

  const getMetricTitle = () => {
    if (activeMetric === "spend") return "Total CSR spend";
    if (activeMetric === "companies") return "Active corporate contributors";
    return "CSR projects implemented";
  };

  const getMetricColorTextClass = () => {
    if (activeMetric === "spend") return "text-brand-green-primary font-bold";
    if (activeMetric === "companies") return "text-brand-green-supporting font-bold";
    return "text-brand-green-dark font-bold";
  };

  // Dimensions for SVG canvas
  const padding = { top: 25, right: 25, bottom: 45, left: 75 };
  const svgWidth = 650;
  const svgHeight = 320;
  const chartWidth = svgWidth - padding.left - padding.right; // 550
  const chartHeight = svgHeight - padding.top - padding.bottom; // 250

  // Standard bar layout sizing
  const numYears = FINANCIAL_YEARS.length;
  const barWidth = 24;
  const spacing = numYears > 1 ? (chartWidth - (numYears * barWidth)) / (numYears - 1) : 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 flex flex-col h-full font-roboto" id="trend-analysis-card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-bold text-brand-text-primary flex items-center gap-2 font-tahoma">
            <TrendingUp className="w-5 h-5 text-brand-green-primary" />
            Sector distribution trajectory
          </h2>
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
            Temporal stacked analysis showing cuts by key sector (FY15 - FY24).
          </p>
        </div>

        {/* Metric Selector Buttons */}
        <div className="flex bg-slate-100 border border-slate-200 rounded-lg p-1 shrink-0 w-full sm:w-auto text-[10px] font-bold uppercase tracking-wider text-slate-500 font-roboto" id="trend-metric-selectors">
          <button
            onClick={() => setActiveMetric("spend")}
            className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMetric === "spend"
                ? "bg-white text-brand-green-primary shadow-xs"
                : "hover:text-slate-800"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-green-primary"></span>
            Spend
          </button>
          <button
            onClick={() => setActiveMetric("companies")}
            className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMetric === "companies"
                ? "bg-white text-brand-green-supporting shadow-xs"
                : "hover:text-slate-800"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-green-supporting"></span>
            Companies
          </button>
          <button
            onClick={() => setActiveMetric("projects")}
            className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMetric === "projects"
                ? "bg-white text-brand-green-dark shadow-xs"
                : "hover:text-slate-800"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-green-dark"></span>
            Projects
          </button>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative flex-grow flex items-center justify-center min-h-[260px] overflow-x-auto select-none font-roboto">
        <svg 
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto max-w-[650px] shrink-0"
        >
          {/* Horizontal Grid lines and Y axis ticks */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((ratio) => {
            const yVal = chartMax * ratio;
            const yPos = padding.top + chartHeight - ratio * chartHeight;
            return (
              <g key={ratio} className="opacity-40">
                <line
                  x1={padding.left}
                  y1={yPos}
                  x2={padding.left + chartWidth}
                  y2={yPos}
                  stroke="#cbd5e1"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding.left - 10}
                  y={yPos + 4}
                  textAnchor="end"
                  className="text-[9px] font-mono fill-slate-400 font-bold"
                >
                  {formatYAxis(yVal)}
                </text>
              </g>
            );
          })}

          {/* X Axis Line */}
          <line
            x1={padding.left}
            y1={padding.top + chartHeight}
            x2={padding.left + chartWidth}
            y2={padding.top + chartHeight}
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />

          {/* Render Stacked Bars */}
          {trendData.map((d, i) => {
            const barX = padding.left + i * (barWidth + spacing);
            let currentY = padding.top + chartHeight;
            const segments: Array<{ sector: string; val: number; h: number; color: string }> = [];

            // Add the top 4 sectors
            topSectors.forEach((sec, sIdx) => {
              const val = d.sectorValues[sec] || 0;
              const h = d.total > 0 ? (val / chartMax) * chartHeight : 0;
              segments.push({
                sector: sec,
                val,
                h,
                color: SECTOR_STYLES[sIdx].fill
              });
            });

            // Add the "Others" segment
            const oVal = d.othersValue;
            const oH = d.total > 0 ? (oVal / chartMax) * chartHeight : 0;
            segments.push({
              sector: "Other Sectors",
              val: oVal,
              h: oH,
              color: OTHER_STYLE.fill
            });

            return (
              <g key={d.year}>
                {/* Stacked rect segments */}
                {segments.map((seg, segIdx) => {
                  if (seg.h <= 0) return null;
                  const segmentY = currentY - seg.h;
                  currentY = segmentY;

                  return (
                    <rect
                      key={segIdx}
                      x={barX}
                      y={segmentY}
                      width={barWidth}
                      height={seg.h}
                      fill={seg.color}
                      stroke="#ffffff"
                      strokeWidth="1"
                      className="transition-all duration-150 hover:opacity-85 cursor-pointer"
                      onMouseEnter={() => {
                        setHoveredSegment({
                          year: d.year,
                          sector: seg.sector,
                          value: seg.val,
                          total: d.total,
                          percentage: d.total > 0 ? (seg.val / d.total) * 100 : 0,
                          x: barX + barWidth / 2,
                          y: segmentY,
                          colorHex: seg.color
                        });
                      }}
                      onMouseLeave={() => setHoveredSegment(null)}
                    />
                  );
                })}

                {/* X Axis ticks and labels */}
                <line
                  x1={barX + barWidth / 2}
                  y1={padding.top + chartHeight}
                  x2={barX + barWidth / 2}
                  y2={padding.top + chartHeight + 6}
                  stroke="#cbd5e1"
                  strokeWidth="1"
                />
                <text
                  x={barX + barWidth / 2}
                  y={padding.top + chartHeight + 20}
                  textAnchor="middle"
                  className="text-[9px] font-mono font-bold fill-slate-500 uppercase tracking-wider"
                >
                  {d.year.replace("FY ", "")}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Dynamic Custom Tooltip */}
        {hoveredSegment && (
          <div
            className="absolute bg-slate-900 text-white rounded-lg shadow-xl p-3 text-xs pointer-events-none z-50 flex flex-col gap-1 w-52 border border-slate-800 transition-all duration-75 font-roboto"
            style={{
              left: `${(hoveredSegment.x / svgWidth) * 100}%`,
              transform: "translateX(-50%)",
              top: `${(hoveredSegment.y / svgHeight) * 85 - 20}px`
            }}
          >
            <span className="font-bold border-b border-slate-800 pb-1 text-[9px] uppercase text-slate-400 tracking-wider">
              {hoveredSegment.year}
            </span>
            <div className="flex flex-col gap-0.5 mt-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sector</span>
              <span className="font-bold text-xs text-slate-200 line-clamp-2">
                {hoveredSegment.sector}
              </span>
            </div>
            <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-slate-800/60">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Allocation:</span>
              <span className="font-bold text-brand-green-light">
                {activeMetric === "spend" 
                  ? `₹${hoveredSegment.value.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr` 
                  : hoveredSegment.value.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Share:</span>
              <span className="font-bold text-brand-green-lime">
                {hoveredSegment.percentage.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between items-center text-[10px] border-t border-dashed border-slate-800/40 mt-1 pt-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Year Total:</span>
              <span className="font-bold text-slate-300">
                {activeMetric === "spend" 
                  ? `₹${hoveredSegment.total.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr` 
                  : hoveredSegment.total.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Styled Legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2.5 mt-2 mb-4 px-2" id="trend-chart-legend">
        {topSectors.map((sec, idx) => (
          <div key={sec} className="flex items-center gap-1.5 text-[9px] font-bold text-slate-600 uppercase tracking-wider">
            <span className={`w-2 h-2 rounded-xs shrink-0 ${SECTOR_STYLES[idx].bg}`} />
            <span className="truncate max-w-[130px] font-roboto" title={sec}>{shortenSector(sec)}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-600 uppercase tracking-wider font-roboto">
          <span className={`w-2 h-2 rounded-xs shrink-0 ${OTHER_STYLE.bg}`} />
          <span>Other Sectors</span>
        </div>
      </div>

      {/* Insight footer */}
      <div className="mt-auto border-t border-slate-200 pt-3 flex items-center justify-between font-roboto">
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-brand-text-secondary">
          <Info className="w-3.5 h-3.5 text-brand-green-primary shrink-0" />
          <span>Active metric: <strong className={getMetricColorTextClass()}>{getMetricTitle()}</strong></span>
        </div>
        <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400">
          FY15 - FY24
        </div>
      </div>
    </div>
  );
}
