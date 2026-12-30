"use client";
import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { 
  Activity, AlertTriangle, ArrowRight, Building2, CalendarDays, CheckCircle2, 
  Clock3, Cpu, Droplets, FileCheck2, FileSignature, FileText, FlaskConical, 
  Gauge, IndianRupee, Plus, ShieldCheck, Stethoscope, TestTube2, UserCog, 
  UserPlus, Users, Zap
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DataTable } from "@/components/tables/DataTable";
import { Button, ChartCard, Grid2, Grid4, KPICard, PageHeader, StatusBadge, Card, cn } from "@/components/ui/index";
import { 
  useCriticalResults, useDashboardStats, useDepartmentDistribution, 
  usePendingWork, useRecentActivity, useRevenue, useSampleStatistics, 
  useTestVolume, useTurnaround 
} from "@/features/dashboard/hooks";
import { useBillingSummary } from "@/features/operations/hooks";
import { useListCount, usePagedList, useRecentRows, useServerTableState } from "@/lib/query/use-paged-list";
import { useInstruments } from "@/features/instruments/hooks";
import { useEntityList } from "@/features/crud/hooks";
import { authService } from "@/lib/auth/auth-service";
import { useFranchise } from "@/lib/context/franchise-context";
import { createColumnHelper } from "@tanstack/react-table";
import { ProfitLossSection } from "@/components/dashboard/ProfitLossSection";
import { MonthlySalesReportSection } from "@/components/dashboard/MonthlySalesReportSection";
import type { Appointment, Doctor, Franchise, Invoice, Patient, PendingWork, Report, Sample, User, UserRole } from "@/types/domain";

const brandColor = "#2563eb";
const brandPalette = ["#2563eb", "#3b82f6", "#60a5fa", "#93c5fd", "#dbeafe"];

