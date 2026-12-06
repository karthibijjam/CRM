import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  Check,
  History,
  ImagePlus,
  Lock,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sliders,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BusinessAvatar } from '../BusinessAvatar';
import { NAV_ITEMS } from '../../config/navigation';
import {
  AuditLogEntry,
  BusinessId,
  BusinessSector,
  BusinessUnit,
  ModuleId,
  RoleDefinition,
  RoleId,
  TeamNode,
} from '../../types/crm';

interface AdminPanelViewProps {
  businesses: BusinessUnit[];
  roles: RoleDefinition[];
  team: TeamNode[];
  auditLogs: AuditLogEntry[];
  activeRole: RoleDefinition;
  onAddBusiness: (biz: BusinessUnit) => void;
  onUpdateBusiness: (biz: BusinessUnit) => void;
  onAddUser: (user: TeamNode) => void;
  onUpdateUser: (user: TeamNode) => void;
  onDeleteUser: (userId: string) => void;
  onToggleRoleModule: (roleId: RoleId, moduleId: ModuleId) => void;
  onToggleRoleFlag: (
    roleId: RoleId,
    flag: 'canViewFinancials' | 'canDelegateTasks' | 'canSwitchAllBusinesses'
  ) => void;
  onLogAction: (action: string, target: string) => void;
}

type AdminTab = 'startups' | 'users' | 'rbac' | 'system';

