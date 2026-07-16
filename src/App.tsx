/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { 
  Globe, 
  MapPin, 
  Target, 
  Landmark, 
  Building2, 
  Trophy, 
  Grid3X3, 
  FileSpreadsheet, 
  Sparkles, 
  ArrowUpRight, 
  BookOpen, 
  HeartHandshake 
} from "lucide-react";

import { DashboardFilters, ActiveTab } from "./types";
import { CSR_DATABASE, getFilteredData, calculateExecutiveSummary } from "./data";

// Components
import DashboardHeader from "./components/DashboardHeader";
import FilterPanel from "./components/FilterPanel";
import KPICards from "./components/KPICards";
import StateScatterPlot from "./components/StateScatterPlot";
import TrendAnalysis from "./components/TrendAnalysis";
import GeographicTab from "./components/GeographicTab";
import SectorTab from "./components/SectorTab";
import IndustryTab from "./components/IndustryTab";
import CategoryTab from "./components/CategoryTab";
import ContributorsTab from "./components/ContributorsTab";
import CrossDimensionalTab from "./components/CrossDimensionalTab";
import DataTableTab from "./components/DataTableTab";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  
  // Core Filter state
  const [filters, setFilters] = useState<DashboardFilters>({
    financialYears: [],
    states: [],
    districts: [],
    sectors: [],
    industries: [],
    ownerships: [],
    listedStatuses: [],
    searchQuery: ""
  });

  // Calculate dynamic filtered dataset
  const filteredData = useMemo(() => {
    return getFilteredData(CSR_DATABASE, filters);
  }, [filters]);

  // Compute executive summaries
  const metrics = useMemo(() => {
    return calculateExecutiveSummary(filteredData, CSR_DATABASE, filters.financialYears);
  }, [filteredData, filters.financialYears]);

  const handleResetFilters = () => {
    setFilters({
      financialYears: [],
      states: [],
      districts: [],
      sectors: [],
      industries: [],
      ownerships: [],
      listedStatuses: [],
      searchQuery: ""
    });
  };

  // Click on a state on map or standings drills down
  const handleSelectState = (stateName: string) => {
    // Toggle state selection or select singly for drill down
    if (filters.states.includes(stateName)) {
      setFilters(prev => ({ ...prev, states: [], districts: [] })); // drill up
    } else {
      setFilters(prev => ({ ...prev, states: [stateName], districts: [] })); // drill down
    }
  };

  const handleClearState = () => {
    setFilters(prev => ({ ...prev, states: [], districts: [] }));
  };

  // Click on a sector filters everything
  const handleSelectSector = (sectorName: string) => {
    if (filters.sectors.includes(sectorName)) {
      setFilters(prev => ({ ...prev, sectors: [] }));
    } else {
      setFilters(prev => ({ ...prev, sectors: [sectorName] }));
    }
  };

  const handleClearSector = () => {
    setFilters(prev => ({ ...prev, sectors: [] }));
  };

  // Click on an industry filters everything
  const handleSelectIndustry = (industryName: string) => {
    if (filters.industries.includes(industryName)) {
      setFilters(prev => ({ ...prev, industries: [] }));
    } else {
      setFilters(prev => ({ ...prev, industries: [industryName] }));
    }
  };

  const handleClearIndustry = () => {
    setFilters(prev => ({ ...prev, industries: [] }));
  };

  const isFiltered = 
    filters.financialYears.length > 0 ||
    filters.states.length > 0 ||
    filters.districts.length > 0 ||
    filters.sectors.length > 0 ||
    filters.industries.length > 0 ||
    filters.ownerships.length > 0 ||
    filters.listedStatuses.length > 0 ||
    filters.searchQuery.trim() !== "";

  // Render bento box widgets for the overview tab
  const renderOverviewBento = () => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 px-6 md:px-12 pb-12" id="overview-dashboard-grid">
        {/* State-wise CSR Investment Matrix */}
        <div className="lg:col-span-7 h-full">
          <StateScatterPlot
            allRecords={CSR_DATABASE}
            filters={filters}
            onSelectState={handleSelectState}
          />
        </div>

        {/* Temporal Trends */}
        <div className="lg:col-span-5 h-full">
          <TrendAnalysis filteredData={filteredData} />
        </div>

        {/* Bottom Bento quick-insights summaries */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6" id="bento-quick-insights">
          {/* Top 3 Spends cause widget */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs border-t-4 border-t-brand-green-primary">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5">
                <Target className="w-4 h-4 text-brand-green-primary" />
                Development sector priorities
              </h4>
              <button 
                onClick={() => setActiveTab("sector")} 
                className="text-[10px] text-brand-green-primary hover:text-brand-green-primary/80 font-bold uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
              >
                Explore <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-3">
              {/* Dynamic top sectors */}
              {Array.from(
                filteredData.reduce((map, r) => {
                  map.set(r.sector, (map.get(r.sector) || 0) + r.amount);
                  return map;
                }, new Map<string, number>()).entries()
              )
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([sec, val], i) => (
                  <div key={sec} className="text-xs">
                    <div className="flex justify-between font-medium text-slate-700 mb-1">
                      <span className="truncate pr-2">{i+1}. {sec}</span>
                      <span className="shrink-0 font-mono text-brand-text-primary font-bold">₹{val.toFixed(0)} Cr</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="bg-brand-green-primary h-full rounded-full" style={{ width: `${(val / metrics.totalSpend) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Sponsoring corporates quick insights */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs border-t-4 border-t-brand-green-light">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-brand-green-primary" />
                Premier sponsoring groups
              </h4>
              <button 
                onClick={() => setActiveTab("contributors")} 
                className="text-[10px] text-brand-green-primary hover:text-brand-green-primary/80 font-bold uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
              >
                Leaderboard <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {Array.from(
                filteredData.reduce((map, r) => {
                  map.set(r.companyName, (map.get(r.companyName) || 0) + r.amount);
                  return map;
                }, new Map<string, number>()).entries()
              )
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([name, val], i) => (
                  <div key={name} className="flex justify-between items-center text-xs p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-800 truncate pr-2">{i+1}. {name}</span>
                    <span className="shrink-0 font-mono text-brand-green-primary font-bold">₹{val.toFixed(0)} Cr</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Compliance & Regulation Info Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs border-t-4 border-t-brand-green-dark flex flex-col justify-between">
            <div className="mb-2">
              <h4 className="text-sm font-bold text-brand-text-primary font-tahoma flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-brand-green-dark" />
                CSR mandate context
              </h4>
              <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed font-normal">
                Under Section 135 of the Companies Act, 2013, companies in India with net worth ₹500 Cr+, turnover ₹1,000 Cr+, or net profit ₹5 Cr+ must allocate <strong>2% of their average net profit</strong> of previous 3 years to CSR causes.
              </p>
            </div>
            <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1.5 bg-slate-50 border border-slate-200 p-2 rounded">
              <Sparkles className="w-4 h-4 text-brand-accent-gold shrink-0" />
              <span>India is the 1st country to mandate CSR spending.</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case "overview":
        return renderOverviewBento();
      case "geographic":
        return (
          <GeographicTab
            filteredData={filteredData}
            allRecords={CSR_DATABASE}
            selectedStates={filters.states}
            onSelectState={handleSelectState}
            onClearState={handleClearState}
          />
        );
      case "sector":
        return (
          <SectorTab
            filteredData={filteredData}
            selectedSectors={filters.sectors}
            onSelectSector={handleSelectSector}
            onClearSector={handleClearSector}
          />
        );
      case "industry":
        return (
          <IndustryTab
            filteredData={filteredData}
            selectedIndustries={filters.industries}
            onSelectIndustry={handleSelectIndustry}
            onClearIndustry={handleClearIndustry}
          />
        );
      case "category":
        return <CategoryTab filteredData={filteredData} />;
      case "contributors":
        return <ContributorsTab filteredData={filteredData} />;
      case "crossDimensional":
        return <CrossDimensionalTab filteredData={filteredData} />;
      case "rawTable":
        return <DataTableTab filteredData={filteredData} />;
      default:
        return renderOverviewBento();
    }
  };

  const tabRibbonConfig = [
    { id: "overview", label: "Executive Overview", icon: <Globe className="w-4 h-4" /> },
    { id: "geographic", label: "Geographical Hub", icon: <MapPin className="w-4 h-4" /> },
    { id: "sector", label: "Development Sectors", icon: <Target className="w-4 h-4" /> },
    { id: "industry", label: "All Industries", icon: <Landmark className="w-4 h-4" /> },
    { id: "category", label: "Company Traits", icon: <Building2 className="w-4 h-4" /> },
    { id: "contributors", label: "Leaderboards", icon: <Trophy className="w-4 h-4" /> },
    { id: "crossDimensional", label: "Matrix Maps", icon: <Grid3X3 className="w-4 h-4" /> },
    { id: "rawTable", label: "Corporate Sheets", icon: <FileSpreadsheet className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-slate-50/40 flex flex-col font-sans select-none antialiased text-slate-800" id="main-app-container">
      {/* Header */}
      <DashboardHeader 
        onReset={handleResetFilters} 
        filteredData={filteredData} 
        isFiltered={isFiltered}
      />

      {/* Global filter panel */}
      <FilterPanel filters={filters} onChange={setFilters} />

      {/* Executive KPIs Overview */}
      <KPICards metrics={metrics} />

      {/* Ribbon Navigation Bar */}
      <div className="px-6 md:px-12 py-3 border-b border-slate-200 bg-white sticky top-16 z-30 shadow-2xs overflow-x-auto flex gap-2 scrollbar-none" id="ribbon-navigation">
        {tabRibbonConfig.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] md:text-[11px] font-bold uppercase tracking-wider rounded-lg border transition-all cursor-pointer select-none whitespace-nowrap shrink-0 ${
                isActive
                  ? "bg-brand-green-primary text-white border-brand-green-primary shadow-sm"
                  : "text-slate-600 bg-white border-slate-200 hover:text-slate-900 hover:bg-slate-50"
              }`}
              id={`tab-btn-${tab.id}`}
            >
              <span className={isActive ? "text-white" : "text-slate-400"}>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Tab View Stage */}
      <main className="flex-grow bg-slate-50/15" id="tab-stage">
        {renderActiveTabContent()}
      </main>

      {/* Clean elegant footer */}
      <footer className="bg-white border-t border-slate-200 py-6 px-12 text-center text-[10px] font-black uppercase tracking-widest text-slate-400" id="app-footer">
        &copy; 2026 India CSR Insights Engine &bull; Ministry of Corporate Affairs Compliance Framework
      </footer>
    </div>
  );
}