// ==========================================
// 1. ADMIN DASHBOARD
// ==========================================
function AdminDashboard() {
  const { selectedFranchiseId, selectedFranchise, franchises, setSelectedFranchiseId, activeFranchiseName } = useFranchise();

  const franchiseScope = selectedFranchiseId === "all" ? undefined : selectedFranchiseId;

  const stats = useDashboardStats(franchiseScope);
  const volume = useTestVolume(franchiseScope);
  const departments = useDepartmentDistribution(franchiseScope);
  const samples = useSampleStatistics(franchiseScope);
  const revenue = useRevenue(franchiseScope);
  const turnaround = useTurnaround(franchiseScope);
  const activity = useRecentActivity(franchiseScope);
  const pending = usePendingWork(franchiseScope);
  const critical = useCriticalResults(franchiseScope);

  const pendingCols = useMemo(() => {
    const h = createColumnHelper<PendingWork>();
    return [
      h.accessor("patient", { header: "Patient", cell: ({ getValue }) => <span className="font-semibold">{getValue()}</span> }),
      h.accessor("sampleId", { header: "Sample ID", cell: ({ getValue }) => <span className="text-[color:var(--muted)] font-mono text-xs">{getValue()}</span> }),
      h.accessor("test", { header: "Test" }),
      h.accessor("department", { header: "Department", cell: ({ getValue }) => <span className="text-[color:var(--muted)]">{getValue()}</span> }),
      h.accessor("priority", { header: "Priority", cell: ({ getValue }) => <StatusBadge tone={getValue() === "STAT" ? "warning" : "neutral"} size="sm">{getValue()}</StatusBadge> }),
      h.accessor("status", { header: "Status", cell: ({ getValue }) => <StatusBadge tone={getValue() === "Processing" ? "warning" : "success"} size="sm">{getValue()}</StatusBadge> }),
      h.display({ 
        id: "action", 
        header: "Action", 
        cell: () => (
          <div className="flex items-center justify-center">
            <Link href="/samples">
              <Button size="sm" variant="ghost">Review</Button>
            </Link>
          </div>
        ) 
      })
    ];
  }, []);

  const icons = [Users, TestTube2, Clock3, CheckCircle2, FileCheck2, FileCheck2, AlertTriangle, IndianRupee];
  const labels = ["Total patients", "Samples today", "Pending tests", "Completed tests", "Pending reports", "Reports today", "Critical results", "Revenue"] as const;

  const values = stats.data ? [
    stats.data.totalPatients,
    stats.data.samplesToday,
    stats.data.pendingTests,
    stats.data.completedTests,
    stats.data.pendingReports,
    stats.data.reportsToday,
    stats.data.criticalResults,
    `₹${(stats.data.revenue / 1000).toFixed(1)}k`
  ] : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        eyebrow={`Administrator Workspace · ${activeFranchiseName}`}
        title="Laboratory Operations & Control"
        description="Comprehensive diagnostic metrics, multi-franchise network, and diagnostic operations."
        action={
          <div className="flex items-center gap-2">
            <Link href="/users">
              <Button variant="outline" leftIcon={<UserCog size={16} />}>User Management</Button>
            </Link>
            <Link href="/franchises/new">
              <Button variant="primary" leftIcon={<Plus size={16} />}>Register Franchise</Button>
            </Link>
          </div>
        }
      />

      {/* 1. FRANCHISES SECTION (SHOWN FIRST) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid size-8 place-items-center rounded-lg bg-[#e8f4f7] text-[#176b87]">
              <Building2 size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[color:var(--foreground)]">Diagnostic Franchises & Hubs</h2>
              <p className="text-xs text-[color:var(--muted)]">Manage registered laboratory hubs, branch operations, and credentials.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/franchises">
              <Button size="sm" variant="ghost">View All Franchises ({franchises.length}) →</Button>
            </Link>
            <Link href="/franchises/new">
              <Button size="sm" variant="outline" leftIcon={<Plus size={14} />}>Add Franchise</Button>
            </Link>
          </div>
        </div>

        {franchises.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Global All Franchises Card */}
            <div
              onClick={() => setSelectedFranchiseId("all")}
              className={cn(
                "cursor-pointer rounded-[var(--radius-xl)] border p-4 transition-all shadow-xs",
                selectedFranchiseId === "all"
                  ? "border-[#176b87] bg-[#f0f8fa] ring-2 ring-[#176b87]/20"
                  : "border-[color:var(--line)] bg-[color:var(--surface)] hover:border-[#176b87]/40 hover:bg-[color:var(--surface-2)]"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">🌐</span>
                <StatusBadge tone={selectedFranchiseId === "all" ? "info" : "neutral"} size="sm">
                  {selectedFranchiseId === "all" ? "Active Context" : "Global"}
                </StatusBadge>
              </div>
              <h3 className="mt-3 text-sm font-bold text-[color:var(--foreground)]">All Franchises (Global HQ)</h3>
              <p className="text-xs text-[color:var(--muted)] mt-0.5">Aggregated metrics across all registered hubs.</p>
              <div className="mt-4 flex items-center justify-between border-t border-[color:var(--line)] pt-3 text-xs">
                <span className="font-semibold text-[#176b87]">{franchises.length} Total Hubs</span>
                <span className="text-xs font-semibold text-[color:var(--muted)]">Switch View →</span>
              </div>
            </div>

            {/* Individual Franchise Cards */}
            {franchises.slice(0, 5).map((f) => {
              const isSelected = selectedFranchiseId === f.id;
              return (
                <div
                  key={f.id}
                  onClick={() => setSelectedFranchiseId(f.id)}
                  className={cn(
                    "cursor-pointer rounded-[var(--radius-xl)] border p-4 transition-all shadow-xs flex flex-col justify-between",
                    isSelected
                      ? "border-[#176b87] bg-[#f0f8fa] ring-2 ring-[#176b87]/20"
                      : "border-[color:var(--line)] bg-[color:var(--surface)] hover:border-[#176b87]/40 hover:bg-[color:var(--surface-2)]"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#176b87] bg-[#e8f4f7] px-2 py-0.5 rounded">
                        {f.code}
                      </span>
                      <StatusBadge tone={f.status === "Active" ? "success" : "warning"} size="sm">
                        {f.status}
                      </StatusBadge>
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-[color:var(--foreground)] truncate">{f.name}</h3>
                    <p className="text-xs text-[color:var(--muted)] mt-0.5">{f.city}, {f.state}</p>
                    <p className="text-[11px] text-[color:var(--muted)] mt-1 truncate">Owner: {f.ownerName}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[color:var(--line)] pt-3 text-xs">
                    <span className={cn("font-semibold", isSelected ? "text-[#176b87]" : "text-[color:var(--muted)]")}>
                      {isSelected ? "● Selected View" : "Select Context"}
                    </span>
                    <Link
                      href={`/franchises/${f.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold text-[#176b87] hover:underline"
                    >
                      Details →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[var(--radius-xl)] border border-dashed border-[color:var(--line)] bg-[color:var(--surface)] p-6 text-center">
            <Building2 size={32} className="mx-auto text-[color:var(--muted)] mb-2" />
            <h3 className="text-sm font-bold text-[color:var(--foreground)]">No Franchises Registered Yet</h3>
            <p className="text-xs text-[color:var(--muted)] mt-1 mb-4">Create your first diagnostic franchise hub with custom login credentials.</p>
            <Link href="/franchises/new">
              <Button size="sm" variant="primary" leftIcon={<Plus size={14} />}>Register Franchise Now</Button>
            </Link>
          </div>
        )}
      </section>

      {/* 2. KPI METRICS CARDS */}
      <Grid4>
        {labels.map((label, index) => {
          const value = values[index];
          const tone = label === "Critical results" ? "danger" : "info";
          return (
            <KPICard
              key={label}
              label={label}
              value={value}
              icon={icons[index]}
              iconTone={tone}
              isLoading={stats.isLoading}
              supportingText={label === "Critical results" ? "Requires pathologist review" : selectedFranchise ? `${selectedFranchise.name}` : "Global view"}
            />
          );
        })}
      </Grid4>

      {critical.data && critical.data.length > 0 && (
        <section className="rounded-[var(--radius-lg)] border-l-4 border-[color:var(--danger)] bg-[color:var(--danger-bg)] p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[color:var(--danger)]">
              <AlertTriangle size={18} />
              <h2 className="font-semibold">Critical Diagnostic Alerts Needing Immediate Attention</h2>
            </div>
            <Link href="/reports">
              <span className="text-xs font-semibold text-[color:var(--danger)] hover:underline flex items-center gap-1">
                View All Reports <ArrowRight size={13} />
              </span>
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {critical.data.map((item) => (
              <div className="flex items-start justify-between border-t border-[color:var(--danger-line)] pt-3" key={item.id}>
                <div>
                  <p className="text-sm font-semibold text-[color:var(--danger)]">{item.patient} · {item.test}</p>
                  <p className="mt-1 text-xs text-[color:var(--danger)]/80">{item.result} · critical {item.criticalValue} · {item.time}</p>
                </div>
                <Link href="/reports">
                  <Button size="sm" variant="danger-outline">Review</Button>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MONTHLY REVENUE & SALES REPORT */}
      <MonthlySalesReportSection isAdmin={true} />

      {/* MONTHLY PROFIT & LOSS REPORT */}
      <ProfitLossSection isAdmin={true} />

      <Grid2>
        <ChartCard title="Test Volume" description="Daily completed diagnostic tests">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={volume.data}>
              <defs>
                <linearGradient id="volume" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor={brandColor} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={brandColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={12} tickMargin={8} />
              <YAxis hide />
              <Tooltip cursor={{ fill: "transparent" }} />
              <Area type="monotone" dataKey="value" stroke={brandColor} fill="url(#volume)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Department Distribution" description="Tests processed across disciplines">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={departments.data} dataKey="value" nameKey="label" innerRadius={60} outerRadius={85} paddingAngle={2} stroke="none">
                {(departments.data ?? []).map((_, index) => <Cell key={index} fill={brandPalette[index]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Sample Processing" description="Current laboratory queue status">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={samples.data} margin={{ top: 10 }}>
              <XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={11} tickMargin={8} />
              <YAxis hide />
              <Tooltip cursor={{ fill: "var(--surface-2)" }} />
              <Bar dataKey="value" fill={brandColor} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revenue Stream" description="Monthly revenue collection · ₹ thousands">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenue.data}>
              <XAxis dataKey="label" axisLine={false} tickLine={false} fontSize={12} tickMargin={8} />
              <YAxis hide />
              <Tooltip cursor={{ fill: "transparent" }} />
              <Area type="monotone" dataKey="value" stroke="#60a5fa" fill="#dbeafe" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </Grid2>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[color:var(--foreground)]">Pending Work Queue</h2>
              <p className="mt-0.5 text-xs text-[color:var(--muted)]">Specimens awaiting technician & analyzer processing.</p>
            </div>
            <Link href="/samples">
              <Button size="sm" variant="ghost">View All Samples →</Button>
            </Link>
          </div>
          <DataTable 
            columns={pendingCols} 
            data={pending.data} 
            isLoading={pending.isLoading} 
            isError={pending.isError} 
            pageSize={5}
            searchable
            searchPlaceholder="Search queue..."
          />
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-[var(--radius-lg)] border bg-[color:var(--surface)] p-5">
            <h2 className="font-semibold text-sm mb-4">Audit Activity Stream</h2>
            <div className="space-y-4">
              {(activity.data ?? []).map((item) => (
                <div className="flex gap-3" key={item.id}>
                  <div className={`mt-1.5 size-2 shrink-0 rounded-full ${item.type === "Critical result" ? "bg-[color:var(--danger)]" : "bg-[color:var(--brand-600)]"}`} />
                  <div>
                    <div className="flex gap-2">
                      <p className="text-sm font-semibold">{item.type}</p>
                      <span className="text-xs text-[color:var(--muted)]">{item.time}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium">{item.subject}</p>
                    <p className="mt-0.5 text-xs text-[color:var(--muted)]">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-lg)] border bg-[color:var(--surface)] p-5">
            <h3 className="text-sm font-semibold mb-4">Turnaround Time (TAT) by Department</h3>
            {(turnaround.data ?? []).map((item) => (
              <div className="mt-3 flex items-center justify-between text-sm" key={item.label}>
                <span className="text-[color:var(--foreground)]">{item.label}</span>
                <StatusBadge tone="success">{item.value} hrs</StatusBadge>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ==========================================
// 2. FRANCHISE DASHBOARD (FOR FRANCHISE ROLE)
// ==========================================
function FranchiseDashboard() {
  const { selectedFranchise, activeFranchiseName } = useFranchise();
  const recentSamples = useRecentRows<Sample>("samples", "samples", 5);
  const reportCount = useListCount("reports", "reports");
  const approvedReportCount = useListCount("reports", "reports", { status: "Approved" });
  const recentInvoices = useRecentRows<Invoice>("billing", "billing", 4);
  const billing = useBillingSummary();
  const patientCount = useListCount("patients", "patients");
  const doctors = useEntityList<Doctor>("doctors");
  const staff = useEntityList<User>("users");
  const dashboardStats = useDashboardStats();
  const revenue = useRevenue();

  const allSamples = recentSamples.rows;
  const allInvoices = recentInvoices.rows;
  const allDoctors = doctors.data ?? [];
  const allStaff = staff.data ?? [];

  const approvedReportsCount = approvedReportCount.count;
  
  // Real Financial Breakdown
  const totalRevenue = billing.data?.all ?? 0;
  const paidRevenue = billing.data?.paid ?? 0;
  const pendingRevenue = totalRevenue - paidRevenue;
  const revenueShareRate = selectedFranchise?.revenueShare || 20;
  const franchiseNetPayout = Math.round((totalRevenue * revenueShareRate) / 100);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <PageHeader
        eyebrow="Franchise Hub Operations & Revenue Management"
        title={activeFranchiseName}
        description="Manage your patients, doctor network, laboratory staff, sample collections, diagnostic reports, and revenue share."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/patients/new">
              <Button variant="primary" leftIcon={<Plus size={15} />}>Register Patient</Button>
            </Link>
            <Link href="/doctors/new">
              <Button variant="outline" leftIcon={<Stethoscope size={15} />}>Add Doctor</Button>
            </Link>
            <Link href="/technicians/new">
              <Button variant="outline" leftIcon={<UserPlus size={15} />}>Add Staff</Button>
            </Link>
            <Link href="/samples/new">
              <Button variant="outline" leftIcon={<TestTube2 size={15} />}>Collect Sample</Button>
            </Link>
            <Link href="/reports/new">
              <Button variant="secondary" leftIcon={<FileText size={15} />}>Generate Report</Button>
            </Link>
          </div>
        }
      />

      {/* 1. TOP STATS CARDS */}
      <Grid4>
        <KPICard 
          label="Total Patients" 
          value={patientCount.count} 
          icon={Users} 
          iconTone="info" 
          supportingText="Registered in franchise" 
        />
        <KPICard 
          label="Diagnostic Reports" 
          value={approvedReportsCount} 
          icon={FileCheck2} 
          iconTone="success" 
          supportingText={`${reportCount.count} total generated`} 
        />
        <KPICard 
          label="Gross Revenue" 
          value={`₹${totalRevenue.toLocaleString()}`} 
          icon={IndianRupee} 
          iconTone="info" 
          supportingText={`${billing.data?.count ?? 0} invoices recorded`} 
        />
      </Grid4>

      {/* 2. REVENUE & FINANCIAL ANALYTICS SECTION */}
      <Card className="border border-[color:var(--line)] shadow-xs">
        <div className="border-b border-[color:var(--line)] pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700 font-bold">
              <IndianRupee size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-[color:var(--foreground)]">Franchise Revenue & Earnings Breakdown</h3>
              <p className="text-xs text-[color:var(--muted)]">Track gross laboratory billings, payout share, and payment statuses.</p>
            </div>
          </div>
          <Link href="/billing">
            <Button size="sm" variant="outline">View All Invoices →</Button>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-4 mb-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-[color:var(--line)]">
            <span className="text-xs text-[color:var(--muted)] block">Total Invoiced Billing</span>
            <p className="text-xl font-black text-[color:var(--foreground)] font-mono mt-1">₹{totalRevenue.toLocaleString()}</p>
            <p className="text-[11px] text-[color:var(--muted)] mt-1">100% Gross Collections</p>
          </div>

          <div className="p-4 rounded-xl bg-[#e8f4f7] border border-[#176b87]/30">
            <span className="text-xs text-[#176b87] font-semibold block">Franchise Net Payout ({revenueShareRate}%)</span>
            <p className="text-xl font-black text-[#176b87] font-mono mt-1">₹{franchiseNetPayout.toLocaleString()}</p>
            <p className="text-[11px] text-[#176b87]/80 mt-1">Contractual revenue share</p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
            <span className="text-xs text-emerald-700 font-semibold block">Paid Collections</span>
            <p className="text-xl font-black text-emerald-800 font-mono mt-1">₹{paidRevenue.toLocaleString()}</p>
            <p className="text-[11px] text-emerald-600 mt-1">Cleared invoices</p>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200">
            <span className="text-xs text-amber-700 font-semibold block">Pending Receivables</span>
            <p className="text-xl font-black text-amber-800 font-mono mt-1">₹{pendingRevenue.toLocaleString()}</p>
            <p className="text-[11px] text-amber-600 mt-1">Awaiting settlement</p>
          </div>
        </div>

        {/* Revenue Breakdown / Invoices List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-[color:var(--muted)] uppercase tracking-wider pb-1">
            <span>Recent Invoices</span>
            <span>Amount / Status</span>
          </div>
          {allInvoices.slice(0, 4).map((inv) => (
            <div key={inv.id} className="p-3 rounded-lg border border-[color:var(--line)] bg-[color:var(--surface)] hover:bg-slate-50 transition flex items-center justify-between text-xs">
              <div>
                <span className="font-mono font-bold text-[color:var(--foreground)]">{inv.billNumber}</span>
                <p className="text-[11px] text-[color:var(--muted)] mt-0.5">{inv.billDate} · Patient ID: {inv.patientId}</p>
              </div>
              <div className="text-right flex items-center gap-3">
                <span className="font-mono font-bold text-sm text-[color:var(--foreground)]">₹{inv.total}</span>
                <StatusBadge tone={inv.paymentStatus === "Paid" ? "success" : "warning"} size="sm">
                  {inv.paymentStatus}
                </StatusBadge>
              </div>
            </div>
          ))}
          {allInvoices.length === 0 && (
            <p className="text-center py-4 text-xs text-[color:var(--muted)]">No invoices generated yet for this franchise.</p>
          )}
        </div>
      </Card>

      {/* 2.4 MONTHLY REVENUE & SALES REPORT */}
      <MonthlySalesReportSection isAdmin={false} />

      {/* 2.5 MONTHLY PROFIT & LOSS REPORT */}
      <ProfitLossSection isAdmin={false} />

      {/* 3. OPERATIONAL WORKBENCH (SAMPLES & NETWORK) */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-base">Recent Specimen Collections</h3>
                <p className="text-xs text-[color:var(--muted)]">Track status of specimens processed for this franchise.</p>
              </div>
              <Link href="/samples">
                <Button size="sm" variant="ghost">View All Samples →</Button>
              </Link>
            </div>
            <div className="space-y-2.5">
              {allSamples.slice(0, 5).map((s) => (
                <div key={s.id} className="p-3 rounded-xl border border-[color:var(--line)] bg-slate-50 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-[#176b87]">{s.accession}</span>
                    <p className="text-[11px] text-[color:var(--muted)] mt-0.5">{s.sampleType || "Blood"} · {s.priority || "Routine"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge tone={s.status === "Completed" ? "success" : s.status === "Processing" ? "warning" : "neutral"} size="sm">
                      {s.status}
                    </StatusBadge>
                    <Link href={`/samples/${s.id}`}>
                      <Button size="sm" variant="outline">View</Button>
                    </Link>
                  </div>
                </div>
              ))}
              {allSamples.length === 0 && (
                <p className="text-center py-6 text-xs text-[color:var(--muted)]">No samples collected yet.</p>
              )}
            </div>
          </Card>

          {/* Clinical Staff & Doctor Directory */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">Associated Doctors ({allDoctors.length})</h3>
                <Link href="/doctors">
                  <Button size="sm" variant="ghost">Manage →</Button>
                </Link>
              </div>
              <div className="space-y-2 text-xs">
                {allDoctors.slice(0, 3).map(d => (
                  <div key={d.id} className="p-2.5 rounded-lg border border-[color:var(--line)] bg-slate-50 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[color:var(--foreground)]">{d.name}</p>
                      <p className="text-[10px] text-[color:var(--muted)]">{d.specialty}</p>
                    </div>
                    <span className="text-[11px] text-[color:var(--muted)] font-mono">{d.phone}</span>
                  </div>
                ))}
                {allDoctors.length === 0 && (
                  <p className="text-center py-3 text-xs text-[color:var(--muted)]">No doctors linked yet.</p>
                )}
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">Franchise Staff ({allStaff.length})</h3>
                <Link href="/technicians">
                  <Button size="sm" variant="ghost">Manage →</Button>
                </Link>
              </div>
              <div className="space-y-2 text-xs">
                {allStaff.slice(0, 3).map(u => (
                  <div key={u.id} className="p-2.5 rounded-lg border border-[color:var(--line)] bg-slate-50 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-[color:var(--foreground)]">{u.name}</p>
                      <p className="text-[10px] text-[#176b87]">{u.role}</p>
                    </div>
                    <StatusBadge tone={u.active ? "success" : "neutral"} size="sm">
                      {u.active ? "Active" : "Inactive"}
                    </StatusBadge>
                  </div>
                ))}
                {allStaff.length === 0 && (
                  <p className="text-center py-3 text-xs text-[color:var(--muted)]">No staff accounts created yet.</p>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Right Sidebar Details */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Franchise Profile</h3>
              <span className="font-mono text-xs font-semibold text-[#176b87]">{selectedFranchise?.code}</span>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-[color:var(--line)]">
                <span className="text-[color:var(--muted)]">Owner / In-charge</span>
                <span className="font-medium">{selectedFranchise?.ownerName || "—"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[color:var(--line)]">
                <span className="text-[color:var(--muted)]">Location</span>
                <span className="font-medium">{selectedFranchise?.city}, {selectedFranchise?.state}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[color:var(--line)]">
                <span className="text-[color:var(--muted)]">Phone</span>
                <span className="font-medium">{selectedFranchise?.phone || "—"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[color:var(--line)]">
                <span className="text-[color:var(--muted)]">Official Email</span>
                <span className="font-medium font-mono text-[11px]">{selectedFranchise?.email || "—"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[color:var(--line)]">
                <span className="text-[color:var(--muted)]">Revenue Share</span>
                <span className="font-bold text-emerald-700">{revenueShareRate}% Payout</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[color:var(--muted)]">Status</span>
                <StatusBadge tone="success" size="sm">Active</StatusBadge>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Quick Module Actions</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Link href="/patients" className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 hover:bg-[#e8f4f7] text-center font-medium transition">
                Patients Directory
              </Link>
              <Link href="/reports" className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 hover:bg-[#e8f4f7] text-center font-medium transition">
                Diagnostic Reports
              </Link>
              <Link href="/results" className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 hover:bg-[#e8f4f7] text-center font-medium transition">
                Test Results
              </Link>
              <Link href="/billing" className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 hover:bg-[#e8f4f7] text-center font-medium transition">
                Invoices & Billing
              </Link>
              <Link href="/doctors" className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 hover:bg-[#e8f4f7] text-center font-medium transition">
                Doctor Network
              </Link>
              <Link href="/inventory" className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 hover:bg-[#e8f4f7] text-center font-medium transition">
                Stock & Items
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. TECHNICIAN DASHBOARD
// ==========================================
function TechnicianDashboard() {
  const patientCount = useListCount("patients", "patients");
  const recentPatients = useRecentRows<Patient>("patients", "patients", 5);
  const billing = useBillingSummary();
  const recentInvoices = useRecentRows<Invoice>("billing", "billing", 4);
  const reportCount = useListCount("reports", "reports");
  const recentReports = useRecentRows<Report>("reports", "reports", 4);

  /*
  // PREVIOUS SAMPLE ACCESSIONING LOGIC (Commented out for Technician role as requested; can be re-enabled here)
  const samples = useSamples();
  const pending = usePendingWork();
  const instruments = useInstruments();
  const allSamples = samples.data ?? [];
  const statCount = allSamples.filter((s) => s.priority === "STAT").length;
  const urgentCount = allSamples.filter((s) => s.priority === "Urgent").length;
  const processingCount = allSamples.filter((s) => s.status === "Processing" || s.status === "Received").length;
  const completedToday = allSamples.filter((s) => s.status === "Completed").length;
  const onlineInstruments = (instruments.data ?? []).filter((i) => i.status === "Online").length;

  const sampleCols = useMemo(() => {
    const h = createColumnHelper<Sample>();
    return [
      h.accessor("accession", { 
        header: "Accession ID", 
        cell: ({ getValue }) => <span className="font-mono font-semibold text-xs text-[color:var(--brand-600)]">{getValue()}</span> 
      }),
      h.accessor("sampleType", { header: "Specimen", cell: ({ getValue }) => <span>{getValue() || "Blood"}</span> }),
      h.accessor("patientId", { header: "Patient", cell: ({ getValue }) => <span className="text-xs text-[color:var(--muted)]">{getValue()}</span> }),
      h.accessor("priority", { 
        header: "Priority", 
        cell: ({ getValue }) => <StatusBadge tone={getValue() === "STAT" ? "danger" : getValue() === "Urgent" ? "warning" : "neutral"} size="sm">{getValue() || "Routine"}</StatusBadge> 
      }),
      h.accessor("status", { 
        header: "Status", 
        cell: ({ getValue }) => <StatusBadge tone={getValue() === "Completed" ? "success" : getValue() === "Processing" ? "warning" : "neutral"} size="sm">{getValue()}</StatusBadge> 
      }),
      h.display({
        id: "action",
        header: "",
        cell: ({ row }) => (
          <Link href={`/samples/${row.original.id}`}>
            <Button size="sm" variant="outline">Process</Button>
          </Link>
        )
      })
    ];
  }, []);
  */

  const allPatients = recentPatients.rows;
  const allInvoices = recentInvoices.rows;
  const allReports = recentReports.rows;

  const totalBilled = billing.data?.all ?? 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Technician Laboratory Operations"
        title="Patient Registration, Billing & Diagnostic Reporting"
        description="Streamlined workflow: Register franchise patients, generate billing with business source tracking, and process diagnostic reports."
        action={
          <div className="flex items-center gap-2">
            <Link href="/billing/new">
              <Button variant="outline" leftIcon={<IndianRupee size={16} />}>Create Invoice</Button>
            </Link>
            <Link href="/patients/new">
              <Button variant="primary" leftIcon={<UserPlus size={16} />}>Register Patient</Button>
            </Link>
          </div>
        }
      />

      <Grid4>
        <KPICard label="My Patients" value={patientCount.count} icon={Users} iconTone="info" supportingText="Registered in franchise" />
        <KPICard label="Invoices Raised" value={billing.data?.count ?? 0} icon={IndianRupee} iconTone="success" supportingText={`₹${(totalBilled / 1000).toFixed(1)}k collected`} />
        <KPICard label="Diagnostic Reports" value={reportCount.count} icon={FileCheck2} iconTone="info" supportingText="Patient reports filed" />
        {/* <KPICard label="Active Tests" value={allTests.length} icon={FlaskConical} iconTone="warning" supportingText="Catalog tests active" /> */}
      </Grid4>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Recent Patients & Billing Queue */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-base">Recent Patient Registrations</h3>
                <p className="text-xs text-[color:var(--muted)]">Patients registered under your active franchise.</p>
              </div>
              <Link href="/patients">
                <Button size="sm" variant="ghost">View Directory →</Button>
              </Link>
            </div>
            <div className="space-y-2.5">
              {allPatients.slice(0, 5).map((p) => (
                <div key={p.id} className="p-3.5 rounded-xl border border-[color:var(--line)] bg-slate-50 flex items-center justify-between text-xs hover:bg-slate-100/80 transition">
                  <div className="flex items-center gap-3">
                    <div className="grid size-8 place-items-center rounded-lg bg-blue-100 text-blue-700 font-bold text-xs">
                      {p.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-[color:var(--foreground)]">{p.name}</p>
                      <p className="text-[11px] text-[color:var(--muted)]">
                        {p.patientCode || p.id} · {p.age ? `${p.age} yrs` : "Age —"} · {p.phone || "No phone"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/billing/new?patientId=${p.id}${p.referringDoctorId ? `&doctorId=${encodeURIComponent(p.referringDoctorId)}` : ""}${p.franchiseId ? `&franchiseId=${encodeURIComponent(p.franchiseId)}` : ""}`}>
                      <Button size="sm" variant="outline" leftIcon={<IndianRupee size={12} />}>Bill Patient</Button>
                    </Link>
                    <Link href={`/patients/${p.id}`}>
                      <Button size="sm" variant="ghost">Details</Button>
                    </Link>
                  </div>
                </div>
              ))}
              {allPatients.length === 0 && (
                <div className="text-center py-6 text-xs text-[color:var(--muted)]">
                  No patients registered under this franchise yet.
                </div>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-base">Laboratory Department Testing Benches</h3>
                <p className="text-xs text-[color:var(--muted)]">Direct access to specialized testing workstations.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link href="/hematology" className="p-3.5 rounded-xl border border-[color:var(--line)] bg-slate-50 hover:bg-white hover:border-[#176b87] transition group">
                <Droplets size={22} className="text-rose-500 mb-2 group-hover:scale-110 transition" />
                <p className="font-bold text-sm text-[color:var(--foreground)]">Hematology</p>
                <p className="text-[11px] text-[color:var(--muted)] mt-0.5">CBC & Blood cells</p>
              </Link>
              <Link href="/biochemistry" className="p-3.5 rounded-xl border border-[color:var(--line)] bg-slate-50 hover:bg-white hover:border-[#176b87] transition group">
                <FlaskConical size={22} className="text-blue-500 mb-2 group-hover:scale-110 transition" />
                <p className="font-bold text-sm text-[color:var(--foreground)]">Biochemistry</p>
                <p className="text-[11px] text-[color:var(--muted)] mt-0.5">LFT, KFT, Lipids</p>
              </Link>
              <Link href="/urine-analysis" className="p-3.5 rounded-xl border border-[color:var(--line)] bg-slate-50 hover:bg-white hover:border-[#176b87] transition group">
                <Activity size={22} className="text-amber-500 mb-2 group-hover:scale-110 transition" />
                <p className="font-bold text-sm text-[color:var(--foreground)]">Urine Analysis</p>
                <p className="text-[11px] text-[color:var(--muted)] mt-0.5">Microscopy & strips</p>
              </Link>
              <Link href="/electrolytes" className="p-3.5 rounded-xl border border-[color:var(--line)] bg-slate-50 hover:bg-white hover:border-[#176b87] transition group">
                <Gauge size={22} className="text-emerald-500 mb-2 group-hover:scale-110 transition" />
                <p className="font-bold text-sm text-[color:var(--foreground)]">Electrolytes</p>
                <p className="text-[11px] text-[color:var(--muted)] mt-0.5">Na, K, Cl, Ca, Mg</p>
              </Link>
            </div>
          </Card>
        </div>

        {/* Right Column: Billing & Reports Workflow */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Recent Billing & Invoices</h3>
              <Link href="/billing" className="text-xs font-semibold text-[#176b87] hover:underline">
                View All ({billing.data?.count ?? 0}) →
              </Link>
            </div>
            <div className="space-y-2.5 text-xs">
              {allInvoices.slice(0, 4).map((inv) => (
                <div key={inv.id} className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 flex items-center justify-between">
                  <div>
                    <p className="font-bold font-mono text-[color:var(--foreground)]">{inv.billNumber}</p>
                    <p className="text-[11px] text-[color:var(--muted)]">{inv.patientId} · {inv.doctorId || "Direct"}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-700">₹{inv.total}</p>
                    <StatusBadge tone={inv.paymentStatus === "Paid" ? "success" : "warning"} size="sm">{inv.paymentStatus}</StatusBadge>
                  </div>
                </div>
              ))}
              {allInvoices.length === 0 && (
                <p className="text-center py-4 text-xs text-[color:var(--muted)]">No invoices issued yet.</p>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Diagnostic Reports</h3>
              <Link href="/reports" className="text-xs font-semibold text-[#176b87] hover:underline">
                Reports →
              </Link>
            </div>
            <div className="space-y-2.5 text-xs">
              {allReports.slice(0, 4).map((r) => (
                <div key={r.id} className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[color:var(--foreground)]">{r.reportNumber}</p>
                    <p className="text-[10px] text-[color:var(--muted)]">Patient: {r.patientId}</p>
                  </div>
                  <Link href={`/reports/${r.id}`}>
                    <Button size="sm" variant="outline">View</Button>
                  </Link>
                </div>
              ))}
              {allReports.length === 0 && (
                <p className="text-center py-4 text-xs text-[color:var(--muted)]">No reports created yet.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. PATHOLOGIST DASHBOARD
// ==========================================
function PathologistDashboard() {
  const queueTable = useServerTableState(6);
  const pendingQueue = usePagedList<Report>("reports", "reports", { ...queueTable.params, status: "Pending Review,Draft" });
  const approvedReports = useListCount("reports", "reports", { status: "Approved" });
  const critical = useCriticalResults();
  const turnaround = useTurnaround();

  const pendingReview = pendingQueue.data?.meta.total ?? 0;
  const approvedCount = approvedReports.count;
  const criticalCount = critical.data?.length ?? 0;

  const reportCols = useMemo(() => {
    const h = createColumnHelper<Report>();
    return [
      h.accessor("reportNumber", {
        header: "Report ID",
        cell: ({ getValue }) => <span className="font-mono text-xs font-semibold text-[color:var(--brand-600)]">{getValue()}</span>
      }),
      h.accessor("patientId", { header: "Patient", cell: ({ getValue }) => <span className="font-medium text-xs">{getValue()}</span> }),
      h.accessor("department", { header: "Department", cell: ({ getValue }) => <span className="text-xs text-[color:var(--muted)]">{getValue() || "General"}</span> }),
      h.accessor("priority", {
        header: "Priority",
        cell: ({ getValue }) => <StatusBadge tone={getValue() === "Urgent" ? "warning" : "neutral"} size="sm">{getValue() || "Routine"}</StatusBadge>
      }),
      h.accessor("status", {
        header: "Review Status",
        cell: ({ getValue }) => <StatusBadge tone={getValue() === "Approved" ? "success" : "warning"} size="sm">{getValue()}</StatusBadge>
      }),
      h.display({
        id: "action",
        header: "",
        cell: ({ row }) => (
          <Link href={`/reports/${row.original.id}`}>
            <Button size="sm" variant="primary" leftIcon={<FileSignature size={13} />}>
              Sign Off
            </Button>
          </Link>
        )
      })
    ];
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Pathologist Clinical Workspace"
        title="Diagnostic Report Sign-Off & Review"
        description="Verify analyzer findings, interpret abnormal results, and authorize diagnostic reports."
        action={
          <div className="flex items-center gap-2">
            <Link href="/quality-control">
              <Button variant="outline" leftIcon={<ShieldCheck size={16} />}>QC Dashboard</Button>
            </Link>
            <Link href="/reports">
              <Button variant="primary" leftIcon={<FileCheck2 size={16} />}>Open Reports Workflow</Button>
            </Link>
          </div>
        }
      />

      <Grid4>
        <KPICard label="Pending Sign-Off" value={pendingReview} icon={Clock3} iconTone="warning" supportingText="Awaiting clinical review" />
        <KPICard label="Critical Flags" value={criticalCount} icon={AlertTriangle} iconTone="danger" supportingText="Immediate review needed" />
        <KPICard label="Approved Today" value={approvedCount} icon={CheckCircle2} iconTone="success" supportingText="Dispatched to patients" />
        <KPICard label="Average TAT" value="2.8h" icon={Activity} iconTone="info" supportingText="All lab departments" />
      </Grid4>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card padding={false} className="overflow-hidden">
            <div className="p-5 border-b border-[color:var(--line)] flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-base">Pending Clinical Authorization Queue</h3>
                <p className="text-xs text-[color:var(--muted)]">Reports requiring pathologist signature.</p>
              </div>
              <Link href="/reports">
                <Button size="sm" variant="ghost">View All Reports →</Button>
              </Link>
            </div>
            <DataTable
              columns={reportCols}
              data={pendingQueue.data?.rows}
              isLoading={pendingQueue.isLoading}
              pageSize={queueTable.pageSize}
              searchable
              searchPlaceholder="Filter reports..."
              serverPagination={{
                pageIndex: queueTable.pageIndex,
                total: pendingReview,
                onPageChange: queueTable.setPageIndex,
                search: queueTable.search,
                onSearchChange: queueTable.setSearch,
              }}
            />
          </Card>
        </div>

        <div className="space-y-6">
          {critical.data && critical.data.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 text-[color:var(--danger)] mb-3">
                <AlertTriangle size={18} />
                <h3 className="font-semibold text-sm">Critical Patient Alerts</h3>
              </div>
              <div className="space-y-3">
                {critical.data.map((c) => (
                  <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs" key={c.id}>
                    <p className="font-bold text-red-900">{c.patient}</p>
                    <p className="text-red-700 mt-0.5">{c.test}: <span className="font-bold font-mono">{c.result}</span></p>
                    <p className="text-[10px] text-red-600/80 mt-1">Ref: {c.criticalValue}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <h3 className="font-semibold text-sm mb-4">Department TAT Compliance</h3>
            {(turnaround.data ?? []).map((item) => (
              <div className="mt-3 flex items-center justify-between text-sm" key={item.label}>
                <span className="text-[color:var(--foreground)]">{item.label}</span>
                <StatusBadge tone="success">{item.value} hrs</StatusBadge>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. DOCTOR DASHBOARD
// ==========================================
function DoctorDashboard() {
  const reportCount = useListCount("reports", "reports");
  const recentReports = useRecentRows<Report>("reports", "reports", 4);
  const upcomingVisits = useListCount("appointments", "appointments", { status: "Upcoming" });
  const completedVisits = useListCount("appointments", "appointments", { status: "Completed" });
  const recentAppointments = useRecentRows<Appointment>("appointments", "appointments", 4);
  const recentInvoices = useRecentRows<Invoice>("billing", "billing", 3);
  const patientCount = useListCount("patients", "patients");

  const allReports = recentReports.rows;
  const allAppointments = recentAppointments.rows;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Clinical Referrals & Consultations"
        title="Doctor Clinical Workspace"
        description="Access patient laboratory records, track test findings, and coordinate diagnostic consultations."
        action={
          <div className="flex items-center gap-2">
            <Link href="/appointments">
              <Button variant="outline" leftIcon={<CalendarDays size={16} />}>Appointments</Button>
            </Link>
            <Link href="/patients/new">
              <Button variant="primary" leftIcon={<Plus size={16} />}>Register Patient</Button>
            </Link>
          </div>
        }
      />

      <Grid4>
        <KPICard label="My Patients" value={patientCount.count} icon={Users} iconTone="info" supportingText="Registered cases" />
        <KPICard label="Upcoming Visits" value={upcomingVisits.count} icon={CalendarDays} iconTone="warning" supportingText="Scheduled today" />
        <KPICard label="Diagnostic Reports" value={reportCount.count} icon={FileCheck2} iconTone="success" supportingText="Available for review" />
        <KPICard label="Consultations Done" value={completedVisits.count} icon={Stethoscope} iconTone="info" supportingText="Past consultations" />
      </Grid4>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-base">Upcoming Appointments</h3>
                <p className="text-xs text-[color:var(--muted)]">Patient clinical visits and consultations.</p>
              </div>
              <Link href="/appointments">
                <Button size="sm" variant="ghost">View Calendar →</Button>
              </Link>
            </div>
            <div className="space-y-3">
              {allAppointments.slice(0, 4).map((a) => (
                <div key={a.id} className="p-3.5 rounded-xl border border-[color:var(--line)] bg-slate-50 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[color:var(--foreground)]">{a.patientId}</p>
                    <p className="text-[11px] text-[color:var(--muted)] mt-0.5">{a.date} · {a.time} ({a.type})</p>
                  </div>
                  <StatusBadge tone={a.status === "Upcoming" ? "warning" : "success"} size="sm">{a.status}</StatusBadge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Verified Diagnostic Reports</h3>
              <Link href="/reports" className="text-xs font-semibold text-[#176b87] hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {allReports.slice(0, 4).map((r) => (
                <div key={r.id} className="p-3 rounded-lg border border-[color:var(--line)] bg-slate-50 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[color:var(--foreground)]">{r.reportNumber}</p>
                    <p className="text-[10px] text-[color:var(--muted)]">Patient: {r.patientId}</p>
                  </div>
                  <Link href={`/reports/${r.id}`}>
                    <Button size="sm" variant="outline">View Report</Button>
                  </Link>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Recent Invoices & Billing</h3>
              <Link href="/billing" className="text-xs font-semibold text-[#176b87] hover:underline">
                Billing →
              </Link>
            </div>
            <div className="space-y-2 text-xs">
              {recentInvoices.rows.map((inv) => (
                <div key={inv.id} className="flex justify-between items-center py-2 border-b border-[color:var(--line)] last:border-b-0">
                  <div>
                    <p className="font-semibold">{inv.billNumber}</p>
                    <p className="text-[10px] text-[color:var(--muted)]">{inv.patientId}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold font-mono">₹{inv.total}</p>
                    <StatusBadge tone={inv.paymentStatus === "Paid" ? "success" : "warning"} size="sm">{inv.paymentStatus}</StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ROOT DASHBOARD ROUTER BY ROLE
// ==========================================
export default function DashboardPage() {
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    const s = authService.getSession();
    if (s?.role) {
      setRole(s.role);
    } else {
      setRole("Admin");
    }
  }, []);

  if (!role) {
    return (
      <div className="grid min-h-[400px] place-items-center text-sm text-[color:var(--muted)]">
        Loading dashboard workspace…
      </div>
    );
  }

  const normalized = role === "Administrator" ? "Admin" : role;

  switch (normalized) {
    case "Technician":
      return <TechnicianDashboard />;
    case "Pathologist":
      return <PathologistDashboard />;
    case "Doctor":
      return <DoctorDashboard />;
    case "Franchise":
      return <FranchiseDashboard />;
    case "Admin":
    default:
      return <AdminDashboard />;
  }
}