const DEFAULT_BUSINESS_STYLE = {
  badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  dotClass: 'bg-slate-600',
};

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  businesses,
  roles,
  team,
  auditLogs,
  activeRole,
  onAddBusiness,
  onUpdateBusiness,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onToggleRoleModule,
  onToggleRoleFlag,
  onLogAction,
}) => {
  const navigate = useNavigate();
  const { adminTab } = useParams<{ adminTab?: string }>();
  const validTabs: AdminTab[] = ['startups', 'users', 'rbac', 'system'];
  const tab: AdminTab = validTabs.includes(adminTab as AdminTab)
    ? (adminTab as AdminTab)
    : 'startups';
  const setTab = (nextTab: AdminTab) => navigate(`/admin/${nextTab}`);

  const [userSearch, setUserSearch] = useState('');
  const [userBizFilter, setUserBizFilter] = useState<string>('all');

  // Modals
  const [startupModalOpen, setStartupModalOpen] = useState(false);
  const [editingStartup, setEditingStartup] = useState<BusinessUnit | null>(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<TeamNode | null>(null);

  // Startup Form State
  const [sName, setSName] = useState('');
  const [sShort, setSShort] = useState('');
  const [sSector, setSSector] = useState<BusinessSector>('B2B SaaS');
  const [sTagline, setSTagline] = useState('');
  const [sLogoUrl, setSLogoUrl] = useState('');
  const [sStatus, setSStatus] = useState<'Active' | 'Incubating' | 'Paused'>('Active');
  const [sLeadCtx, setSLeadCtx] = useState('Enterprise & Mid-Market Leads');
  const [sProdCtx, setSProdCtx] = useState('Core Product SKUs & Tiers');

  // User Form State
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('');
  const [uRoleTitle, setURoleTitle] = useState('');
  const [uRoleId, setURoleId] = useState<RoleId>('bu_head');
  const [uBizId, setUBizId] = useState<BusinessId>('all');
  const [uBizIds, setUBizIds] = useState<BusinessId[]>(['all']);
  const [uReportsTo, setUReportsTo] = useState<string>('');

  // System settings local state
  const [currency, setCurrency] = useState('INR (₹)');
  const [fiscalStart, setFiscalStart] = useState('April');
  const [autoConsolidate, setAutoConsolidate] = useState(true);

  if (activeRole.id !== 'founder' && activeRole.id !== 'co_founder') {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-20 text-center">
        <Lock className="mb-3 h-7 w-7 text-slate-300" />
        <h2 className="text-base font-semibold text-slate-900">Admin Control Plane Only</h2>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          The Admin Control Panel is restricted to Founder &amp; Co-Founder / Business Owner roles.
        </p>
      </div>
    );
  }

  const operatingCompanies = businesses.filter((b) => b.id !== 'all');

  const openNewStartup = () => {
    setEditingStartup(null);
    setSName('');
    setSShort('');
    setSSector('B2B SaaS');
    setSTagline('');
    setSLogoUrl('');
    setSStatus('Active');
    setSLeadCtx('Enterprise & Mid-Market Leads');
    setSProdCtx('Core Product SKUs & Tiers');
    setStartupModalOpen(true);
  };

  const openEditStartup = (biz: BusinessUnit) => {
    setEditingStartup(biz);
    setSName(biz.name ?? '');
    setSShort(biz.shortName ?? '');
    setSSector(biz.sector ?? 'B2B SaaS');
    setSTagline(biz.tagline ?? '');
    setSLogoUrl(biz.logoUrl ?? '');
    setSStatus(biz.status ?? 'Active');
    setSLeadCtx(biz.contextLabels?.leadEntity ?? 'Enterprise & Mid-Market Leads');
    setSProdCtx(biz.contextLabels?.productEntity ?? 'Core Product SKUs & Tiers');
    setStartupModalOpen(true);
  };

  const handleSaveStartup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;

    if (editingStartup) {
      const updated: BusinessUnit = {
        ...editingStartup,
        name: sName.trim(),
        shortName: sShort.trim() || sName.trim().split(' ')[0],
        sector: sSector,
        tagline: sTagline.trim() || `${sSector} Operating Company`,
        status: sStatus,
        logoUrl: sLogoUrl.trim() || undefined,
        contextLabels: {
          ...editingStartup.contextLabels,
          leadEntity: sLeadCtx,
          productEntity: sProdCtx,
        },
      };
      onUpdateBusiness(updated);
      onLogAction('Updated startup config', updated.name);
    } else {
      const newId = sName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 18);
      const created: BusinessUnit = {
        id: `${newId}-${Date.now().toString().slice(-3)}`,
        name: sName.trim(),
        shortName: sShort.trim() || sName.trim().split(' ')[0],
        sector: sSector,
        tagline: sTagline.trim() || `${sSector} Operating Company`,
        status: sStatus,
        enabledModules: NAV_ITEMS.map((m) => m.id).filter((id) => id !== 'admin'),
        logoUrl: sLogoUrl.trim() || undefined,
        badgeClass: DEFAULT_BUSINESS_STYLE.badgeClass,
        dotClass: DEFAULT_BUSINESS_STYLE.dotClass,
        headcount: 1,
        monthlyRevenue: 0,
        monthlyExpense: 0,
        grossMarginPct: 0,
        activeLeads: 0,
        paymentsCollectedMTD: 0,
        contextLabels: {
          leadEntity: sLeadCtx,
          productEntity: sProdCtx,
          gtmFocus: 'Initial Market Validation & Launch',
          marketingChannel: 'Organic, Paid & Outbound',
          revenueMetric: 'Monthly Recurring & Direct Revenue',
        },
      };
      onAddBusiness(created);
      onLogAction('Created new startup', created.name);
    }
    setStartupModalOpen(false);
  };

  const openNewUser = () => {
    setEditingUser(null);
    setUName('');
    setUEmail('');
    setUPassword('');
    setURoleTitle('');
    setURoleId('bu_head');
    const defaultIds = operatingCompanies[0]?.id ? [operatingCompanies[0].id] : ['all'];
    setUBizId(defaultIds[0]);
    setUBizIds(defaultIds);
    setUReportsTo(team[0]?.id ?? '');
    setUserModalOpen(true);
  };

  const openEditUser = (u: TeamNode) => {
    setEditingUser(u);
    setUName(u.name);
    setUEmail(u.email);
    setUPassword('');
    setURoleTitle(u.roleTitle);
    setURoleId(u.roleId);
    const existingIds =
      u.businessIds && u.businessIds.length > 0 ? u.businessIds : [u.businessId];
    setUBizId(u.businessId);
    setUBizIds(existingIds);
    setUReportsTo(u.reportsTo ?? team[0]?.id ?? '');
    setUserModalOpen(true);
  };

  const toggleUserBizAccess = (bizId: BusinessId) => {
    if (bizId === 'all') {
      setUBizIds(['all']);
      setUBizId('all');
      return;
    }
    setUBizIds((prev) => {
      const withoutAll = prev.filter((id) => id !== 'all');
      const exists = withoutAll.includes(bizId);
      const next = exists
        ? withoutAll.filter((id) => id !== bizId)
        : [...withoutAll, bizId];
      const finalIds = next.length === 0 ? ['all'] : next;
      setUBizId(finalIds.includes('all') || finalIds.length > 1 ? 'all' : finalIds[0]);
      return finalIds;
    });
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uName.trim() || !uEmail.trim()) return;
    const roleObj = roles.find((r) => r.id === uRoleId);
    const level: 1 | 2 | 3 =
      uRoleId === 'founder' || uRoleId === 'co_founder'
        ? 1
        : uRoleId === 'bu_head'
        ? 2
        : 3;

    const effectiveBizIds = uBizIds.length > 0 ? uBizIds : [uBizId];
    const primaryBizId =
      effectiveBizIds.includes('all') || effectiveBizIds.length > 1
        ? 'all'
        : effectiveBizIds[0];

    if (editingUser) {
      const updatedUser: TeamNode = {
        ...editingUser,
        name: uName.trim(),
        email: uEmail.trim().toLowerCase(),
        ...(uPassword ? { password: uPassword } : {}),
        roleTitle: uRoleTitle.trim() || roleObj?.title || editingUser.roleTitle,
        roleId: uRoleId,
        businessId: primaryBizId,
        businessIds: effectiveBizIds,
        reportsTo: uReportsTo || null,
        level,
      };
      onUpdateUser(updatedUser);
      onLogAction('Updated user', `${updatedUser.name} (${updatedUser.roleTitle})`);
    } else {
      const newUser: TeamNode = {
        id: `u-${Date.now()}`,
        name: uName.trim(),
        email: uEmail.trim().toLowerCase(),
        password: uPassword || 'welcome123',
        roleTitle: uRoleTitle.trim() || roleObj?.title || 'Team Member',
        roleId: uRoleId,
        businessId: primaryBizId,
        businessIds: effectiveBizIds,
        reportsTo: uReportsTo || team[0]?.id || null,
        level,
        activeTasks: 0,
        status: 'Active',
      };
      onAddUser(newUser);
      onLogAction('Provisioned user', `${newUser.name} (${newUser.roleTitle})`);
    }

    setUName('');
    setUEmail('');
    setUPassword('');
    setURoleTitle('');
    setEditingUser(null);
    setUserModalOpen(false);
  };

  const filteredUsers = team.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.roleTitle.toLowerCase().includes(userSearch.toLowerCase());
    const matchesBiz = userBizFilter === 'all' || u.businessId === userBizFilter;
    return matchesSearch && matchesBiz;
  });

  const editableRoles = roles.filter((r) => r.id !== 'founder');
  const governableModules = NAV_ITEMS.filter((m) => m.id !== 'admin');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-indigo-600" />
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Founder Admin Control Panel
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Centralized governance for your operating startups, team accounts, and role permissions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setTab('users');
              openNewUser();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <UserPlus className="h-3.5 w-3.5" /> Invite User
          </button>
          <button
            onClick={() => {
              setTab('startups');
              openNewStartup();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add Startup
          </button>
        </div>
      </div>

      {/* Top Admin Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Operating Startups</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {operatingCompanies.length}
          </div>
          <div className="mt-1 text-[11px] text-emerald-600">
            {operatingCompanies.filter((b) => (b.status ?? 'Active') === 'Active').length} Active
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Provisioned Users</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {team.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {team.filter((u) => u.status === 'Active').length} Active ·{' '}
            {team.filter((u) => u.status === 'Suspended').length} Suspended
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Hierarchy Roles</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {roles.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">L1 Executive → L4 Ops</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Audit Events</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {auditLogs.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Real-time governance log</div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200">
        {[
          { id: 'startups', label: 'Startups & Companies', icon: Building2 },
          { id: 'users', label: 'Users & Access', icon: Users },
          { id: 'rbac', label: 'Roles & RBAC Matrix', icon: ShieldCheck },
          { id: 'system', label: 'System & Audit Logs', icon: Sliders },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as AdminTab)}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: STARTUPS & COMPANIES */}
      {tab === 'startups' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {operatingCompanies.map((biz) => {
            const assignedCount = team.filter((u) => u.businessId === biz.id).length;
            const status = biz.status ?? 'Active';
            return (
              <div
                key={biz.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <BusinessAvatar business={biz} size="md" />
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">{biz.name}</h3>
                        <p className="text-xs text-slate-500">{biz.tagline}</p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : status === 'Incubating'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400">Sector</div>
                      <div className="font-medium text-slate-800">{biz.sector}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Assigned Users</div>
                      <div className="font-medium text-slate-800 tabular-nums">
                        {assignedCount} leads/reps
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Active Leads</div>
                      <div className="font-medium text-slate-800 tabular-nums">
                        {biz.activeLeads}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                    <div>
                      <span className="font-medium text-slate-700">Lead Context:</span>{' '}
                      {biz.contextLabels.leadEntity}
                    </div>
                    <div>
                      <span className="font-medium text-slate-700">Product Context:</span>{' '}
                      {biz.contextLabels.productEntity}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400">
                    ID: <code className="font-mono">{biz.id}</code>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const nextStatus =
                          status === 'Active' ? 'Paused' : 'Active';
                        onUpdateBusiness({ ...biz, status: nextStatus });
                        onLogAction(
                          `Set startup ${nextStatus}`,
                          biz.name
                        );
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      {status === 'Active' ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditStartup(biz)}
                      className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800"
                    >
                      Configure
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: USERS & ACCESS */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name, email, or role..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={userBizFilter}
                onChange={(e) => setUserBizFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none"
              >
                <option value="all">All Businesses</option>
                {operatingCompanies.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Role Level</th>
                  <th className="px-4 py-3">Assigned Startup</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const isFounder = u.roleId === 'founder';
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900">{u.name}</div>
                        <div className="text-xs text-slate-500">
                          {u.email} · {u.roleTitle}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          disabled={isFounder}
                          value={u.roleId}
                          onChange={(e) => {
                            const nextRoleId = e.target.value as RoleId;
                            onUpdateUser({
                              ...u,
                              roleId: nextRoleId,
                              level: nextRoleId === 'bu_head' ? 2 : 3,
                            });
                            onLogAction('Changed user role', `${u.name} → ${nextRoleId}`);
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 disabled:bg-slate-50 disabled:text-slate-400"
                        >
                          {roles.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.title}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {(u.businessIds && u.businessIds.length > 0
                            ? u.businessIds
                            : [u.businessId]
                          ).map((bid) => {
                            const b = businesses.find((item) => item.id === bid);
                            return (
                              <span
                                key={bid}
                                className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                              >
                                {b ? b.shortName : bid}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            u.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {!isFounder && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditUser(u)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const nextStatus =
                                  u.status === 'Active' ? 'Suspended' : 'Active';
                                onUpdateUser({ ...u, status: nextStatus });
                                onLogAction(
                                  `User ${nextStatus.toLowerCase()}`,
                                  u.name
                                );
                              }}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                            >
                              {u.status === 'Active' ? 'Suspend' : 'Reactivate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteUser(u.id);
                                onLogAction('Removed user', u.name);
                              }}
                              className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ROLES & RBAC MATRIX */}
      {tab === 'rbac' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs text-indigo-900">
            Changes made here take effect immediately. Test any role using the{' '}
            <strong>&ldquo;View as&rdquo;</strong> switcher in the top bar.
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Module / Capability</th>
                  <th className="px-4 py-3 text-center">Founder (Locked)</th>
                  {editableRoles.map((r) => (
                    <th key={r.id} className="px-4 py-3 text-center">
                      {r.title.split(' (')[0]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {governableModules.map((mod) => (
                  <tr key={mod.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-2.5 font-medium text-slate-800">{mod.label}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-900 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    </td>
                    {editableRoles.map((r) => {
                      const enabled = r.allowedModules.includes(mod.id);
                      return (
                        <td key={r.id} className="px-4 py-2.5 text-center">
                          <button
                            onClick={() => onToggleRoleModule(r.id, mod.id)}
                            className={`inline-flex h-5 w-5 items-center justify-center rounded border transition ${
                              enabled
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-300 bg-white text-transparent hover:border-slate-400'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Financial & Delegation Flags */}
                <tr className="bg-slate-50/80 font-semibold text-slate-700">
                  <td className="px-5 py-2.5">View P&amp;L &amp; Payments (Financials)</td>
                  <td className="px-4 py-2.5 text-center">Always</td>
                  {editableRoles.map((r) => (
                    <td key={r.id} className="px-4 py-2.5 text-center">
                      <button
                        onClick={() => onToggleRoleFlag(r.id, 'canViewFinancials')}
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          r.canViewFinancials
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {r.canViewFinancials ? 'Allowed' : 'Masked'}
                      </button>
                    </td>
                  ))}
                </tr>

                <tr className="bg-slate-50/80 font-semibold text-slate-700">
                  <td className="px-5 py-2.5">Delegate Tasks to Team</td>
                  <td className="px-4 py-2.5 text-center">Always</td>
                  {editableRoles.map((r) => (
                    <td key={r.id} className="px-4 py-2.5 text-center">
                      <button
                        onClick={() => onToggleRoleFlag(r.id, 'canDelegateTasks')}
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          r.canDelegateTasks
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {r.canDelegateTasks ? 'Yes' : 'No'}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM & AUDIT LOG */}
      {tab === 'system' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Global Workspace Configuration
            </h3>
            <div className="mt-4 space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Reporting Base Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value);
                    onLogAction('Updated base currency', e.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800"
                >
                  <option>INR (₹)</option>
                  <option>USD ($)</option>
                  <option>EUR (€)</option>
                  <option>GBP (£)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Fiscal Year Start Month
                </label>
                <select
                  value={fiscalStart}
                  onChange={(e) => {
                    setFiscalStart(e.target.value);
                    onLogAction('Updated fiscal year start', e.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-800"
                >
                  <option>January</option>
                  <option>April</option>
                  <option>July</option>
                </select>
              </div>
              <label className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                <div>
                  <div className="font-medium text-slate-800">
                    Auto-Consolidate Group P&amp;L
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Roll up all active startups into Portfolio Executive Overview
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoConsolidate}
                  onChange={(e) => setAutoConsolidate(e.target.checked)}
                  className="h-4 w-4 accent-slate-900"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
              <History className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Audit Logs</h3>
            </div>
            <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="px-5 py-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-900">{log.action}</span>
                    <span className="text-[11px] text-slate-400">{log.timestamp}</span>
                  </div>
                  <div className="mt-0.5 text-slate-500">
                    {log.target} · by {log.actor}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STARTUP ADD/EDIT MODAL */}
      {startupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                {editingStartup ? `Configure ${editingStartup.name}` : 'Add New Startup'}
              </h2>
              <button
                onClick={() => setStartupModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveStartup} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Company Name
                  </label>
                  <input
                    required
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    placeholder="e.g., NovaBio Labs"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Short Name</label>
                  <input
                    value={sShort}
                    onChange={(e) => setSShort(e.target.value)}
                    placeholder="e.g., NovaBio"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Sector</label>
                  <select
                    value={sSector}
                    onChange={(e) => setSSector(e.target.value as BusinessSector)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                  >
                    <option value="FMCG">FMCG</option>
                    <option value="B2B SaaS">B2B SaaS</option>
                    <option value="DevTools">DevTools</option>
                    <option value="D2C">D2C</option>
                    <option value="Services">Services</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Status</label>
                  <select
                    value={sStatus}
                    onChange={(e) =>
                      setSStatus(e.target.value as 'Active' | 'Incubating' | 'Paused')
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                  >
                    <option value="Active">Active</option>
                    <option value="Incubating">Incubating</option>
                    <option value="Paused">Paused</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Startup Logo (Upload or Image URL)
                </label>
                <div className="flex items-center gap-3">
                  {sLogoUrl ? (
                    <img
                      src={sLogoUrl}
                      alt="Logo preview"
                      className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                      <ImagePlus className="h-4 w-4" />
                    </div>
                  )}
                  <input
                    value={sLogoUrl}
                    onChange={(e) => setSLogoUrl(e.target.value)}
                    placeholder="Paste logo URL or upload image →"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                  />
                  <label className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-700 hover:bg-slate-100">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result !== 'string') return;
                          const img = new Image();
                          img.onload = () => {
                            const maxDim = 256;
                            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                            const w = Math.max(1, Math.round(img.width * scale));
                            const h = Math.max(1, Math.round(img.height * scale));
                            const canvas = document.createElement('canvas');
                            canvas.width = w;
                            canvas.height = h;
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, w, h);
                              setSLogoUrl(canvas.toDataURL('image/png'));
                            } else {
                              setSLogoUrl(reader.result as string);
                            }
                          };
                          img.src = reader.result;
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  {sLogoUrl && (
                    <button
                      type="button"
                      onClick={() => setSLogoUrl('')}
                      className="text-slate-400 hover:text-rose-600"
                      title="Remove logo"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">Tagline</label>
                <input
                  value={sTagline}
                  onChange={(e) => setSTagline(e.target.value)}
                  placeholder="Brief description of what this startup builds"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Leads Context Label
                  </label>
                  <input
                    value={sLeadCtx}
                    onChange={(e) => setSLeadCtx(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Product Context Label
                  </label>
                  <input
                    value={sProdCtx}
                    onChange={(e) => setSProdCtx(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStartupModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800"
                >
                  {editingStartup ? 'Save Changes' : 'Create Startup'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVITE USER MODAL */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                {editingUser ? `Edit User — ${editingUser.name}` : 'Invite & Provision User'}
              </h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveUser} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">Full Name</label>
                <input
                  required
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="e.g., Neha Kulkarni"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">Work Email</label>
                <input
                  required
                  type="email"
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                  placeholder="employee@company.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Login Password'}
                </label>
                <input
                  required={!editingUser}
                  type="password"
                  value={uPassword}
                  onChange={(e) => setUPassword(e.target.value)}
                  placeholder={editingUser ? 'Leave blank to keep existing password' : 'Initial password for employee login'}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Role</label>
                  <select
                    value={uRoleId}
                    onChange={(e) => setURoleId(e.target.value as RoleId)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Job Title</label>
                  <input
                    value={uRoleTitle}
                    onChange={(e) => setURoleTitle(e.target.value)}
                    placeholder="e.g., Co-Founder / Ops Head"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-slate-700">
                  Startup / Business Access (Select one or multiple)
                </label>
                <div className="max-h-32 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/60 p-2.5">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={uBizIds.includes('all')}
                      onChange={() => toggleUserBizAccess('all')}
                      className="h-3.5 w-3.5 accent-slate-900"
                    />
                    <span>All Businesses (Full Portfolio Access)</span>
                  </label>
                  {operatingCompanies.map((b) => (
                    <label
                      key={b.id}
                      className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={uBizIds.includes(b.id)}
                        onChange={() => toggleUserBizAccess(b.id)}
                        className="h-3.5 w-3.5 accent-slate-900"
                      />
                      <span>
                        {b.name} ({b.sector})
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">Reports To</label>
                <select
                  value={uReportsTo}
                  onChange={(e) => setUReportsTo(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  <option value="">None (Top Level)</option>
                  {team.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800"
                >
                  {editingUser ? 'Save User' : 'Provision User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
