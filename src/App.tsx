import { useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  BUSINESS_UNITS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CONTENT_ITEMS,
  INITIAL_LEADS,
  INITIAL_PAYMENTS,
  INITIAL_TASKS,
  ROLES,
  TEAM_HIERARCHY,
} from './data/mockCrmData';
import { getModulePath, SLUG_TO_MODULE } from './config/navigation';
import {
  AuditLogEntry,
  BusinessId,
  BusinessUnit,
  ContentItem,
  ModuleId,
  RoleDefinition,
  RoleId,
  TaskItem,
  TeamNode,
} from './types/crm';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { CommandPalette } from './components/CommandPalette';
import { DelegateTaskModal } from './components/DelegateTaskModal';
import { ExecutiveOverview } from './components/views/ExecutiveOverview';
import {
  LeadsView,
  MyDayView,
  PaymentsView,
  PnLView,
  TeamHierarchyView,
} from './components/views/FinanceAndOpsViews';
import {
  GtmStrategyView,
  ProductResearchView,
  ProductVaultView,
} from './components/views/StrategyAndProductViews';
import {
  DbSyncStatus,
  fetchInitialCrmData,
  subscribeToCrmChanges,
  syncAuditLog,
  syncBusiness,
  syncContentItem,
  syncRole,
  syncTask,
  syncTeamMember,
} from './lib/crmRepository';
import { ContentPlanningView } from './components/views/ContentPlanningView';
import { MarketingCalendarView } from './components/views/MarketingCalendarView';
import { AdminPanelView } from './components/views/AdminPanelView';

