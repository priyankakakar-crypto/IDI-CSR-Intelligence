/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Search, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Info } from "lucide-react";
import { CSRRecord } from "../types";

interface DataTableTabProps {
  filteredData: CSRRecord[];
}

type SortField = "financialYear" | "companyName" | "state" | "sector" | "industry" | "amount" | "projectsCount";
type SortOrder = "asc" | "desc";

export default function DataTableTab({ filteredData }: DataTableTabProps) {
  const [localSearch, setLocalSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("amount");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Apply secondary local search on top of global filters
  const tableRows = useMemo(() => {
    let rows = filteredData;
    if (localSearch.trim() !== "") {
      const q = localSearch.toLowerCase();
      rows = rows.filter(r => 
        r.companyName.toLowerCase().includes(q) ||
        r.state.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.sector.toLowerCase().includes(q) ||
        r.industry.toLowerCase().includes(q)
      );
    }

    // Sort rows
    return [...rows].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }

      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, localSearch, sortField, sortOrder]);

  // Pagination bounds
  const totalRows = tableRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  
  // Guard current page
  const activePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (activePage - 1) * pageSize;
    return tableRows.slice(start, start + pageSize);
  }, [tableRows, activePage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  const renderSortArrow = (field: SortField) => {
    if (sortField !== field) return null;
    return sortOrder === "asc" 
      ? <ChevronUp className="w-3.5 h-3.5 ml-1 text-brand-green-primary font-bold" />
      : <ChevronDown className="w-3.5 h-3.5 ml-1 text-brand-green-primary font-bold" />;
  };

  const formatCr = (val: number) => `₹${val.toFixed(2)} Cr`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col h-[610px] justify-between font-roboto" id="data-table-container">
      <div className="flex flex-col gap-4">
        {/* Table Header controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-sm font-bold text-brand-text-primary font-tahoma leading-none">
              Detailed corporate allocations ledger
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary mt-1.5">
              Auditing {totalRows.toLocaleString()} rows matching filters.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto font-roboto" id="table-export-actions">
            {/* Table Search */}
            <div className="relative flex-grow sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => { setLocalSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Search table..."
                className="w-full sm:w-48 pl-8.5 pr-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border border-slate-200 bg-slate-50/50 rounded outline-none focus:border-brand-green-primary focus:bg-white transition-all text-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Real HTML Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg mt-1 select-text">
          <table className="w-full text-left text-xs text-slate-600 border-collapse font-roboto">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[9px]">
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-200 select-none" onClick={() => handleSort("financialYear")}>
                  <div className="flex items-center">Year {renderSortArrow("financialYear")}</div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-200 select-none" onClick={() => handleSort("companyName")}>
                  <div className="flex items-center font-tahoma">Company name {renderSortArrow("companyName")}</div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-200 select-none" onClick={() => handleSort("state")}>
                  <div className="flex items-center font-tahoma">Geography {renderSortArrow("state")}</div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-200 select-none" onClick={() => handleSort("sector")}>
                  <div className="flex items-center font-tahoma">CSR sector {renderSortArrow("sector")}</div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-200 select-none" onClick={() => handleSort("industry")}>
                  <div className="flex items-center font-tahoma">Industry {renderSortArrow("industry")}</div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-200 select-none text-right" onClick={() => handleSort("amount")}>
                  <div className="flex items-center justify-end font-tahoma">CSR spend {renderSortArrow("amount")}</div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:bg-slate-200 select-none text-right" onClick={() => handleSort("projectsCount")}>
                  <div className="flex items-center justify-end font-tahoma">Projects {renderSortArrow("projectsCount")}</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    No records matches search or global filters.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono text-[10px]">
                      {row.financialYear}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 font-sans max-w-[200px] truncate" title={row.companyName}>
                      {row.companyName}
                      <span className="block text-[9px] text-brand-text-secondary font-bold uppercase tracking-wider mt-0.5 font-mono">
                        {row.companyOwnership} • {row.listedStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-800 text-[10px]">{row.state}</span>
                      <span className="block text-[9px] text-brand-text-secondary font-bold uppercase tracking-wider mt-0.5 font-mono">{row.district}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium text-[11px] max-w-[180px] truncate" title={row.sector}>
                      {row.sector}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-medium text-[10px] uppercase tracking-wider max-w-[140px] truncate font-mono">
                      {row.industry}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-brand-green-primary font-mono text-[11px]">
                      {formatCr(row.amount)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono text-[11px]">
                      {row.projectsCount}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 border-t border-slate-200 text-[10px] font-bold uppercase tracking-wider text-brand-text-secondary font-roboto" id="table-pagination-panel">
        <div className="flex items-center gap-2">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
            className="border border-slate-200 bg-white rounded px-2 py-1 outline-none text-slate-700 cursor-pointer font-bold focus:border-brand-green-primary"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="ml-3">
            Showing <strong className="text-slate-900 font-bold">{totalRows > 0 ? (activePage - 1) * pageSize + 1 : 0}</strong> to{" "}
            <strong className="text-slate-900 font-bold">{Math.min(activePage * pageSize, totalRows)}</strong> of{" "}
            <strong className="text-slate-900 font-bold">{totalRows.toLocaleString()}</strong> records
          </span>
        </div>

        <div className="flex items-center gap-1 font-mono">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={activePage === 1}
            className="p-1.5 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="px-3.5 text-xs font-bold text-slate-900 font-mono">
            Page {activePage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={activePage === totalPages}
            className="p-1.5 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
