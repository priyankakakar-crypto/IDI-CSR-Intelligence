/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef, useMemo } from "react";
import * as d3 from "d3";
import { Info, Landmark, Briefcase, DollarSign, Target, RefreshCw } from "lucide-react";
import { CSRRecord, DashboardFilters } from "../types";

interface StateScatterPlotProps {
  allRecords: CSRRecord[];
  filters: DashboardFilters;
  onSelectState: (state: string) => void;
}

// Region mapping for coloring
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

// Configured using high-contrast Sattva Brand Green Hex codes
const REGION_COLORS: { [reg: string]: string } = {
  "South": "#01B253",     // Primary Brand Green
  "East": "#4FAD2F",      // Supporting Green
  "West": "#4F7E71",      // Dark Green
  "North": "#73CA9A",     // Light Green
  "Central": "#81BA26",   // Lime Green
  "North East": "#ADD461" // Light Lime
};

export default function StateScatterPlot({ allRecords, filters, onSelectState }: StateScatterPlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 450 });
  const [hoveredPoint, setHoveredPoint] = useState<any | null>(null);

  // ResizeObserver for fluid responsiveness
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width } = entry.contentRect;
        // Keep a nice 4:3 aspect ratio, min height 400px, max 500px
        const height = Math.max(400, Math.min(500, Math.round(width * 0.65)));
        setDimensions({ width, height });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Compute state data filtered by ALL criteria EXCEPT state and district
  const stateData = useMemo(() => {
    // Apply filters except states and districts
    const matchingRecords = allRecords.filter(rec => {
      if (filters.financialYears && filters.financialYears.length > 0 && !filters.financialYears.includes(rec.financialYear)) {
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
        const q = filters.searchQuery.toLowerCase();
        const nameMatch = rec.companyName.toLowerCase().includes(q);
        const sectorMatch = rec.sector.toLowerCase().includes(q);
        const indMatch = rec.industry.toLowerCase().includes(q);
        // exclude state/district search match in computing other states
        if (!nameMatch && !sectorMatch && !indMatch) {
          return false;
        }
      }
      return true;
    });

    // Aggregate by state
    const aggregates: { [state: string]: { spend: number; companies: Set<string>; projects: number } } = {};
    
    matchingRecords.forEach(r => {
      if (!aggregates[r.state]) {
        aggregates[r.state] = { spend: 0, companies: new Set(), projects: 0 };
      }
      aggregates[r.state].spend += r.amount;
      aggregates[r.state].companies.add(r.companyName);
      aggregates[r.state].projects += r.projectsCount;
    });

    return Object.keys(aggregates).map(state => ({
      state,
      spend: Number(aggregates[state].spend.toFixed(2)),
      companiesCount: aggregates[state].companies.size,
      projectsCount: aggregates[state].projects,
      region: STATE_REGION_MAP[state] || "Other"
    })).filter(d => d.spend > 0); // only show states with activity
  }, [allRecords, filters]);

  // Calculate stats for Quadrant Lines (Average of displayed states)
  const averages = useMemo(() => {
    if (stateData.length === 0) return { spend: 0, companies: 0 };
    const totalSpend = stateData.reduce((sum, d) => sum + d.spend, 0);
    const totalCompanies = stateData.reduce((sum, d) => sum + d.companiesCount, 0);
    return {
      spend: totalSpend / stateData.length,
      companies: totalCompanies / stateData.length
    };
  }, [stateData]);

  // Dimensions & Margins
  const margin = { top: 45, right: 140, bottom: 55, left: 65 };
  const plotWidth = dimensions.width - margin.left - margin.right;
  const plotHeight = dimensions.height - margin.top - margin.bottom;

  // Scales
  const maxSpend = useMemo(() => {
    const vals = stateData.map(d => d.spend);
    return vals.length > 0 ? Math.max(...vals) : 100;
  }, [stateData]);

  const maxCompanies = useMemo(() => {
    const vals = stateData.map(d => d.companiesCount);
    return vals.length > 0 ? Math.max(...vals) : 10;
  }, [stateData]);

  const maxProjects = useMemo(() => {
    const vals = stateData.map(d => d.projectsCount);
    return vals.length > 0 ? Math.max(...vals) : 10;
  }, [stateData]);

  // Scales using standard d3 scales
  const xScale = useMemo(() => {
    return d3.scaleLinear()
      .domain([0, maxCompanies * 1.12]) // Pad slightly
      .range([0, plotWidth]);
  }, [maxCompanies, plotWidth]);

  const yScale = useMemo(() => {
    return d3.scaleLinear()
      .domain([0, maxSpend * 1.12]) // Pad slightly
      .range([plotHeight, 0]);
  }, [maxSpend, plotHeight]);

  const rScale = useMemo(() => {
    return d3.scaleSqrt()
      .domain([0, maxProjects])
      .range([6, 28]); // min and max bubble radius
  }, [maxProjects]);

  // Formatting helpers
  const formatCr = (val: number) => `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;

  // Filter out which states are selected globally to dim/highlight
  const selectedState = filters.states[0] || null;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs p-5 flex flex-col items-stretch relative font-roboto" ref={containerRef} id="state-scatter-plot-card">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div>
          <h2 className="text-sm font-bold text-brand-text-primary uppercase tracking-wide flex items-center gap-2 font-tahoma">
            <Target className="w-4 h-4 text-brand-green-primary" />
            State-wise CSR investment matrix
          </h2>
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
            Quadrants mapping corporate presence (X-axis) against actual spend (Y-axis). Bubble size indicates projects volume.
          </p>
        </div>

        {selectedState && (
          <button
            onClick={() => onSelectState(selectedState)}
            className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded bg-white hover:bg-brand-green-primary/5 text-brand-green-primary transition-all border border-brand-green-primary cursor-pointer shadow-2xs font-roboto"
          >
            <RefreshCw className="w-3 h-3" />
            Show all states
          </button>
        )}
      </div>

      <div className="relative overflow-hidden border border-slate-100 rounded-xl bg-slate-50/15" style={{ height: dimensions.height }}>
        <svg width="100%" height="100%">
          <g transform={`translate(${margin.left}, ${margin.top})`}>
            
            {/* 1. DRAW QUADRANT BACKGROUND SHADING */}
            {stateData.length > 0 && (
              <>
                {/* Top Left: High Spend / Low Companies */}
                <rect
                  x={0}
                  y={0}
                  width={xScale(averages.companies)}
                  height={yScale(averages.spend)}
                  fill="#f1f5f9"
                  opacity={0.15}
                />
                {/* Top Right: High Spend / High Companies */}
                <rect
                  x={xScale(averages.companies)}
                  y={0}
                  width={plotWidth - xScale(averages.companies)}
                  height={yScale(averages.spend)}
                  fill="#01B253"
                  opacity={0.04}
                />
                {/* Bottom Left: Low Spend / Low Companies */}
                <rect
                  x={0}
                  y={yScale(averages.spend)}
                  width={xScale(averages.companies)}
                  height={plotHeight - yScale(averages.spend)}
                  fill="#fafafa"
                  opacity={0.1}
                />
                {/* Bottom Right: Low Spend / High Companies */}
                <rect
                  x={xScale(averages.companies)}
                  y={yScale(averages.spend)}
                  width={plotWidth - xScale(averages.companies)}
                  height={plotHeight - yScale(averages.spend)}
                  fill="#f8fafc"
                  opacity={0.15}
                />
              </>
            )}

            {/* 2. AXIS GRID LINES */}
            {/* Horizontal Gridlines */}
            {yScale.ticks(6).map((tick, i) => (
              <g key={`y-grid-${i}`} transform={`translate(0, ${yScale(tick)})`}>
                <line x1={0} x2={plotWidth} stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth={0.5} />
                <text
                  x={-10}
                  dy="0.32em"
                  textAnchor="end"
                  className="text-[9px] font-mono font-bold fill-slate-400"
                >
                  ₹{tick} Cr
                </text>
              </g>
            ))}

            {/* Vertical Gridlines */}
            {xScale.ticks(6).map((tick, i) => {
              if (tick === 0) return null;
              return (
                <g key={`x-grid-${i}`} transform={`translate(${xScale(tick)}, 0)`}>
                  <line y1={0} y2={plotHeight} stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth={0.5} />
                  <text
                    y={plotHeight + 15}
                    textAnchor="middle"
                    className="text-[9px] font-mono font-bold fill-slate-400"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Origin line */}
            <line x1={0} x2={plotWidth} y1={plotHeight} y2={plotHeight} stroke="#cbd5e1" strokeWidth={1} />
            <line x1={0} x2={0} y1={0} y2={plotHeight} stroke="#cbd5e1" strokeWidth={1} />

            {/* X-Axis Title */}
            <text
              x={plotWidth / 2}
              y={plotHeight + 35}
              textAnchor="middle"
              className="text-[10px] font-bold uppercase tracking-wider fill-slate-500 font-tahoma"
            >
              Number of Active CSR Companies
            </text>

            {/* Y-Axis Title */}
            <text
              transform={`rotate(-90)`}
              x={-plotHeight / 2}
              y={-45}
              textAnchor="middle"
              className="text-[10px] font-bold uppercase tracking-wider fill-slate-500 font-tahoma"
            >
              Total CSR Expenditure (in Crores)
            </text>

            {/* 3. DYNAMIC AVERAGE / QUADRANT DIVIDERS */}
            {stateData.length > 0 && (
              <>
                {/* Y-Axis Average Divider (Spend) */}
                <line
                  x1={0}
                  x2={plotWidth}
                  y1={yScale(averages.spend)}
                  y2={yScale(averages.spend)}
                  stroke="#73CA9A"
                  strokeWidth={1.5}
                  strokeDasharray="4,4"
                />
                {/* X-Axis Average Divider (Companies) */}
                <line
                  x1={xScale(averages.companies)}
                  x2={xScale(averages.companies)}
                  y1={0}
                  y2={plotHeight}
                  stroke="#73CA9A"
                  strokeWidth={1.5}
                  strokeDasharray="4,4"
                />

                {/* Average Divider Labels */}
                <g transform={`translate(${plotWidth - 8}, ${yScale(averages.spend) - 5})`}>
                  <rect
                    x={-110}
                    y={-12}
                    width={110}
                    height={16}
                    rx={4}
                    fill="#4F7E71"
                    className="shadow-2xs"
                  />
                  <text
                    x={-55}
                    y={0}
                    textAnchor="middle"
                    className="text-[8px] font-bold fill-white uppercase tracking-wider"
                  >
                    Avg: {formatCr(averages.spend)}
                  </text>
                </g>

                <g transform={`translate(${xScale(averages.companies) + 5}, ${15})`}>
                  <rect
                    x={0}
                    y={-12}
                    width={85}
                    height={16}
                    rx={4}
                    fill="#4F7E71"
                    className="shadow-2xs"
                  />
                  <text
                    x={42.5}
                    y={0}
                    textAnchor="middle"
                    className="text-[8px] font-bold fill-white uppercase tracking-wider"
                  >
                    Avg: {averages.companies.toFixed(1)} Cos
                  </text>
                </g>
              </>
            )}

            {/* 4. QUADRANT CORNER TEXT LABELS */}
            <text
              x={10}
              y={20}
              className="text-[8px] font-bold uppercase tracking-wider fill-slate-400 bg-white/50"
            >
              High Spend / Low Companies (Concentrated)
            </text>
            <text
              x={plotWidth - 10}
              y={20}
              textAnchor="end"
              className="text-[8px] font-bold uppercase tracking-wider fill-brand-green-primary font-extrabold"
            >
              High Spend / High Companies (Leaders)
            </text>
            <text
              x={10}
              y={plotHeight - 10}
              className="text-[8px] font-bold uppercase tracking-wider fill-slate-400"
            >
              Low Spend / Low Companies (Underfunded)
            </text>
            <text
              x={plotWidth - 10}
              y={plotHeight - 10}
              textAnchor="end"
              className="text-[8px] font-bold uppercase tracking-wider fill-slate-400"
            >
              Low Spend / High Companies (Broad but Thin)
            </text>

            {/* 5. STATE BUBBLES */}
            {stateData.map((d) => {
              const cx = xScale(d.companiesCount);
              const cy = yScale(d.spend);
              const r = rScale(d.projectsCount);
              const color = REGION_COLORS[d.region] || "#64748b";
              const isSelected = selectedState === d.state;
              const hasGlobalSelection = selectedState !== null;

              // Opacity rules: if a state is selected, dim all other states.
              // Otherwise, keep normal high opacity
              const opacity = isSelected 
                ? 1 
                : hasGlobalSelection 
                ? 0.18 
                : hoveredPoint?.state === d.state 
                ? 1 
                : 0.75;

              return (
                <g
                  key={d.state}
                  className="cursor-pointer transition-all duration-300"
                  onClick={() => onSelectState(d.state)}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const containerRect = containerRef.current?.getBoundingClientRect();
                    if (containerRect) {
                      setHoveredPoint({
                        ...d,
                        x: rect.left - containerRect.left + rect.width / 2,
                        y: rect.top - containerRect.top - 12
                      });
                    }
                  }}
                  onMouseLeave={() => setHoveredPoint(null)}
                >
                  {/* Selected Ripple Outline */}
                  {isSelected && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r + 6}
                      fill="none"
                      stroke="#01B253"
                      strokeWidth={2}
                      className="animate-pulse"
                    />
                  )}

                  {/* Main Bubble */}
                  <circle
                     cx={cx}
                     cy={cy}
                     r={r}
                     fill={color}
                     stroke={isSelected ? "#01B253" : "#ffffff"}
                     strokeWidth={isSelected ? 2.5 : 1.2}
                     opacity={opacity}
                     className="transition-all duration-200 hover:stroke-slate-950 shadow-md"
                  />

                  {/* State Tag Label overlay on bubble */}
                  {(isSelected || d.spend > averages.spend * 0.4 || hoveredPoint?.state === d.state) && (
                    <text
                      x={cx}
                      y={cy - r - 5}
                      textAnchor="middle"
                      className={`text-[8px] font-bold tracking-tight ${
                        isSelected 
                          ? "fill-brand-green-primary text-xs font-bold drop-shadow-xs" 
                          : hoveredPoint?.state === d.state 
                          ? "fill-slate-900 font-extrabold" 
                          : "fill-slate-600 font-medium"
                      } pointer-events-none`}
                    >
                      {d.state.length > 12 ? `${d.state.slice(0, 10)}..` : d.state}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Dynamic Tooltip */}
        {hoveredPoint && (
          <div
            className="absolute bg-slate-900/95 backdrop-blur-xs text-white rounded-xl shadow-xl border border-slate-800 p-3 z-50 pointer-events-none text-[11px] w-52 transition-all duration-75 font-roboto"
            style={{
              left: Math.max(10, Math.min(dimensions.width - 220, hoveredPoint.x - 104)),
              top: Math.max(10, hoveredPoint.y - 120)
            }}
          >
            <div className="font-bold text-white border-b border-slate-800 pb-1.5 mb-1.5 flex justify-between items-center font-roboto">
              <span className="truncate pr-1">{hoveredPoint.state}</span>
              <span className="text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider" style={{ backgroundColor: `${REGION_COLORS[hoveredPoint.region]}30`, color: REGION_COLORS[hoveredPoint.region] }}>
                {hoveredPoint.region}
              </span>
            </div>
            <div className="space-y-1 font-roboto">
              <div className="flex justify-between items-center text-slate-400">
                <span className="flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-brand-green-primary" /> CSR Investment:
                </span>
                <span className="font-bold text-white">{formatCr(hoveredPoint.spend)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span className="flex items-center gap-1">
                  <Landmark className="w-3 h-3 text-brand-green-supporting" /> Active Companies:
                </span>
                <span className="font-bold text-white">{hoveredPoint.companiesCount}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3 h-3 text-brand-green-light" /> Total Projects:
                </span>
                <span className="font-bold text-white">{hoveredPoint.projectsCount}</span>
              </div>
            </div>
            <div className="mt-2 pt-1 border-t border-slate-800/60 text-[9px] text-slate-500 font-bold uppercase tracking-wider text-center font-mono">
              Click bubble to filter dashboard
            </div>
          </div>
        )}
      </div>

      {/* Region Legend */}
      <div className="mt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-t border-slate-100 pt-3 text-[10px] text-brand-text-secondary font-roboto">
        <div className="flex items-center gap-1 leading-normal font-roboto">
          <Info className="w-3.5 h-3.5 text-brand-green-primary shrink-0" />
          <span>Click any bubble to focus entire dashboard. Outliers such as Maharashtra, Karnataka and Gujarat are mapped dynamically.</span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {Object.keys(REGION_COLORS).map((region) => (
            <div key={region} className="flex items-center gap-1.5 font-bold font-roboto">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: REGION_COLORS[region] }} />
              <span className="text-[9px] uppercase tracking-wider text-slate-600 font-mono">{region}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