export function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [businesses, setBusinesses] = useState<BusinessUnit[]>(BUSINESS_UNITS);
  const [roles, setRoles] = useState<RoleDefinition[]>(ROLES);
  const [team, setTeam] = useState<TeamNode[]>(TEAM_HIERARCHY);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const [lastBusinessId, setLastBusinessId] = useState<BusinessId>('all');
  const [activeRoleId, setActiveRoleId] = useState<RoleId>('founder');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [contentItems, setContentItems] = useState<ContentItem[]>(INITIAL_CONTENT_ITEMS);
  const [dbStatus, setDbStatus] = useState<DbSyncStatus>('connecting');

  useEffect(() => {
    let active = true;
    const loadFromSupabase = () => {
      fetchInitialCrmData().then((res) => {
        if (!active) return;
        setDbStatus(res.status);
        if (res.businesses) setBusinesses(res.businesses);
        if (res.roles) setRoles(res.roles);
        if (res.team) setTeam(res.team);
        if (res.tasks) setTasks(res.tasks);
        if (res.leads) setLeads(res.leads);
        if (res.payments) setPayments(res.payments);
        if (res.contentItems) setContentItems(res.contentItems);
        if (res.auditLogs) setAuditLogs(res.auditLogs);
      });
    };

    loadFromSupabase();
    const unsubscribe = subscribeToCrmChanges(loadFromSupabase);

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Derive activeBusinessId and activeModule from URL
  const pathParts = location.pathname.split('/').filter(Boolean);
  const isAdminRoute = pathParts[0] === 'admin';
  const urlBizId = pathParts[0] === 'b' ? pathParts[1] : undefined;
  const urlModuleSlug = pathParts[0] === 'b' ? pathParts[2] : undefined;

  const activeBusinessId: BusinessId =
    urlBizId && businesses.some((b) => b.id === urlBizId)
      ? urlBizId
      : lastBusinessId;

  const activeModule: ModuleId = isAdminRoute
    ? 'admin'
    : (urlModuleSlug && SLUG_TO_MODULE[urlModuleSlug]) || 'overview';

  useEffect(() => {
    if (urlBizId && businesses.some((b) => b.id === urlBizId)) {
      setLastBusinessId(urlBizId);
    }
  }, [urlBizId, businesses]);

  const activeBusiness =
    businesses.find((b) => b.id === activeBusinessId) ?? businesses[0];
  const activeRole = roles.find((r) => r.id === activeRoleId) ?? roles[0];

  // Global Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelectBusiness = (id: BusinessId) => {
    setLastBusinessId(id);
    const targetModule = activeModule === 'admin' ? 'overview' : activeModule;
    navigate(getModulePath(id, targetModule));
  };

  const handleSelectModule = (modId: ModuleId) => {
    navigate(getModulePath(activeBusiness.id, modId));
  };

  // Enforce RBAC when switching roles
  const handleSelectRole = (roleId: RoleId) => {
    const nextRole = roles.find((r) => r.id === roleId) ?? roles[0];
    setActiveRoleId(roleId);

    let nextBiz = activeBusiness.id;
    if (!nextRole.canSwitchAllBusinesses && nextBiz === 'all') {
      nextBiz = businesses.find((b) => b.id !== 'all')?.id ?? 'aurelia';
      setLastBusinessId(nextBiz);
    }

    const nextMod = nextRole.allowedModules.includes(activeModule)
      ? activeModule
      : nextRole.allowedModules[0];

    navigate(getModulePath(nextBiz, nextMod));
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated: TaskItem = {
          ...t,
          status: t.status === 'Done' ? 'In Progress' : 'Done',
        };
        void syncTask(updated);
        return updated;
      })
    );
  };

  const handleCreateTask = (newTask: TaskItem) => {
    setTasks((prev) => [newTask, ...prev]);
    void syncTask(newTask);
  };

  // Admin handlers
  const handleLogAction = (action: string, target: string) => {
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: 'Just now',
      actor: 'Founder (You)',
      action,
      target,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    void syncAuditLog(entry);
  };

  const handleAddBusiness = (biz: BusinessUnit) => {
    setBusinesses((prev) => [...prev, biz]);
    void syncBusiness(biz);
  };

  const handleUpdateBusiness = (updated: BusinessUnit) => {
    setBusinesses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    void syncBusiness(updated);
  };

  const handleAddUser = (user: TeamNode) => {
    setTeam((prev) => [...prev, user]);
    void syncTeamMember(user);
  };

  const handleUpdateUser = (updated: TeamNode) => {
    setTeam((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    void syncTeamMember(updated);
  };

  const handleToggleRoleModule = (roleId: RoleId, moduleId: ModuleId) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        const exists = r.allowedModules.includes(moduleId);
        const allowedModules = exists
          ? r.allowedModules.filter((m) => m !== moduleId)
          : [...r.allowedModules, moduleId];
        const nextRole = { ...r, allowedModules };
        void syncRole(nextRole);
        return nextRole;
      })
    );
    handleLogAction(`Toggled module ${moduleId}`, `Role: ${roleId}`);
  };

  const handleToggleRoleFlag = (
    roleId: RoleId,
    flag: 'canViewFinancials' | 'canDelegateTasks' | 'canSwitchAllBusinesses'
  ) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        const nextRole = { ...r, [flag]: !r[flag] };
        void syncRole(nextRole);
        return nextRole;
      })
    );
    handleLogAction(`Updated ${flag}`, `Role: ${roleId}`);
  };

  const renderBusinessModule = () => {
    switch (activeModule) {
      case 'overview':
        return (
          <ExecutiveOverview
            businesses={businesses}
            activeBusiness={activeBusiness}
            activeRole={activeRole}
            tasks={tasks}
            leads={leads}
            payments={payments}
            onSelectBusiness={handleSelectBusiness}
            onSelectModule={handleSelectModule}
          />
        );
      case 'my_day':
        return (
          <MyDayView
            activeBusiness={activeBusiness}
            activeRole={activeRole}
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onOpenCreateTask={() => setTaskModalOpen(true)}
          />
        );
      case 'product_research':
        return <ProductResearchView activeBusiness={activeBusiness} />;
      case 'product_vault':
        return <ProductVaultView activeBusiness={activeBusiness} />;
      case 'gtm':
        return <GtmStrategyView activeBusiness={activeBusiness} />;
      case 'leads':
        return <LeadsView activeBusiness={activeBusiness} leads={leads} />;
      case 'content_planning':
        return (
          <ContentPlanningView
            activeBusiness={activeBusiness}
            businesses={businesses}
            team={team}
            contentItems={contentItems}
            onAddContent={(item) => {
              setContentItems((prev) => [item, ...prev]);
              void syncContentItem(item);
            }}
            onUpdateContent={(updated) => {
              setContentItems((prev) =>
                prev.map((c) => (c.id === updated.id ? updated : c))
              );
              void syncContentItem(updated);
            }}
            onSelectModule={handleSelectModule}
          />
        );
      case 'marketing_calendar':
        return (
          <MarketingCalendarView
            activeBusiness={activeBusiness}
            businesses={businesses}
            team={team}
            contentItems={contentItems}
            onAddContent={(item) => {
              setContentItems((prev) => [item, ...prev]);
              void syncContentItem(item);
            }}
            onUpdateContent={(updated) => {
              setContentItems((prev) =>
                prev.map((c) => (c.id === updated.id ? updated : c))
              );
              void syncContentItem(updated);
            }}
            onSelectModule={handleSelectModule}
          />
        );
      case 'payments':
        return (
          <PaymentsView
            activeBusiness={activeBusiness}
            activeRole={activeRole}
            payments={payments}
          />
        );
      case 'pnl':
        return <PnLView activeBusiness={activeBusiness} activeRole={activeRole} />;
      case 'team_hierarchy':
        return (
          <TeamHierarchyView
            activeBusiness={activeBusiness}
            businesses={businesses}
            roles={roles}
            team={team}
          />
        );
      default:
        return <Navigate to="/b/all/overview" replace />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900">
      <Sidebar
        businesses={businesses}
        activeBusiness={activeBusiness}
        onSelectBusiness={handleSelectBusiness}
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        activeRole={activeRole}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          roles={roles}
          activeBusiness={activeBusiness}
          activeModule={activeModule}
          activeRole={activeRole}
          dbStatus={dbStatus}
          onSelectRole={handleSelectRole}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onQuickCreateTask={() => setTaskModalOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-5 lg:p-7">
          <div className="mx-auto max-w-7xl">
            <Routes>
              <Route path="/" element={<Navigate to="/b/all/overview" replace />} />
              <Route path="/b/:businessId" element={<Navigate to="overview" replace />} />
              <Route path="/b/:businessId/:moduleSlug" element={renderBusinessModule()} />
              <Route path="/admin" element={<Navigate to="/admin/startups" replace />} />
              <Route
                path="/admin/:adminTab"
                element={
                  <AdminPanelView
                    businesses={businesses}
                    roles={roles}
                    team={team}
                    auditLogs={auditLogs}
                    activeRole={activeRole}
                    onAddBusiness={handleAddBusiness}
                    onUpdateBusiness={handleUpdateBusiness}
                    onAddUser={handleAddUser}
                    onUpdateUser={handleUpdateUser}
                    onToggleRoleModule={handleToggleRoleModule}
                    onToggleRoleFlag={handleToggleRoleFlag}
                    onLogAction={handleLogAction}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/b/all/overview" replace />} />
            </Routes>
          </div>
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        businesses={businesses}
        activeRole={activeRole}
        onSelectBusiness={handleSelectBusiness}
        onSelectModule={handleSelectModule}
      />

      <DelegateTaskModal
        open={taskModalOpen}
        businesses={businesses}
        team={team}
        defaultBusinessId={activeBusinessId}
        onClose={() => setTaskModalOpen(false)}
        onCreate={handleCreateTask}
      />
    </div>
  );
}

export default App;
