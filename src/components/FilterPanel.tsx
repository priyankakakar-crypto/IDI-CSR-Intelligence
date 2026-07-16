/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, ChevronDown, X, Check, Filter, Building2, MapPin, Target, Layers, Sparkles, Map } from "lucide-react";
import { DashboardFilters } from "../types";
import { FINANCIAL_YEARS, STATES, SECTORS, INDUSTRIES, STATE_DISTRICTS_MAP, CSR_DATABASE, fuzzyMatch } from "../data";

interface FilterPanelProps {
  filters: DashboardFilters;
  onChange: (updated: DashboardFilters) => void;
}

// Custom Searchable Multi-Select Dropdown
interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onSelect: (selected: string[]) => void;
  placeholder?: string;
  idPrefix: string;
}

function MultiSelectDropdown({ label, options, selected, onSelect, placeholder, idPrefix }: MultiSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onSelect(selected.filter(o => o !== option));
    } else {
      onSelect([...selected, option]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative" ref={dropdownRef} id={`dropdown-container-${idPrefix}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between gap-1.5 px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider bg-white border rounded-lg shadow-2xs transition-all w-full text-left cursor-pointer select-none ${
          selected.length > 0
            ? "border-brand-green-primary text-brand-green-primary bg-brand-green-primary/5"
            : "border-slate-200 text-slate-700 hover:border-slate-400"
        }`}
        id={`btn-dropdown-${idPrefix}`}
      >
        <span className="truncate max-w-[120px]">
          {selected.length === 0
            ? placeholder || `All ${label}s`
            : selected.length === 1
            ? selected[0]
            : `${label}s (${selected.length})`}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {selected.length > 0 && (
            <span
              onClick={handleClear}
              className="p-0.5 hover:bg-brand-green-primary/10 rounded text-brand-green-primary hover:text-brand-green-primary/90 cursor-pointer"
              title="Clear selection"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </div>
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1.5 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="px-3 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="w-full text-xs font-bold outline-none bg-transparent text-slate-700 py-1 uppercase tracking-wider"
              autoFocus
            />
          </div>

          <div className="max-h-56 overflow-y-auto px-1 py-1 mt-1 scrollbar-thin scrollbar-thumb-slate-200">
            {filteredOptions.length === 0 ? (
              <div className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-wider py-3 font-roboto">
                No matching options
              </div>
            ) : (
              filteredOptions.map(option => {
                const isChecked = selected.includes(option);
                return (
                  <button
                    key={option}
                    onClick={() => toggleOption(option)}
                    className="w-full text-left px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider hover:bg-slate-50 rounded-lg flex items-center justify-between transition-colors cursor-pointer text-slate-700 font-roboto"
                  >
                    <span className="truncate pr-2">{option}</span>
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                      isChecked
                        ? "bg-brand-green-primary border-brand-green-primary text-white"
                        : "border-slate-300 hover:border-slate-400"
                    }`}>
                      {isChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {selected.length > 0 && (
            <div className="px-3 pt-2 mt-2 border-t border-slate-100 flex justify-between items-center text-[9px] font-bold uppercase tracking-wider font-roboto">
              <span className="text-slate-400">{selected.length} selected</span>
              <button
                onClick={() => onSelect([])}
                className="text-brand-green-primary hover:text-brand-green-primary/95 cursor-pointer font-bold"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function FilterPanel({ filters, onChange }: FilterPanelProps) {
  // Compute districts dynamically based on selected states
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  
  // State for search autocomplete suggestions
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);
  const searchInputContainerRef = useRef<HTMLDivElement>(null);

  // Get all unique companies
  const companyNames = useMemo(() => {
    return Array.from(new Set(CSR_DATABASE.map(rec => rec.companyName))).sort();
  }, []);

  // Get all districts
  const allDistricts = useMemo(() => {
    return Array.from(new Set(Object.values(STATE_DISTRICTS_MAP).flat())).sort();
  }, []);

  useEffect(() => {
    if (filters.states.length === 0) {
      // Gather all districts from all states
      const allDistricts = Array.from(
        new Set(Object.values(STATE_DISTRICTS_MAP).flat())
      ).sort();
      setAvailableDistricts(allDistricts);
    } else {
      // Gather districts from selected states only
      const selectedDistricts = Array.from(
        new Set(
          filters.states.flatMap(st => STATE_DISTRICTS_MAP[st] || [])
        )
      ).sort();
      setAvailableDistricts(selectedDistricts);

      // Clean up selected districts that aren't available in the new states list
      const validSelectedDistricts = filters.districts.filter(dist => selectedDistricts.includes(dist));
      if (validSelectedDistricts.length !== filters.districts.length) {
        onChange({ ...filters, districts: validSelectedDistricts });
      }
    }
  }, [filters.states]);

  // Compute suggestions based on the user's typed search query
  const query = filters.searchQuery.trim();
  const suggestions = useMemo(() => {
    if (!query || query.length < 2) return [];

    const results: { id: string; type: "company" | "state" | "district" | "sector" | "industry"; text: string; score: number }[] = [];

    // Search companies
    companyNames.forEach(comp => {
      const match = fuzzyMatch(comp, query);
      if (match.matches) {
        results.push({ id: `comp-${comp}`, type: "company", text: comp, score: match.score });
      }
    });

    // Search states
    STATES.forEach(st => {
      const match = fuzzyMatch(st, query);
      if (match.matches) {
        results.push({ id: `st-${st}`, type: "state", text: st, score: match.score });
      }
    });

    // Search districts
    allDistricts.forEach(dist => {
      const match = fuzzyMatch(dist, query);
      if (match.matches) {
        results.push({ id: `dist-${dist}`, type: "district", text: dist, score: match.score });
      }
    });

    // Search sectors
    SECTORS.forEach(sec => {
      const match = fuzzyMatch(sec, query);
      if (match.matches) {
        results.push({ id: `sec-${sec}`, type: "sector", text: sec, score: match.score });
      }
    });

    // Search industries
    INDUSTRIES.forEach(ind => {
      const match = fuzzyMatch(ind, query);
      if (match.matches) {
        results.push({ id: `ind-${ind}`, type: "industry", text: ind, score: match.score });
      }
    });

    // Sort by match score descending, then by length ascending to favor shorter direct matches
    results.sort((a, b) => b.score - a.score || a.text.length - b.text.length);

    // Group or limit results by category to ensure balanced representation
    const companies = results.filter(r => r.type === "company").slice(0, 5);
    const states = results.filter(r => r.type === "state").slice(0, 3);
    const districts = results.filter(r => r.type === "district").slice(0, 3);
    const sectors = results.filter(r => r.type === "sector").slice(0, 3);
    const industries = results.filter(r => r.type === "industry").slice(0, 3);

    return [...states, ...districts, ...sectors, ...industries, ...companies];
  }, [query, companyNames, allDistricts]);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchInputContainerRef.current && !searchInputContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateFilterField = <K extends keyof DashboardFilters>(
    field: K,
    value: DashboardFilters[K]
  ) => {
    onChange({ ...filters, [field]: value });
  };

  const handleSelectSuggestion = (sug: { type: "company" | "state" | "district" | "sector" | "industry"; text: string }) => {
    if (sug.type === "company") {
      updateFilterField("searchQuery", sug.text);
    } else if (sug.type === "state") {
      if (!filters.states.includes(sug.text)) {
        updateFilterField("states", [...filters.states, sug.text]);
      }
      updateFilterField("searchQuery", "");
    } else if (sug.type === "district") {
      let parentState = "";
      for (const [st, dists] of Object.entries(STATE_DISTRICTS_MAP)) {
        if (dists.includes(sug.text)) {
          parentState = st;
          break;
        }
      }
      if (parentState && !filters.states.includes(parentState)) {
        onChange({
          ...filters,
          states: Array.from(new Set([...filters.states, parentState])),
          districts: Array.from(new Set([...filters.districts, sug.text])),
          searchQuery: ""
        });
      } else {
        if (!filters.districts.includes(sug.text)) {
          updateFilterField("districts", [...filters.districts, sug.text]);
        }
        updateFilterField("searchQuery", "");
      }
    } else if (sug.type === "sector") {
      if (!filters.sectors.includes(sug.text)) {
        updateFilterField("sectors", [...filters.sectors, sug.text]);
      }
      updateFilterField("searchQuery", "");
    } else if (sug.type === "industry") {
      if (!filters.industries.includes(sug.text)) {
        updateFilterField("industries", [...filters.industries, sug.text]);
      }
      updateFilterField("searchQuery", "");
    }
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const currentSuggestion = suggestions[activeSuggestionIndex];
      if (currentSuggestion) {
        handleSelectSuggestion(currentSuggestion);
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const clearAllFilters = () => {
    onChange({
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

  const hasActiveFilters = 
    filters.financialYears.length > 0 ||
    filters.states.length > 0 ||
    filters.districts.length > 0 ||
    filters.sectors.length > 0 ||
    filters.industries.length > 0 ||
    filters.ownerships.length > 0 ||
    filters.listedStatuses.length > 0 ||
    filters.searchQuery.trim() !== "";

  // Render suggestion icons based on suggestion type
  const renderSuggestionIcon = (type: "company" | "state" | "district" | "sector" | "industry") => {
    switch (type) {
      case "company":
        return <Building2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />;
      case "state":
        return <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />;
      case "district":
        return <Map className="w-3.5 h-3.5 text-purple-500 shrink-0" />;
      case "sector":
        return <Target className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
      case "industry":
        return <Layers className="w-3.5 h-3.5 text-indigo-500 shrink-0" />;
    }
  };

  return (
    <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 sticky top-0 z-35 flex flex-col gap-3 shadow-sm" id="sticky-filter-panel">
      <div className="flex flex-col xl:flex-row gap-3 items-stretch xl:items-center">
        {/* Search Input */}
        <div className="relative flex-grow max-w-full xl:max-w-xs" id="search-input-container" ref={searchInputContainerRef}>
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => {
              updateFilterField("searchQuery", e.target.value);
              setShowSuggestions(true);
              setActiveSuggestionIndex(0);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search company, state, sector, industry..."
            className="w-full pl-9 pr-8 py-2.5 text-[10px] font-bold uppercase tracking-wider border border-slate-200 bg-white rounded-lg shadow-2xs outline-none focus:border-brand-green-primary transition-all text-slate-700 animate-in fade-in duration-200 font-roboto"
          />
          {filters.searchQuery && (
            <button
              onClick={() => {
                updateFilterField("searchQuery", "");
                setShowSuggestions(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Autocomplete Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 max-h-72 overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200/80 py-2 z-50 animate-in fade-in slide-in-from-top-1.5 duration-150 divide-y divide-slate-50 scrollbar-thin scrollbar-thumb-slate-200">
              <div className="px-3 py-1.5 text-[8px] font-bold uppercase tracking-widest text-slate-400 flex items-center justify-between font-roboto">
                <span>Matching Recommendations</span>
                <span className="flex items-center gap-0.5 text-brand-green-primary lowercase font-bold tracking-normal normal-case">
                  <Sparkles className="w-2.5 h-2.5 animate-pulse" />
                  intelligent search
                </span>
              </div>
              
              <div className="py-1">
                {suggestions.map((sug, idx) => {
                  const isActive = idx === activeSuggestionIndex;
                  const categoryLabels = {
                    company: "Company",
                    state: "State Filter",
                    district: "District Filter",
                    sector: "Sector Filter",
                    industry: "Industry"
                  };
                  const badgeColors = {
                    company: "bg-brand-green-primary/10 text-brand-green-primary border-brand-green-primary/20",
                    state: "bg-orange-50 text-orange-700 border-orange-100",
                    district: "bg-purple-50 text-purple-700 border-purple-100",
                    sector: "bg-emerald-50 text-emerald-700 border-emerald-100",
                    industry: "bg-indigo-50 text-indigo-700 border-indigo-100"
                  };

                  return (
                    <button
                      key={sug.id}
                      onClick={() => handleSelectSuggestion(sug)}
                      onMouseEnter={() => setActiveSuggestionIndex(idx)}
                      className={`w-full text-left px-3 py-2 text-[10px] font-bold uppercase tracking-wider flex items-start gap-2.5 transition-colors cursor-pointer select-none ${
                        isActive ? "bg-slate-50 text-slate-900" : "text-slate-600"
                      }`}
                    >
                      {renderSuggestionIcon(sug.type)}
                      <div className="flex-grow min-w-0">
                        <div className="truncate font-extrabold text-slate-800">{sug.text}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`text-[7px] font-black uppercase px-1.5 py-0.2 rounded-full border ${badgeColors[sug.type]}`}>
                            {categoryLabels[sug.type]}
                          </span>
                          {sug.score < 0.99 && (
                            <span className="text-[7.5px] text-slate-400 font-bold lowercase">
                              fuzzy match ({Math.round(sug.score * 100)}% match)
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Filters Group */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 flex-grow">
          <MultiSelectDropdown
            label="Year"
            options={FINANCIAL_YEARS}
            selected={filters.financialYears}
            onSelect={(val) => updateFilterField("financialYears", val)}
            placeholder="All Years"
            idPrefix="years"
          />
          <MultiSelectDropdown
            label="State"
            options={STATES}
            selected={filters.states}
            onSelect={(val) => updateFilterField("states", val)}
            placeholder="All States"
            idPrefix="states"
          />
          <MultiSelectDropdown
            label="District"
            options={availableDistricts}
            selected={filters.districts}
            onSelect={(val) => updateFilterField("districts", val)}
            placeholder={filters.states.length === 0 ? "All Districts" : "Districts"}
            idPrefix="districts"
          />
          <MultiSelectDropdown
            label="Development Sector"
            options={SECTORS}
            selected={filters.sectors}
            onSelect={(val) => updateFilterField("sectors", val)}
            placeholder="All Dev Sectors"
            idPrefix="sectors"
          />
          <MultiSelectDropdown
            label="All Industries"
            options={INDUSTRIES}
            selected={filters.industries}
            onSelect={(val) => updateFilterField("industries", val)}
            placeholder="All Industries"
            idPrefix="industries"
          />
          <MultiSelectDropdown
            label="Ownership"
            options={["Private", "Public"]}
            selected={filters.ownerships}
            onSelect={(val) => updateFilterField("ownerships", val)}
            placeholder="All Ownerships"
            idPrefix="ownerships"
          />
          <MultiSelectDropdown
            label="Listing"
            options={["Listed", "Unlisted"]}
            selected={filters.listedStatuses}
            onSelect={(val) => updateFilterField("listedStatuses", val)}
            placeholder="All Listings"
            idPrefix="listings"
          />
        </div>

        {/* Active badge / Clear All */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between xl:justify-start gap-2 border-t xl:border-t-0 pt-2 xl:pt-0 border-slate-200 shrink-0 font-roboto">
            <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-brand-green-primary bg-brand-green-primary/5 px-2.5 py-1.5 rounded-md border border-brand-green-primary/20">
              <Filter className="w-3 h-3" />
              Active Filters
            </span>
            <button
              onClick={clearAllFilters}
              className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary hover:text-brand-text-primary hover:underline cursor-pointer transition-colors"
            >
              Reset All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
