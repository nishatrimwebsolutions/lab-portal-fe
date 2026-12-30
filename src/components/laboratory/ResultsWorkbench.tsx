"use client";
import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Activity, AlertTriangle, CheckCircle2, ChevronRight, FileText, 
  FlaskConical, Plus, Search, Calendar, UserCheck, Clock, ShieldAlert, Sparkles, Receipt
} from "lucide-react";
import { createColumnHelper } from "@tanstack/react-table";
import { PageHeader, StatusBadge, Button, Input, Select, Card, cn, SearchableCombobox } from "@/components/ui/index";
import { DataTable } from "@/components/tables/DataTable";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { toIsoDateRange, usePagedList, useServerTableState } from "@/lib/query/use-paged-list";
import { formatPatientAgeLabel } from "@/lib/patient-age";
import type { Patient } from "@/types/domain";

type QueuePatient = Patient & { reportCount: number; invoiceCount: number; latestInvoiceItems: unknown };
type QueueSummary = { pending: number; awaitingReport: number; registered: number };

type DatePreset = "all" | "today" | "week" | "month" | "custom";

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function ResultsWorkbench() {
  const router = useRouter();

  const todayStr = useMemo(() => toDateKey(new Date()), []);
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [selectedPatientFilter, setSelectedPatientFilter] = useState<string>("");

  const dateRange = useMemo(() => {
    if (datePreset === "all") return { from: "", to: "" };
    if (datePreset === "today") return { from: todayStr, to: todayStr };
    if (datePreset === "week") {
      const start = new Date();
      start.setDate(start.getDate() - 6);
      return { from: toDateKey(start), to: todayStr };
    }
    if (datePreset === "month") {
      const start = new Date();
      start.setDate(start.getDate() - 29);
      return { from: toDateKey(start), to: todayStr };
    }
    let from = customFrom;
    let to = customTo;
    if (from && to && from > to) {
      from = customTo;
      to = customFrom;
    }
    return { from, to };
  }, [datePreset, customFrom, customTo, todayStr]);

  const hasDateFilter = Boolean(dateRange.from || dateRange.to);

  const applyDatePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    setSelectedPatientFilter("");
    if (preset !== "custom") {
      setCustomFrom("");
      setCustomTo("");
    }
  };
  const isoRange = toIsoDateRange(dateRange);
  const tableState = useServerTableState();
  const { setPageIndex } = tableState;
  useEffect(() => {
    setPageIndex(0);
  }, [dateRange.from, dateRange.to, selectedPatientFilter, setPageIndex]);

  // Server builds the queue: patients without both an approved report and a paid bill.
  const queueQuery = usePagedList<QueuePatient>("patients/pending-queue", "patients", {
    ...tableState.params,
    ...isoRange,
    patientId: selectedPatientFilter || undefined,
  });
  const pendingRows = queueQuery.data?.rows ?? [];
  const queueTotal = queueQuery.data?.meta.total ?? 0;
  const summary = queueQuery.data?.summary as QueueSummary | undefined;

  // Patient dropdown options for quick search (slim rows, limited to the selected date range)
  const patientOptionsQuery = useQuery({
    queryKey: ["patients", "options", isoRange],
    queryFn: () => apiClient.get<Patient[]>("/patients", { fields: "options", ...isoRange }),
    select: (response) => response.data ?? [],
  });
  const patientComboboxOptions = useMemo(() => {
    return (patientOptionsQuery.data ?? []).map((p) => ({
      value: p.id,
      label: p.name,
      secondary: `Code: ${p.patientCode || p.id} · Registered: ${p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN") : "Recent"}`,
      badge: p.phone,
      extra: p,
    }));
  }, [patientOptionsQuery.data]);

  const columns = useMemo(() => {
    const h = createColumnHelper<QueuePatient>();
    return [
      h.accessor("patientCode", {
        header: "Patient Code",
        cell: ({ getValue }) => (
          <span className="font-mono text-xs font-bold text-[#176b87] bg-[#e8f4f7] px-2 py-0.5 rounded border border-[#176b87]/20">
            {getValue()}
          </span>
        ),
      }),
      h.accessor("name", {
        header: "Patient Details",
        cell: ({ row, getValue }) => (
          <div>
            <span className="font-bold text-[color:var(--foreground)] block">{getValue()}</span>
            <span className="text-xs text-[color:var(--muted)]">
              {formatPatientAgeLabel(row.original.dateOfBirth, row.original.age)} · {row.original.sex || "—"} {row.original.bloodGroup ? `· ${row.original.bloodGroup}` : ""}
            </span>
          </div>
        ),
      }),
      h.accessor("phone", {
        header: "Contact Phone",
        cell: ({ getValue }) => <span className="font-mono text-xs text-[color:var(--foreground)]">{getValue() || "—"}</span>,
      }),
      h.accessor("createdAt", {
        header: "Registered Date",
        cell: ({ getValue }) => (
          <span className="text-xs text-[color:var(--muted)] font-medium">
            {getValue() ? new Date(getValue() as any).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Today"}
          </span>
        ),
      }),
      h.display({
        id: "status",
        header: "Pending Status",
        cell: ({ row }) => {
          const hasReport = row.original.reportCount > 0;
          const hasInvoice = row.original.invoiceCount > 0;

          if (!hasReport && !hasInvoice) {
            return <StatusBadge tone="danger" size="sm">Report & Billing Pending</StatusBadge>;
          }
          if (!hasReport) {
            return <StatusBadge tone="warning" size="sm">Report Pending</StatusBadge>;
          }
          if (!hasInvoice) {
            return <StatusBadge tone="warning" size="sm">Billing Pending</StatusBadge>;
          }
          return <StatusBadge tone="info" size="sm">Report In Review</StatusBadge>;
        },
      }),
      h.display({
        id: "actions",
        header: "Action",
        cell: ({ row }) => {
          const p = row.original;
          let testsQueryParam = "";
          if (p.invoiceCount > 0) {
            const rawItems: any = p.latestInvoiceItems;
            let itemsList: any[] = [];
            if (typeof rawItems === "string") {
              try { itemsList = JSON.parse(rawItems); } catch {}
            } else if (Array.isArray(rawItems)) {
              itemsList = rawItems;
            }
            if (itemsList.length > 0) {
              const testCodes = itemsList.map(it => it.code || it.description);
              testsQueryParam = `&tests=${encodeURIComponent(JSON.stringify(testCodes))}`;
            }
          }

          return (
            <div className="flex items-center justify-center gap-2">
              <Link href={`/reports/new?patientId=${p.id}&patientCode=${encodeURIComponent(p.patientCode)}&franchiseId=${encodeURIComponent(p.franchiseId || "")}${testsQueryParam}`}>
                <Button size="sm" variant="primary" leftIcon={<FileText size={13} />}>
                  Generate Report
                </Button>
              </Link>
            </div>
          );
        },
      }),
    ];
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Test Results & Report Generation Queue"
        description="Patients awaiting laboratory test reports, results entry, or diagnostic verification. Generate reports directly from queue."
        action={
          <div className="flex items-center gap-3">
            <Link href="/reports">
              <Button variant="outline">View All Reports</Button>
            </Link>
            <Link href="/reports/new">
              <Button variant="primary" leftIcon={<Plus size={16} />}>
                Direct Report Form
              </Button>
            </Link>
          </div>
        }
      />

      {/* KPI Cards Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4 border border-rose-200 bg-rose-50/40">
          <span className="text-xs text-rose-700 font-semibold flex items-center gap-1.5">
            <Clock size={14} /> Total Patients Pending Action
          </span>
          <p className="text-2xl font-black text-rose-800 mt-1">{summary?.pending ?? 0}</p>
        </Card>
        <Card className="p-4 border border-amber-200 bg-amber-50/40">
          <span className="text-xs text-amber-700 font-semibold flex items-center gap-1.5">
            <FileText size={14} /> Reports Awaiting Generation
          </span>
          <p className="text-2xl font-black text-amber-800 mt-1">
            {summary?.awaitingReport ?? 0}
          </p>
        </Card>
        <Card className="p-4 border border-emerald-200 bg-emerald-50/40">
          <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Total Registered Patients
          </span>
          <p className="text-2xl font-black text-emerald-800 mt-1">{summary?.registered ?? 0}</p>
        </Card>
      </div>

      {/* Dynamic Date & Patient Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-[color:var(--surface)] border border-[color:var(--line)] rounded-xl shadow-xs">
        <div className="flex flex-wrap items-center gap-4 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Calendar size={15} className="text-[#176b87]" />
            <span className="text-xs font-bold text-[color:var(--foreground)]">Filter by Date:</span>
            <Select
              value={datePreset}
              onChange={(e) => applyDatePreset(e.target.value as DatePreset)}
              className="h-8 text-xs w-36 font-medium"
            >
              <option value="all">All dates</option>
              <option value="today">Today</option>
              <option value="week">Last week</option>
              <option value="month">Last month</option>
              <option value="custom">Custom range</option>
            </Select>
            {datePreset === "custom" && (
              <>
                <Input
                  type="date"
                  max={customTo || todayStr}
                  value={customFrom}
                  onChange={(e) => {
                    setCustomFrom(e.target.value);
                    setSelectedPatientFilter("");
                  }}
                  className="h-8 text-xs w-36 font-medium"
                />
                <span className="text-xs text-[color:var(--muted)]">to</span>
                <Input
                  type="date"
                  min={customFrom}
                  max={todayStr}
                  value={customTo}
                  onChange={(e) => {
                    setCustomTo(e.target.value);
                    setSelectedPatientFilter("");
                  }}
                  className="h-8 text-xs w-36 font-medium"
                />
              </>
            )}
            {datePreset !== "all" && datePreset !== "custom" && dateRange.from && (
              <span className="text-[11px] text-[color:var(--muted)]">
                {dateRange.from === dateRange.to ? dateRange.from : `${dateRange.from} – ${dateRange.to}`}
              </span>
            )}
            {hasDateFilter && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs px-2 text-rose-600"
                onClick={() => applyDatePreset("all")}
              >
                Clear Date
              </Button>
            )}
          </div>

          {/* Patient Filter Combobox */}
          <div className="min-w-[260px] flex-1 max-w-md">
            <SearchableCombobox
              options={patientComboboxOptions}
              value={selectedPatientFilter}
              onChange={(val) => setSelectedPatientFilter(val)}
              placeholder={hasDateFilter ? "Search patients in selected date range..." : "Select / search patient..."}
              searchPlaceholder="Search by name, code, phone..."
            />
          </div>
        </div>

        <span className="text-xs font-medium text-[color:var(--muted)]">
          Showing <b>{summary?.pending ?? 0}</b> pending patients
        </span>
      </div>

      {/* Main Pending Patients Table */}
      <DataTable
        columns={columns}
        data={pendingRows}
        isLoading={queueQuery.isLoading}
        isError={queueQuery.isError}
        searchable
        searchPlaceholder="Search patient code, name, phone..."
        pageSize={tableState.pageSize}
        serverPagination={{
          pageIndex: tableState.pageIndex,
          total: queueTotal,
          onPageChange: setPageIndex,
          search: tableState.search,
          onSearchChange: tableState.setSearch,
        }}
      />
    </div>
  );
}
