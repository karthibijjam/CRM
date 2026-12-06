import React from 'react';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Lock,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  BusinessId,
  BusinessUnit,
  LeadItem,
  ModuleId,
  PaymentRecord,
  RoleDefinition,
  TaskItem,
} from '../../types/crm';
import { BusinessAvatar } from '../BusinessAvatar';

interface ExecutiveOverviewProps {
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  activeRole: RoleDefinition;
  tasks: TaskItem[];
  leads: LeadItem[];
  payments: PaymentRecord[];
  onSelectBusiness: (id: BusinessId) => void;
  onSelectModule: (id: ModuleId) => void;
}

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  businesses,
  activeBusiness,
  activeRole,
  tasks,
  leads,
  payments,
  onSelectBusiness,
  onSelectModule,
}) => {
  const scopedTasks =
    activeBusiness.id === 'all'
      ? tasks
      : tasks.filter((t) => t.businessId === activeBusiness.id);
  const scopedLeads =
    activeBusiness.id === 'all'
      ? leads
      : leads.filter((l) => l.businessId === activeBusiness.id);
  const scopedPayments =
    activeBusiness.id === 'all'
      ? payments
      : payments.filter((p) => p.businessId === activeBusiness.id);

  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const isPortfolio = activeBusiness.id === 'all';

  const displayRevenue = isPortfolio
    ? operatingCompanies.reduce((sum, b) => sum + b.monthlyRevenue, 0)
    : activeBusiness.monthlyRevenue;
  const displayExpense = isPortfolio
    ? operatingCompanies.reduce((sum, b) => sum + b.monthlyExpense, 0)
    : activeBusiness.monthlyExpense;
  const displayHeadcount = isPortfolio
    ? operatingCompanies.reduce((sum, b) => sum + b.headcount, 0)
    : activeBusiness.headcount;
  const displayLeads = isPortfolio ? leads.length : scopedLeads.length;
  const displayPayments = isPortfolio
    ? payments.reduce((sum, p) => sum + p.amount, 0)
    : scopedPayments.reduce((sum, p) => sum + p.amount, 0);

  const netProfit = displayRevenue - displayExpense;
  const grossMarginPct =
    displayRevenue > 0
      ? Number((((displayRevenue - displayExpense) / displayRevenue) * 100).toFixed(1))
      : 0;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <BusinessAvatar business={activeBusiness} size="md" />
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              {activeBusiness.name}
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">{activeBusiness.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700">
            Period: {new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })} (MTD)
          </span>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5">
            Headcount: <strong className="text-slate-900">{displayHeadcount}</strong>
          </span>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Revenue */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{activeBusiness.contextLabels.revenueMetric}</span>
            <DollarSign className="h-4 w-4 text-slate-400" />
          </div>
          {activeRole.canViewFinancials ? (
            <>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {fmtCurrency(displayRevenue)}
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <ArrowUpRight className="h-3.5 w-3.5 text-emerald-600" />
                <span>Live Supabase sync</span>
              </div>
            </>
          ) : (
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <Lock className="h-4 w-4" />
              <span>Restricted to Founder / BU Head</span>
            </div>
          )}
        </div>

        {/* Net P&L */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Net Operating Profit (EBITDA)</span>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </div>
          {activeRole.canViewFinancials ? (
            <>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {fmtCurrency(netProfit)}
              </div>
              <div className="mt-1 text-xs text-slate-500 tabular-nums">
                Operating Margin: <strong className="text-slate-800">{grossMarginPct}%</strong>
              </div>
            </>
          ) : (
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <Lock className="h-4 w-4" />
              <span>P&L Masked for {activeRole.title}</span>
            </div>
          )}
        </div>

        {/* Leads */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="truncate">{activeBusiness.contextLabels.leadEntity}</span>
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {displayLeads}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
            <span>{scopedLeads.length} priority deals active</span>
            <button
              onClick={() => onSelectModule('leads')}
              className="font-medium text-indigo-600 hover:text-indigo-700"
            >
              Open →
            </button>
          </div>
        </div>

        {/* Payments */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Payments Collected (MTD)</span>
            <CreditCard className="h-4 w-4 text-slate-400" />
          </div>
          {activeRole.canViewFinancials ? (
            <>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {fmtCurrency(displayPayments)}
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                <span>{scopedPayments.length} payment records</span>
                <button
                  onClick={() => onSelectModule('payments')}
                  className="font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Ledger →
                </button>
              </div>
            </>
          ) : (
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
              <Lock className="h-4 w-4" />
              <span>Financials Restricted</span>
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Matrix OR Single-Business Context Blueprint */}
      {activeBusiness.id === 'all' ? (
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Operating Companies Portfolio Matrix
              </h2>
              <p className="text-xs text-slate-500">
                Click any business unit to switch the entire CRM into its sector-specific context
              </p>
            </div>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Business Unit</th>
                  <th className="px-4 py-3">Sector</th>
                  <th className="px-4 py-3 text-right">MTD Revenue</th>
                  <th className="px-4 py-3 text-right">Gross Margin</th>
                  <th className="px-4 py-3 text-right">Active Leads</th>
                  <th className="px-4 py-3 text-right">Team</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {operatingCompanies.map((biz) => (
                  <tr key={biz.id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <BusinessAvatar business={biz} size="sm" />
                        <div>
                          <div className="font-medium text-slate-900">{biz.name}</div>
                          <div className="text-xs text-slate-500">{biz.tagline}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${biz.badgeClass}`}
                      >
                        {biz.sector}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-900 tabular-nums">
                      {activeRole.canViewFinancials ? fmtCurrency(biz.monthlyRevenue) : '•••'}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-700 tabular-nums">
                      {activeRole.canViewFinancials ? `${biz.grossMarginPct}%` : '•••'}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-700 tabular-nums">
                      {leads.filter((l) => l.businessId === biz.id).length}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-700 tabular-nums">
                      {biz.headcount}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => onSelectBusiness(biz.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      >
                        Enter Context →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Active Module Adaptation ({activeBusiness.sector} Blueprint)
              </h2>
              <p className="text-xs text-slate-500">
                Shared CRM architecture automatically tailored for {activeBusiness.name}
              </p>
            </div>
            <button
              onClick={() => onSelectBusiness('all')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              ← Back to Group Portfolio
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Product Data Vault
              </div>
              <div className="mt-1 text-xs font-medium text-slate-800">
                {activeBusiness.contextLabels.productEntity}
              </div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                GTM Strategy Focus
              </div>
              <div className="mt-1 text-xs font-medium text-slate-800">
                {activeBusiness.contextLabels.gtmFocus}
              </div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Digital Marketing
              </div>
              <div className="mt-1 text-xs font-medium text-slate-800">
                {activeBusiness.contextLabels.marketingChannel}
              </div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Leads & Pipeline
              </div>
              <div className="mt-1 text-xs font-medium text-slate-800">
                {activeBusiness.contextLabels.leadEntity}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Split: My Day & Priority Tasks + Recent Payments */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Tasks */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Today&apos;s Execution & Delegated Tasks
              </h3>
              <p className="text-xs text-slate-500">
                Priority actions across {activeBusiness.shortName}
              </p>
            </div>
            <button
              onClick={() => onSelectModule('my_day')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Plan Day →
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {scopedTasks.slice(0, 4).map((task) => (
              <div key={task.id} className="flex items-start justify-between gap-3 px-5 py-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      task.status === 'Done' ? 'text-emerald-500' : 'text-slate-300'
                    }`}
                  />
                  <div>
                    <div className="text-xs font-medium text-slate-900">{task.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{task.assignee}</span>
                      <span>·</span>
                      <span>{task.dueTime}</span>
                    </div>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    task.priority === 'P0'
                      ? 'bg-rose-50 text-rose-700'
                      : task.priority === 'P1'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {task.priority}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Payments Snapshot */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Recent Payments & Settlements
              </h3>
              <p className="text-xs text-slate-500">
                Real-time cashflow tracking per business
              </p>
            </div>
            {activeRole.canViewFinancials && (
              <button
                onClick={() => onSelectModule('payments')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                All Payments →
              </button>
            )}
          </div>
          {activeRole.canViewFinancials ? (
            <div className="divide-y divide-slate-100">
              {scopedPayments.map((pay) => (
                <div key={pay.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <div className="text-xs font-medium text-slate-900">{pay.customer}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {pay.reference} · {pay.method}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-semibold text-slate-900 tabular-nums">
                      {fmtCurrency(pay.amount)}
                    </div>
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${
                        pay.status === 'Settled'
                          ? 'bg-emerald-50 text-emerald-700'
                          : pay.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {pay.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-xs text-slate-400">
              <Lock className="mb-2 h-5 w-5" />
              <p>Payment ledger is hidden for {activeRole.title}.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
