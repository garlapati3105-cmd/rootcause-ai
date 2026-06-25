
import React, { useState, useMemo } from "react";
import { Search, ArrowUpDown, ChevronLeft, ChevronRight, Eye, Filter, RefreshCw } from "lucide-react";
import type { Incident, IncidentSeverity } from "../../types/incident";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { formatDate, formatRelativeTime } from "../../utils/formatDate";
import { SEVERITY_CONFIGS } from "../../constants/severity";
import { STATUS_CONFIGS } from "../../constants/status";
import { Modal } from "../ui/Modal";

export interface RecentIncidentsTableProps {
  incidents: Incident[];
  onInvestigate?: (incident: Incident) => void;
}

type SortField = "id" | "severity" | "createdAt" | "status";
type SortOrder = "asc" | "desc";

const SEVERITY_WEIGHT: Record<IncidentSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const RecentIncidentsTable: React.FC<RecentIncidentsTableProps> = ({
  incidents,
  onInvestigate,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Selected incident details modal state
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  // Reset filters
  const handleResetFilters = () => {
    setSearchTerm("");
    setSeverityFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  // Sort and filter logic
  const filteredAndSortedIncidents = useMemo(() => {
    let result = [...incidents];

    // Filter by text search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (inc) =>
          inc.id.toLowerCase().includes(term) ||
          inc.title.toLowerCase().includes(term) ||
          inc.service.toLowerCase().includes(term) ||
          inc.assignedModel.toLowerCase().includes(term)
      );
    }

    // Filter by severity
    if (severityFilter !== "all") {
      result = result.filter((inc) => inc.severity === severityFilter);
    }

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter((inc) => inc.status === statusFilter);
    }

    // Sort column
    result.sort((a, b) => {
      let aVal: any = a[sortField];
      let bVal: any = b[sortField];

      if (sortField === "severity") {
        aVal = SEVERITY_WEIGHT[a.severity];
        bVal = SEVERITY_WEIGHT[b.severity];
      } else if (sortField === "createdAt") {
        aVal = new Date(a.createdAt).getTime();
        bVal = new Date(b.createdAt).getTime();
      }

      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [incidents, searchTerm, severityFilter, statusFilter, sortField, sortOrder]);

  // Pagination bounds
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedIncidents.length / itemsPerPage));
  const paginatedIncidents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedIncidents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedIncidents, currentPage]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc"); // default new sort to descending
    }
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleOpenDetails = (inc: Incident) => {
    setSelectedIncident(inc);
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-center bg-slate-900/40 border border-slate-800/80 p-4 rounded-xl backdrop-blur-md">
        {/* Search */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 focus-within:border-blue-500/50 transition-colors w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search incident list..."
            className="bg-transparent text-slate-200 text-xs w-full focus:outline-none placeholder-slate-500"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Severity filter */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-slate-300 focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-slate-900 text-slate-300">All Severities</option>
              <option value="critical" className="bg-slate-900 text-slate-300">Critical</option>
              <option value="high" className="bg-slate-900 text-slate-300">High</option>
              <option value="medium" className="bg-slate-900 text-slate-300">Medium</option>
              <option value="low" className="bg-slate-900 text-slate-300">Low</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-slate-300 focus:outline-none cursor-pointer pr-1"
            >
              <option value="all" className="bg-slate-900 text-slate-300">All Statuses</option>
              <option value="open" className="bg-slate-900 text-slate-300">Open</option>
              <option value="investigating" className="bg-slate-900 text-slate-300">Investigating</option>
              <option value="resolved" className="bg-slate-900 text-slate-300">Resolved</option>
            </select>
          </div>

          {/* Reset Filters button */}
          {(searchTerm || severityFilter !== "all" || statusFilter !== "all") && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1.5 px-2.5 py-1.5 rounded hover:bg-blue-500/10 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Table Container */}
      <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-slate-900/10 backdrop-blur-sm">
        <table className="w-full text-left border-collapse select-none">
          <thead>
            <tr className="border-b border-slate-800/80 bg-slate-900/30 text-slate-400 text-xs">
              <th className="p-4 font-semibold text-slate-400">
                <button
                  onClick={() => handleSort("id")}
                  className="flex items-center gap-1.5 hover:text-slate-200 transition-colors"
                >
                  <span>Incident</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="p-4 font-semibold text-slate-400">
                <button
                  onClick={() => handleSort("severity")}
                  className="flex items-center gap-1.5 hover:text-slate-200 transition-colors"
                >
                  <span>Severity</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="p-4 font-semibold text-slate-400">
                <button
                  onClick={() => handleSort("status")}
                  className="flex items-center gap-1.5 hover:text-slate-200 transition-colors"
                >
                  <span>Status</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="p-4 font-semibold text-slate-400">Assigned AI Model</th>
              <th className="p-4 font-semibold text-slate-400">
                <button
                  onClick={() => handleSort("createdAt")}
                  className="flex items-center gap-1.5 hover:text-slate-200 transition-colors"
                >
                  <span>Created</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              <th className="p-4 font-semibold text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {paginatedIncidents.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500 font-medium">
                  No incidents match the selected search filters.
                </td>
              </tr>
            ) : (
              paginatedIncidents.map((inc) => {
                const sevConfig = SEVERITY_CONFIGS[inc.severity];
                const statConfig = STATUS_CONFIGS[inc.status];

                return (
                  <tr
                    key={inc.id}
                    className="hover:bg-slate-900/40 transition-colors border-b border-slate-800/30"
                  >
                    {/* Title & Service */}
                    <td className="p-4">
                      <div className="flex flex-col gap-1 max-w-sm sm:max-w-md">
                        <span className="font-mono text-blue-400 font-semibold text-[10px]">
                          {inc.id}
                        </span>
                        <span className="font-bold text-slate-200 truncate">{inc.title}</span>
                        <span className="text-[10px] text-slate-500">Service: {inc.service}</span>
                      </div>
                    </td>

                    {/* Severity Badge */}
                    <td className="p-4">
                      <Badge variant={inc.severity === "critical" ? "critical" : inc.severity === "high" ? "warning" : inc.severity === "medium" ? "primary" : "neutral"}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sevConfig.dotColorClass}`} />
                        <span>{sevConfig.label}</span>
                      </Badge>
                    </td>

                    {/* Status Badge */}
                    <td className="p-4">
                      <Badge variant={inc.status === "open" ? "critical" : inc.status === "investigating" ? "warning" : "success"}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statConfig.dotColorClass}`} />
                        <span>{statConfig.label}</span>
                      </Badge>
                    </td>

                    {/* Assigned AI Model */}
                    <td className="p-4 text-slate-300">
                      <span className="bg-slate-800 border border-slate-700/50 px-2 py-0.5 rounded text-[11px] font-mono">
                        {inc.assignedModel}
                      </span>
                    </td>

                    {/* Created date relative */}
                    <td className="p-4 text-slate-400 font-medium whitespace-nowrap">
                      <div className="flex flex-col">
                        <span>{formatRelativeTime(inc.createdAt)}</span>
                        <span className="text-[10px] text-slate-500">{formatDate(inc.createdAt)}</span>
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDetails(inc)}
                          className="hover:bg-slate-800 border border-transparent hover:border-slate-700/60 p-1.5 rounded-lg"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-400 hover:text-slate-100" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onInvestigate && onInvestigate(inc)}
                          className="text-[11px] px-2.5 py-1"
                        >
                          <span>Analyze</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between bg-slate-900/20 border border-slate-800/80 px-4 py-3 rounded-xl backdrop-blur-md">
        <span className="text-[11px] text-slate-400 font-medium">
          Showing{" "}
          <strong className="text-slate-200">
            {filteredAndSortedIncidents.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}
          </strong>{" "}
          to{" "}
          <strong className="text-slate-200">
            {Math.min(currentPage * itemsPerPage, filteredAndSortedIncidents.length)}
          </strong>{" "}
          of <strong className="text-slate-200">{filteredAndSortedIncidents.length}</strong> incidents
        </span>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "primary" : "ghost"}
                size="sm"
                onClick={() => handlePageChange(page)}
                className="w-8 h-8 p-0 text-xs font-semibold"
              >
                {page}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-1.5"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Details Dialog Modal */}
      <Modal
        isOpen={selectedIncident !== null}
        onClose={() => setSelectedIncident(null)}
        title={`Incident Diagnostic details - ${selectedIncident?.id}`}
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] text-slate-500 font-mono">
              Assigned: {selectedIncident?.assignedModel}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedIncident(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (selectedIncident && onInvestigate) onInvestigate(selectedIncident);
                  setSelectedIncident(null);
                }}
              >
                Trigger AI Analyzer
              </Button>
            </div>
          </div>
        }
      >
        {selectedIncident && (
          <div className="space-y-4 text-xs select-none">
            {/* Title & Metadata */}
            <div>
              <h4 className="text-sm font-bold text-slate-100">{selectedIncident.title}</h4>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-slate-400">
                <Badge variant={selectedIncident.severity === "critical" ? "critical" : selectedIncident.severity === "high" ? "warning" : "primary"}>
                  {selectedIncident.severity.toUpperCase()}
                </Badge>
                <Badge variant={selectedIncident.status === "resolved" ? "success" : "warning"}>
                  {selectedIncident.status.toUpperCase()}
                </Badge>
                <span>•</span>
                <span>Service: <strong className="text-slate-300">{selectedIncident.service}</strong></span>
                <span>•</span>
                <span>Created: {formatDate(selectedIncident.createdAt)}</span>
              </div>
            </div>

            {/* Description */}
            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-500 font-bold block mb-1">TELEMETRY DESCRIPTION</span>
              <p className="text-slate-300 leading-relaxed">{selectedIncident.description}</p>
            </div>

            {/* AI Diagnostics details */}
            <div className="p-3 bg-blue-950/20 border border-blue-900/30 rounded-lg">
              <span className="text-[10px] text-indigo-400 font-bold block mb-1 uppercase tracking-wider">AI Copilot Analysis Plan</span>
              <p className="text-slate-300 leading-relaxed">
                Evaluating root causes using cluster log history. Diagnostics will verify DB connections, fetch trace routes, examine configuration updates matching this service, and outline corrective actions inside the Analyze Incident workspace.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
