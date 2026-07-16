/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Share2, RotateCcw, Check } from "lucide-react";
import { CSRRecord } from "../types";

// 1. Crisp, pixel-perfect reproduction of the SATTVA Polyhedron & Typography Logo
function SattvaLogo() {
  return (
    <div className="flex items-center gap-2.5" id="logo-sattva">
      {/* Faceted Polyhedron Icon */}
      <svg className="h-9 w-auto" viewBox="0 0 130 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round">
          {/* Facet 1: Far Left (Medium Green) */}
          <polygon points="0,53 49,0 61,44" fill="#01B253" />
          {/* Facet 2: Top Small (Lime Green) */}
          <polygon points="49,0 85,17 55,22" fill="#81BA26" />
          {/* Facet 3: Center-Top (Pale Teal/Mint) */}
          <polygon points="55,22 85,17 93,40 61,44" fill="#73CA9A" />
          {/* Facet 4: Far Right (Dark Forest Green) */}
          <polygon points="85,17 124,33 101,58 93,40" fill="#4F7E71" />
          {/* Facet 5: Bottom Left (Bright Green) */}
          <polygon points="0,53 61,44 76,85" fill="#4FAD2F" />
          {/* Facet 6: Bottom Center (Muted Green) */}
          <polygon points="61,44 70,66 76,85" fill="#4F7E71" />
          {/* Facet 7: Bottom Right (Dark Forest Green) */}
          <polygon points="70,66 101,58 76,85" fill="#365C4F" />
        </g>
      </svg>
      {/* SATTVA Wordmark */}
      <div className="flex flex-col">
        <span className="text-lg font-black tracking-wider leading-none text-[#01B253] font-sans">
          SATTVA
        </span>
        <span className="text-[8px] font-bold tracking-tight text-slate-500 whitespace-nowrap mt-0.5 font-sans uppercase">
          Delivering High Impact.
        </span>
      </div>
    </div>
  );
}

// 2. High-fidelity spectrum 3D gradient arrow reproduction of the IDI Logo
function IDILogo() {
  return (
    <div className="flex items-center gap-2.5" id="logo-idi">
      {/* 3D Faceted Left-Pointing Arrow */}
      <svg className="h-9 w-auto" viewBox="0 0 80 60" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Gradients to perfectly match the 3D spectrum of the IDI arrow */}
          <linearGradient id="idi-grad-top-left" x1="10" y1="30" x2="42" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFEB3B" /> {/* Bright Yellow */}
            <stop offset="100%" stopColor="#81BA26" /> {/* Lime Green */}
          </linearGradient>
          
          <linearGradient id="idi-grad-bottom-left" x1="10" y1="30" x2="42" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9800" /> {/* Orange */}
            <stop offset="100%" stopColor="#E91E63" /> {/* Pink/Red */}
          </linearGradient>

          <linearGradient id="idi-grad-top-right-1" x1="42" y1="12" x2="70" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2196F3" /> {/* Blue */}
            <stop offset="100%" stopColor="#00BCD4" /> {/* Cyan */}
          </linearGradient>

          <linearGradient id="idi-grad-top-right-2" x1="70" y1="0" x2="42" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3F51B5" /> {/* Indigo */}
            <stop offset="100%" stopColor="#2196F3" /> {/* Blue */}
          </linearGradient>

          <linearGradient id="idi-grad-bottom-right-1" x1="42" y1="30" x2="70" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9C27B0" /> {/* Purple */}
            <stop offset="100%" stopColor="#E91E63" /> {/* Pink */}
          </linearGradient>

          <linearGradient id="idi-grad-bottom-right-2" x1="70" y1="60" x2="42" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E91E63" /> {/* Pink */}
            <stop offset="100%" stopColor="#FF5722" /> {/* Red Orange */}
          </linearGradient>
        </defs>

        <g stroke="#ffffff" strokeWidth="0.4" strokeLinejoin="round">
          {/* Facet 1: Top-Left (Yellow-Green) */}
          <polygon points="10,30 42,12 42,30" fill="url(#idi-grad-top-left)" />
          {/* Facet 2: Bottom-Left (Orange-Pink) */}
          <polygon points="10,30 42,30 42,48" fill="url(#idi-grad-bottom-left)" />
          {/* Facet 3: Top-Right Part 1 */}
          <polygon points="42,12 70,0 42,30" fill="url(#idi-grad-top-right-2)" />
          {/* Facet 4: Top-Right Part 2 */}
          <polygon points="70,0 70,30 42,30" fill="url(#idi-grad-top-right-1)" />
          {/* Facet 5: Bottom-Right Part 1 */}
          <polygon points="42,30 70,30 42,48" fill="url(#idi-grad-bottom-right-1)" />
          {/* Facet 6: Bottom-Right Part 2 */}
          <polygon points="70,30 70,60 42,48" fill="url(#idi-grad-bottom-right-2)" />
        </g>
      </svg>
      {/* IDI Wordmark & Subtitle */}
      <div className="flex flex-col">
        <span className="text-2xl font-black tracking-tight leading-none text-slate-900 font-sans">
          IDI
        </span>
        <span className="text-[8px] font-bold tracking-wide text-slate-500 mt-0.5 uppercase whitespace-nowrap font-sans">
          A <span className="text-[#01B253]">SATTVA</span> initiative
        </span>
      </div>
    </div>
  );
}

interface DashboardHeaderProps {
  onReset: () => void;
  filteredData: CSRRecord[];
  isFiltered: boolean;
}

export default function DashboardHeader({ onReset, filteredData, isFiltered }: DashboardHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="bg-white border-b border-slate-200 py-6 px-6 md:px-12 flex flex-col lg:flex-row justify-between items-start gap-6 relative z-40 shrink-0" id="dashboard-header">
      {/* Left Column: Title and Description */}
      <div className="flex flex-col max-w-2xl">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-brand-text-primary font-tahoma leading-none">
          IDI-CSR Intelligence
        </h1>
        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
          FY 2014-15 — FY 2023-24 Analytics &bull; National Database
        </p>
        <p className="text-xs text-brand-text-secondary mt-2 leading-relaxed font-normal font-roboto">
          Explore and analyze Corporate Social Responsibility (CSR) expenditure in India. Multi-dimensional filters permit drilling from states down to individual districts, sectors, and industries.
        </p>
      </div>

      {/* Right Column: Logos and controls on the top right */}
      <div className="flex flex-col items-start lg:items-end gap-4 self-stretch lg:self-auto shrink-0">
        {/* Logos container: placed one after the other in a horizontal sequence on the top right */}
        <div className="flex items-center gap-4 flex-wrap lg:flex-nowrap justify-start lg:justify-end">
          <IDILogo />
          <div className="h-6 w-px bg-slate-200"></div>
          <SattvaLogo />
          <div className="h-6 w-px bg-slate-200"></div>
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md whitespace-nowrap">
            CSR Platform
          </span>
        </div>

        {/* Buttons container below the logos */}
        <div className="flex items-center gap-2 flex-wrap justify-start lg:justify-end w-full lg:w-auto">
          {isFiltered && (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-brand-green-primary bg-white hover:bg-brand-green-primary/5 border border-brand-green-primary rounded-lg transition-all cursor-pointer shadow-xs"
              title="Reset all active filters"
              id="btn-reset-filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset all filters
            </button>
          )}

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white bg-brand-green-primary hover:bg-brand-green-primary/90 rounded-lg transition-all shadow-sm cursor-pointer border border-transparent"
            id="btn-share-dashboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? "Copied Link!" : "Share Link"}
          </button>
        </div>
      </div>
    </header>
  );
}
