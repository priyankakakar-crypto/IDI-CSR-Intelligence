/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Grid3X3, Info, RefreshCw, Layers } from "lucide-react";
import { CSRRecord } from "../types";
import { SECTORS, INDUSTRIES, STATES } from "../data";

interface CrossDimensionalTabProps {
  filteredData: CSRRecord[];
}

type CrossDimension = "sector" | "industry" | "state" | "ownership";

export default function CrossDimensionalTab({ filteredData }: CrossDimensionalTabProps) {
  const [xAxis, setXAxis] = useState<CrossDimension>("sector");
  const [yAxis, setYAxis] = useState<CrossDimension>("state");
  const [hoveredCell, setHoveredCell] = useState<{ xLabel: string; yLabel: string; value: number; count: number; x: number; y: number } | null>(null);

  // Determine top active elements in the dataset to keep the heatmap clean, readable, and compact
  const xAxisOptions = useMemo(() => {
    if (xAxis === "ownership") return ["Private", "Public"];
    
    // Sort and take top 7 items based on spend in filteredData
    const spendMap: { [k: string]: number } = {};
    filteredData.forEach(r => {
      const val = xAxis === "sector" ? r.sector : r.state;
      spendMap[val] = (spendMap[val] || 0) + r.amount;
    });

    return Object.keys(spendMap)
      .sort((a, b) => spendMap[b] - spendMap[a])
      .slice(0, 7);
  }, [filteredData, xAxis]);

  const yAxisOptions = useMemo(() => {
    if (yAxis === "ownership") return ["Private", "Public"];
    
    const spendMap: { [k: string]: number } = {};
    filteredData.forEach(r => {
      const val = yAxis === "sector" ? r.sector : yAxis === "industry" ? r.industry : r.state;
      spendMap[val] = (spendMap[val] || 0) + r.amount;
    });

    return Object.keys(spendMap)
      .sort((a, b) => spendMap[b] - spendMap[a])
      .slice(0, 7);
  }, [filteredData, yAxis]);

  // Compute cell grid metrics
  const matrixData = useMemo(() => {
    const grid: { [key: string]: { amount: number; count: number } } = {};

    filteredData.forEach(r => {
      let xVal = "";
      let yVal = "";

      if (xAxis === "sector") xVal = r.sector;
      else if (xAxis === "state") xVal = r.state;
      else if (xAxis === "ownership") xVal = r.companyOwnership;

      if (yAxis === "sector") yVal = r.sector;
      else if (yAxis === "industry") yVal = r.industry;
      else if (yAxis === "state") yVal = r.state;
      else if (yAxis === "ownership") yVal = r.companyOwnership;

      const cellKey = `${xVal}||${yVal}`;
      if (!grid[cellKey]) {
        grid[cellKey] = { amount: 0, count: 0 };
      }
      grid[cellKey].amount += r.amount;
      grid[cellKey].count += r.projectsCount;
    });

    return grid;
  }, [filteredData, xAxis, yAxis]);

  // Find maximum cell value to normalize colors
  const maxCellValue = useMemo(() => {
    let max = 0;
    xAxisOptions.forEach(x => {
      yAxisOptions.forEach(y => {
        const cell = matrixData[`${x}||${y}`];
        if (cell && cell.amount > max) {
          max = cell.amount;
        }
      });
    });
    return max > 0 ? max : 100;
  }, [matrixData, xAxisOptions, yAxisOptions]);

  const formatCr = (val: number) => `₹${val.toLocaleString("en-IN", { maximumFractionDigits: 1 })} Cr`;

  // Dynamic green-oriented heatmap cells consistent with brand guidelines
  const getCellColor = (val: number) => {
    if (!val || val === 0) return "bg-slate-50 text-slate-300 border border-slate-100";
    const intensity = val / maxCellValue;
    if (intensity < 0.1) return "bg-brand-green-primary/10 text-brand-green-dark border border-brand-green-primary/5";
    if (intensity < 0.3) return "bg-brand-green-primary/20 text-brand-green-dark border border-brand-green-primary/10";
    if (intensity < 0.5) return "bg-brand-green-primary/40 text-brand-green-dark font-semibold border border-brand-green-primary/20";
    if (intensity < 0.7) return "bg-brand-green-primary/60 text-white font-semibold border border-brand-green-primary/30";
    if (intensity < 0.9) return "bg-brand-green-supporting text-white font-semibold";
    return "bg-brand-green-primary text-white font-bold";
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 px-6 md:px-12 py-6 shadow-sm flex flex-col h-[610px] justify-between relative font-roboto" id="cross-dimensional-card">
      <div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-base font-bold text-brand-text-primary flex items-center gap-2 font-tahoma">
              <Grid3X3 className="w-5 h-5 text-brand-green-primary" />
              Cross-dimensional correlation matrix
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              Compare intersections across causes, industries, geographies, and company traits.
            </p>
          </div>

          {/* Matrix Selectors */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 font-roboto" id="matrix-selection-panel">
            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg p-1">
              <span className="text-[9px] font-bold uppercase text-slate-400 px-1">Y-Axis</span>
              <select
                value={yAxis}
                onChange={(e) => {
                  const val = e.target.value as CrossDimension;
                  if (val === xAxis) {
                    // Prevent identical axes
                    setXAxis(yAxis);
                  }
                  setYAxis(val);
                }}
                className="bg-white border border-slate-200 rounded px-2 py-1 outline-none text-slate-700 cursor-pointer font-bold text-[10px] uppercase tracking-wider focus:border-brand-green-primary"
                id="select-yaxis-dim"
              >
                <option value="state">States (Top 7)</option>
                <option value="industry">Industries (Top 7)</option>
                <option value="sector">Development sectors (Top 7)</option>
                <option value="ownership">Ownership</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg p-1">
              <span className="text-[9px] font-bold uppercase text-slate-400 px-1">X-Axis</span>
              <select
                value={xAxis}
                onChange={(e) => {
                  const val = e.target.value as CrossDimension;
                  if (val === yAxis) {
                    setYAxis(xAxis);
                  }
                  setXAxis(val);
                }}
                className="bg-white border border-slate-200 rounded px-2 py-1 outline-none text-slate-700 cursor-pointer font-bold text-[10px] uppercase tracking-wider focus:border-brand-green-primary"
                id="select-xaxis-dim"
              >
                <option value="sector">Development sectors (Top 7)</option>
                <option value="state">States (Top 7)</option>
                <option value="ownership">Ownership</option>
              </select>
            </div>
          </div>
        </div>

        {/* Heatmap Grid Layout */}
        <div className="overflow-x-auto select-none mt-4 pb-4 font-roboto">
          <div className="min-w-[650px] grid" style={{ gridTemplateColumns: `140px repeat(${xAxisOptions.length}, minmax(0, 1fr))` }}>
            {/* Corner Cell */}
            <div className="h-10 flex items-center justify-end pr-4 text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">
              {yAxis} \ {xAxis}
            </div>

            {/* X Axis Columns Headers */}
            {xAxisOptions.map(xOpt => (
              <div 
                key={xOpt} 
                className="h-10 px-2 flex items-center justify-center text-center text-[9px] font-bold text-slate-500 uppercase tracking-wider leading-tight bg-slate-100 border-b border-slate-200 truncate"
                title={xOpt}
              >
                {xOpt.length > 18 ? `${xOpt.substring(0, 16)}..` : xOpt}
              </div>
            ))}

            {/* Matrix Rows */}
            {yAxisOptions.map(yOpt => (
              <React.Fragment key={yOpt}>
                {/* Y Axis Row Header */}
                <div 
                  className="h-14 pr-4 flex items-center justify-end text-right text-[9px] font-bold text-slate-600 uppercase tracking-wider leading-tight bg-slate-50 border-r border-slate-200 truncate"
                  title={yOpt}
                >
                  {yOpt.length > 18 ? `${yOpt.substring(0, 16)}..` : yOpt}
                </div>

                {/* Heatmap Cell Blocks */}
                {xAxisOptions.map(xOpt => {
                  const cell = matrixData[`${xOpt}||${yOpt}`] || { amount: 0, count: 0 };
                  const colorClass = getCellColor(cell.amount);

                  return (
                    <div
                      key={`${xOpt}||${yOpt}`}
                      className={`h-14 m-0.5 rounded-md flex flex-col items-center justify-center cursor-help transition-all hover:scale-105 duration-100 ${colorClass}`}
                      onMouseEnter={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const container = e.currentTarget.parentElement?.parentElement?.getBoundingClientRect();
                        if (container) {
                          setHoveredCell({
                            xLabel: xOpt,
                            yLabel: yOpt,
                            value: cell.amount,
                            count: cell.count,
                            x: rect.left - container.left + rect.width / 2,
                            y: rect.top - container.top - 8
                          });
                        }
                      }}
                      onMouseLeave={() => setHoveredCell(null)}
                    >
                      <span className="text-xs">
                        {cell.amount > 0 ? cell.amount.toFixed(0) : "-"}
                      </span>
                      {cell.amount > 0 && (
                        <span className="text-[8px] font-bold uppercase tracking-wider opacity-85 mt-0.5 font-mono">
                          {cell.count} Proj
                        </span>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Hover tooltip for cells */}
      {hoveredCell && hoveredCell.value > 0 && (
        <div
          className="absolute bg-slate-900 text-white rounded-lg shadow-xl p-3.5 z-50 pointer-events-none text-xs w-56 flex flex-col gap-1 border border-slate-800 transition-all duration-75 font-roboto"
          style={{
            left: hoveredCell.x - 112,
            top: hoveredCell.y - 120
          }}
        >
          <div className="font-bold border-b border-slate-800 pb-1.5 text-[8px] uppercase text-slate-400 leading-snug tracking-wider">
            {hoveredCell.yLabel} &times; {hoveredCell.xLabel}
          </div>
          <div className="flex justify-between items-center mt-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">CSR Exp:</span>
            <span className="font-bold text-brand-green-light text-xs">{formatCr(hoveredCell.value)}</span>
          </div>
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Total Projs:</span>
            <span className="font-bold text-slate-200">{hoveredCell.count} Projects</span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-1.5 text-[10px] font-medium text-brand-text-secondary bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-4 leading-relaxed font-roboto">
        <Info className="w-3.5 h-3.5 text-brand-green-primary shrink-0" />
        <span>Intensity guide: Darker green blocks represent dense intersection points. The numbers depict total spending in <strong>Crores INR</strong>.</span>
      </div>
    </div>
  );
}
