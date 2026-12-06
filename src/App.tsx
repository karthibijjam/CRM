import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { DEFAULT_ROLES, PORTFOLIO_ROOT } from './data/mockCrmData';
import { getModulePath, SLUG_TO_MODULE } from './config/navigation';
import {
  AppNotification,
  AuditLogEntry,
  BusinessId,
  BusinessUnit,
  ContentItem,
  DailyCheckIn,
  LeadItem,
  ModuleId,
  PaymentRecord,
  ProductResearchItem,
  ProductResearchTask,
  ProductVaultItem,
  RoleDefinition,
  RoleId,
  TaskComment,
  TaskItem,
  TaskSubtask,
  TeamNode,
} from './types/crm';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { CommandPalette } from './components/CommandPalette';
import { DelegateTaskModal } from './components/DelegateTaskModal';
import { LoginPage } from './components/LoginPage';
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
  ProductVaultView,
} from './components/views/StrategyAndProductViews';
import { ProductResearchView } from './components/views/ProductResearchView';
import {
  deleteTeamMember,
  fetchInitialCrmData,
  markNotificationsRead,
  subscribeToCrmChanges,
  SyncResult,
  syncAuditLog,
  syncBusiness,
  syncContentItem,
  syncDailyCheckIn,
  syncLead,
  syncNotification,
  syncPayment,
  syncProductResearchItem,
  syncProductResearchTask,
  syncProductVaultItem,
  syncRole,
  syncTask,
  syncTaskComment,
  syncTaskSubtask,
  syncTeamMember,
} from './lib/crmRepository';
import { ContentPlanningView } from './components/views/ContentPlanningView';
import { AuditLogsView } from './components/views/AuditLogsView';

const ProductResearchDetailView = lazy(() =>
  import('./components/views/ProductResearchDetailView').then((m) => ({
    default: m.ProductResearchDetailView,
  }))
);
const TaskDetailView = lazy(() =>
  import('./components/views/TaskDetailView').then((m) => ({
    default: m.TaskDetailView,
  }))
);

const ContentPostDetailView = lazy(() =>
  import('./components/views/ContentPostDetailView').then((m) => ({
    default: m.ContentPostDetailView,
  }))
);
const MarketingCalendarView = lazy(() =>
  import('./components/views/MarketingCalendarView').then((m) => ({
    default: m.MarketingCalendarView,
  }))
);
const AdminPanelView = lazy(() =>
  import('./components/views/AdminPanelView').then((m) => ({
    default: m.AdminPanelView,
  }))
);

const SESSION_KEY = 'strata_crm_user';

export function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState<TeamNode | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as TeamNode;
      // Strip any legacy cached password field
      const { password: _omit, ...safeUser } = parsed;
      return safeUser;
    } catch {
      return null;
    }
  });

  const [businesses, setBusinesses] = useState<BusinessUnit[]>([PORTFOLIO_ROOT]);
  const [roles, setRoles] = useState<RoleDefinition[]>(DEFAULT_ROLES);
  const [team, setTeam] = useState<TeamNode[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [lastBusinessId, setLastBusinessId] = useState<BusinessId>('all');
  const [activeRoleId, setActiveRoleId] = useState<RoleId>(
    currentUser?.roleId ?? 'founder'
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [products, setProducts] = useState<ProductVaultItem[]>([]);
  const [researchProducts, setResearchProducts] = useState<ProductResearchItem[]>([]);
  const [researchTasks, setResearchTasks] = useState<ProductResearchTask[]>([]);
  const [taskSubtasks, setTaskSubtasks] = useState<TaskSubtask[]>([]);
  const [taskComments, setTaskComments] = useState<TaskComment[]>([]);
  const [dailyCheckins, setDailyCheckins] = useState<DailyCheckIn[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadFromSupabase = () => {
      fetchInitialCrmData().then((res) => {
        if (!active) return;
        if (res.businesses) {
          const hasPortfolio = res.businesses.some((b) => b.id === 'all');
          setBusinesses(
            hasPortfolio ? res.businesses : [PORTFOLIO_ROOT, ...res.businesses]
          );
        }
        if (res.roles) setRoles(res.roles);
        if (res.team) setTeam(res.team);
        if (res.tasks) setTasks(res.tasks);
        if (res.leads) setLeads(res.leads);
        if (res.payments) setPayments(res.payments);
        if (res.contentItems) setContentItems(res.contentItems);
        if (res.products) setProducts(res.products);
        if (res.researchProducts) setResearchProducts(res.researchProducts);
        if (res.researchTasks) setResearchTasks(res.researchTasks);
        if (res.taskSubtasks) setTaskSubtasks(res.taskSubtasks);
        if (res.taskComments) setTaskComments(res.taskComments);
        if (res.dailyCheckins) setDailyCheckins(res.dailyCheckins);
        if (res.notifications) setNotifications(res.notifications);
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

  const pathParts = location.pathname.split('/').filter(Boolean);
  const isAdminRoute = pathParts[0] === 'admin';
  const urlBizId = pathParts[0] === 'b' ? pathParts[1] : undefined;
  const urlModuleSlug = pathParts[0] === 'b' ? pathParts[2] : undefined;

  const isAdminUser =
    currentUser?.roleId === 'founder' || currentUser?.roleId === 'co_founder';

  const hasFullPortfolioAccess =
    !currentUser ||
    currentUser.roleId === 'founder' ||
    currentUser.roleId === 'co_founder' ||
    currentUser.businessIds?.includes('all') ||
    (currentUser.businessId === 'all' &&
      (!currentUser.businessIds || currentUser.businessIds.length === 0));

  const accessibleBusinesses: BusinessUnit[] = (() => {
    if (hasFullPortfolioAccess) return businesses;
    const assignedIds =
      currentUser?.businessIds && currentUser.businessIds.length > 0
        ? currentUser.businessIds
        : currentUser?.businessId
        ? [currentUser.businessId]
        : [];
    const matched = businesses.filter((b) => assignedIds.includes(b.id));
    if (matched.length > 1) {
      return [PORTFOLIO_ROOT, ...matched];
    }
    return matched.length > 0 ? matched : [PORTFOLIO_ROOT];
  })();

  const activeBusinessId: BusinessId =
    urlBizId && accessibleBusinesses.some((b) => b.id === urlBizId)
      ? urlBizId
      : accessibleBusinesses[0]?.id ?? lastBusinessId;

  const activeModule: ModuleId =
    isAdminRoute && isAdminUser
      ? 'admin'
      : (urlModuleSlug && SLUG_TO_MODULE[urlModuleSlug]) || 'my_day';

  const activeRole = roles.find((r) => r.id === activeRoleId) ?? roles[0];
  const isEffectiveAdmin =
    activeRole.id === 'founder' || activeRole.id === 'co_founder';

  // Keep currentUser in sync with live team_members from Supabase (handles suspend/delete/role/startup updates)
  useEffect(() => {
    if (!currentUser || team.length === 0) return;
    const fresh = team.find((u) => u.id === currentUser.id);
    if (!fresh || fresh.status === 'Suspended') {
      setCurrentUser(null);
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    const changed =
      fresh.name !== currentUser.name ||
      fresh.roleId !== currentUser.roleId ||
      fresh.roleTitle !== currentUser.roleTitle ||
      fresh.businessId !== currentUser.businessId ||
      JSON.stringify(fresh.businessIds ?? []) !== JSON.stringify(currentUser.businessIds ?? []);
    if (changed) {
      setCurrentUser(fresh);
      localStorage.setItem(SESSION_KEY, JSON.stringify(fresh));
      if (fresh.roleId !== currentUser.roleId) {
        setActiveRoleId(fresh.roleId);
      }
    }
  }, [team, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    if (urlBizId && !accessibleBusinesses.some((b) => b.id === urlBizId)) {
      navigate(getModulePath(accessibleBusinesses[0]?.id ?? 'all', activeModule), {
        replace: true,
      });
      return;
    }
    if (isAdminRoute && !isAdminUser) {
      navigate(getModulePath(activeBusinessId, 'my_day'), { replace: true });
      return;
    }
    const isDetailRoute = pathParts[0] === 'b' && pathParts.length === 4;
    const fallbackMod = activeRole.allowedModules.includes('my_day')
      ? 'my_day'
      : activeRole.allowedModules[0] ?? 'my_day';

    if (isDetailRoute) {
      const detailSection = pathParts[2];
      const allowedDetail =
        (detailSection === 'tasks' &&
          (activeRole.allowedModules.includes('my_day') ||
            activeRole.allowedModules.includes('product_research'))) ||
        (detailSection === 'product-research' &&
          activeRole.allowedModules.includes('product_research')) ||
        (detailSection === 'content-planning' &&
          (activeRole.allowedModules.includes('content_planning') ||
            activeRole.allowedModules.includes('marketing_calendar')));
      if (!allowedDetail) {
        navigate(getModulePath(activeBusinessId, fallbackMod), { replace: true });
        return;
      }
    } else if (!isAdminRoute && urlModuleSlug && !activeRole.allowedModules.includes(activeModule)) {
      navigate(getModulePath(activeBusinessId, fallbackMod), { replace: true });
      return;
    }
    if (urlBizId && accessibleBusinesses.some((b) => b.id === urlBizId)) {
      setLastBusinessId(urlBizId);
    }
  }, [
    location.pathname,
    urlBizId,
    urlModuleSlug,
    isAdminRoute,
    isAdminUser,
    activeRole,
    accessibleBusinesses,
    currentUser,
    activeBusinessId,
    activeModule,
    navigate,
  ]);

  const activeBusiness =
    accessibleBusinesses.find((b) => b.id === activeBusinessId) ??
    accessibleBusinesses[0] ??
    businesses[0];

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

  const reportIfError = (label: string, res: SyncResult) => {
    if (!res.ok) {
      setSyncError(`Failed to save ${label} to Supabase: ${res.error}`);
    } else {
      setSyncError(null);
    }
  };

  const handleLoginSuccess = (user: TeamNode) => {
    const { password: _omit, ...safeUser } = user;
    setCurrentUser(safeUser);
    setActiveRoleId(safeUser.roleId);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    const targetBiz = safeUser.businessId || 'all';
    setLastBusinessId(targetBiz);
    const roleObj = roles.find((r) => r.id === safeUser.roleId) ?? roles[0];
    const defaultMod = roleObj.allowedModules.includes('my_day')
      ? 'my_day'
      : roleObj.allowedModules[0] ?? 'overview';
    navigate(getModulePath(targetBiz, defaultMod));
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      actor: safeUser.name,
      action: 'Signed in',
      target: safeUser.roleTitle,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    void syncAuditLog(entry);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(SESSION_KEY);
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const handleSelectBusiness = (id: BusinessId) => {
    if (!accessibleBusinesses.some((b) => b.id === id)) return;
    setLastBusinessId(id);
    const targetModule = activeModule === 'admin' ? 'overview' : activeModule;
    navigate(getModulePath(id, targetModule));
  };

  const handleSelectModule = (modId: ModuleId) => {
    navigate(getModulePath(activeBusiness.id, modId));
  };

  const handleSelectRole = (roleId: RoleId) => {
    if (!isAdminUser) return;
    const nextRole = roles.find((r) => r.id === roleId) ?? roles[0];
    setActiveRoleId(roleId);

    let nextBiz = activeBusiness.id;
    if (!nextRole.canSwitchAllBusinesses && nextBiz === 'all') {
      nextBiz = accessibleBusinesses.find((b) => b.id !== 'all')?.id ?? 'all';
      setLastBusinessId(nextBiz);
    }

    const nextMod = nextRole.allowedModules.includes(activeModule)
      ? activeModule
      : nextRole.allowedModules[0];

    navigate(getModulePath(nextBiz, nextMod));
  };

  const pushNotification = (params: {
    recipientName: string;
    title: string;
    message: string;
    linkPath?: string;
  }) => {
    const n: AppNotification = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipientName: params.recipientName || 'All',
      actorName: currentUser.name,
      title: params.title,
      message: params.message,
      linkPath: params.linkPath,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [n, ...prev]);
    void syncNotification(n);
  };

  const getAssigneeList = (assignees?: string[], fallbackStr?: string): string[] => {
    if (assignees && assignees.length > 0) return assignees;
    return (fallbackStr ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const isTaskVisibleToUser = (
    assignees: string[] | undefined,
    fallbackStr: string,
    createdBy: string | undefined,
    userName: string
  ): boolean => {
    if (createdBy && createdBy === userName) return true;
    return getAssigneeList(assignees, fallbackStr).includes(userName);
  };

  const notifyAssignees = (
    assignees: string[] | undefined,
    fallbackStr: string,
    title: string,
    message: string,
    linkPath: string
  ) => {
    const list = getAssigneeList(assignees, fallbackStr);
    const recipients = list.length > 0 ? list : ['All'];
    for (const recipientName of recipients) {
      pushNotification({ recipientName, title, message, linkPath });
    }
  };

  const handleToggleTask = async (id: string) => {
    let targetTask: TaskItem | null = null;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        targetTask = {
          ...t,
          status: t.status === 'Done' ? 'In Progress' : 'Done',
        };
        return targetTask;
      })
    );
    if (targetTask) {
      const t: TaskItem = targetTask;
      reportIfError('task status', await syncTask(t));
      void handleLogAction('Updated task status', `${t.title} → ${t.status}`);
      notifyAssignees(
        t.assignees,
        t.assignee,
        `Task ${t.status}`,
        `${t.title} was marked ${t.status}.`,
        `/b/${t.businessId}/tasks/${t.id}`
      );
    }
  };

  const handleUpdateTask = async (updated: TaskItem) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    reportIfError(`task "${updated.title}"`, await syncTask(updated));
    void handleLogAction('Updated task', `${updated.title} (${updated.status})`);
    notifyAssignees(
      updated.assignees,
      updated.assignee,
      'Task Updated',
      `${updated.title} (${updated.status})`,
      `/b/${updated.businessId}/tasks/${updated.id}`
    );
  };

  const handleAddSubtask = async (subtask: TaskSubtask) => {
    setTaskSubtasks((prev) => [...prev, subtask]);
    reportIfError(`subtask "${subtask.title}"`, await syncTaskSubtask(subtask));
    void handleLogAction('Added subtask', subtask.title);
    const parentTask =
      tasks.find((t) => t.id === subtask.taskId) ??
      researchTasks.find((t) => t.id === subtask.taskId);
    const biz = parentTask?.businessId ?? activeBusiness.id;
    pushNotification({
      recipientName: subtask.assignedTo || 'All',
      title: 'New Subtask Added',
      message: `${subtask.title}${parentTask ? ` (on "${parentTask.title}")` : ''}`,
      linkPath: `/b/${biz}/tasks/${subtask.taskId}`,
    });
  };

  const handleToggleSubtask = async (updated: TaskSubtask) => {
    setTaskSubtasks((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    reportIfError(`subtask "${updated.title}"`, await syncTaskSubtask(updated));
    void handleLogAction(
      updated.completed ? 'Completed subtask' : 'Reopened subtask',
      updated.title
    );
    const parentTask =
      tasks.find((t) => t.id === updated.taskId) ??
      researchTasks.find((t) => t.id === updated.taskId);
    const biz = parentTask?.businessId ?? activeBusiness.id;
    const parentAssignees = parentTask
      ? 'assignees' in parentTask
        ? parentTask.assignees
        : undefined
      : undefined;
    const parentFallback = parentTask
      ? 'assignee' in parentTask
        ? parentTask.assignee
        : parentTask.assignedTo
      : '';
    const parentCreator = parentTask?.createdBy;
    const recipients = Array.from(
      new Set([
        'All',
        ...getAssigneeList(parentAssignees, parentFallback),
        ...(parentCreator ? [parentCreator] : []),
      ])
    );
    for (const recipientName of recipients) {
      pushNotification({
        recipientName,
        title: updated.completed ? 'Subtask Completed' : 'Subtask Reopened',
        message: updated.title,
        linkPath: `/b/${biz}/tasks/${updated.taskId}`,
      });
    }
  };

  const handleAddComment = async (comment: TaskComment) => {
    setTaskComments((prev) => [comment, ...prev]);
    reportIfError('task comment', await syncTaskComment(comment));
    void handleLogAction(
      comment.kind === 'Issue' ? 'Reported task issue' : 'Posted task update',
      comment.body.slice(0, 60)
    );
    const parentStd = tasks.find((t) => t.id === comment.taskId);
    const parentRes = researchTasks.find((t) => t.id === comment.taskId);
    const parentTitle = parentStd?.title ?? parentRes?.title ?? 'Task';
    const biz = parentStd?.businessId ?? parentRes?.businessId ?? activeBusiness.id;
    const notifTitle =
      comment.kind === 'Issue' ? `Issue Reported: ${parentTitle}` : `Work Update: ${parentTitle}`;
    const linkPath = `/b/${biz}/tasks/${comment.taskId}`;
    const creator = parentStd?.createdBy ?? parentRes?.createdBy;
    const assignees = getAssigneeList(
      parentStd?.assignees ?? parentRes?.assignees,
      parentStd?.assignee ?? parentRes?.assignedTo ?? ''
    );
    const recipients = Array.from(
      new Set([
        ...(comment.kind === 'Issue' ? ['All'] : []),
        ...assignees,
        ...(creator ? [creator] : []),
      ])
    );
    for (const recipientName of recipients.length > 0 ? recipients : ['All']) {
      pushNotification({
        recipientName,
        title: notifTitle,
        message: comment.body,
        linkPath,
      });
    }
  };

  const handleCreateTask = async (newTask: TaskItem) => {
    setTasks((prev) => [newTask, ...prev]);
    reportIfError(`task "${newTask.title}"`, await syncTask(newTask));
    void handleLogAction('Assigned task', `${newTask.title} (→ ${newTask.assignee})`);
    notifyAssignees(
      newTask.assignees,
      newTask.assignee,
      'New Task Assigned',
      `${newTask.title} (${newTask.priority})`,
      `/b/${newTask.businessId}/tasks/${newTask.id}`
    );
  };

  const handleCheckIn = async (dayFocus: string) => {
    const now = new Date();
    const workDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;
    const checkin: DailyCheckIn = {
      id: `${currentUser.id}_${workDate}`,
      userId: currentUser.id,
      userName: currentUser.name,
      businessId: activeBusiness.id,
      workDate,
      checkedInAt: now.toISOString(),
      dayFocus,
      status: 'Active',
    };
    setDailyCheckins((prev) => [
      checkin,
      ...prev.filter((c) => c.id !== checkin.id),
    ]);
    reportIfError('daily check-in', await syncDailyCheckIn(checkin));
    void handleLogAction(
      'Checked in for the day',
      dayFocus ? `Focus: ${dayFocus}` : 'Started workday'
    );
    pushNotification({
      recipientName: 'All',
      title: `${currentUser.name} Checked In`,
      message: dayFocus ? `Focus: ${dayFocus}` : 'Started their workday.',
      linkPath: `/b/${activeBusiness.id}/my-day`,
    });
  };

  const handleCheckOut = async (checkin: DailyCheckIn) => {
    const updated: DailyCheckIn = {
      ...checkin,
      checkedOutAt: new Date().toISOString(),
      status: 'Completed',
    };
    setDailyCheckins((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
    reportIfError('daily check-out', await syncDailyCheckIn(updated));
    void handleLogAction('Checked out for the day', `Work date: ${updated.workDate}`);
  };

  const handleAddLead = async (lead: LeadItem) => {
    setLeads((prev) => [lead, ...prev]);
    reportIfError(`lead "${lead.company}"`, await syncLead(lead));
    void handleLogAction('Added lead', `${lead.company} (${lead.name})`);
  };

  const handleAddPayment = async (payment: PaymentRecord) => {
    setPayments((prev) => [payment, ...prev]);
    reportIfError(`payment "${payment.reference}"`, await syncPayment(payment));
    void handleLogAction('Recorded payment', `${payment.reference} · ₹${payment.amount}`);
  };

  const handleAddProduct = async (product: ProductVaultItem) => {
    setProducts((prev) => [product, ...prev]);
    reportIfError(`product "${product.name}"`, await syncProductVaultItem(product));
    void handleLogAction('Added vault product', `${product.name} (${product.skuOrCode})`);
  };

  const handleLogAction = async (action: string, target: string) => {
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      actor: currentUser.name,
      action,
      target,
    };
    setAuditLogs((prev) => [entry, ...prev]);
    await syncAuditLog(entry);
  };

  const handleAddBusiness = async (biz: BusinessUnit) => {
    setBusinesses((prev) => [...prev, biz]);
    reportIfError(`startup "${biz.name}"`, await syncBusiness(biz));
  };

  const handleUpdateBusiness = async (updated: BusinessUnit) => {
    setBusinesses((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    reportIfError(`startup "${updated.name}"`, await syncBusiness(updated));
  };

  const handleAddUser = async (user: TeamNode) => {
    const { password: _omit, ...safeUser } = user;
    setTeam((prev) => [...prev, safeUser]);
    reportIfError(`user "${user.name}"`, await syncTeamMember(user));
  };

  const handleUpdateUser = async (updated: TeamNode) => {
    const { password: _omit, ...safeUser } = updated;
    setTeam((prev) => prev.map((u) => (u.id === updated.id ? safeUser : u)));
    reportIfError(`user "${updated.name}"`, await syncTeamMember(updated));
  };

  const handleDeleteUser = async (userId: string) => {
    setTeam((prev) => prev.filter((u) => u.id !== userId));
    reportIfError('user removal', await deleteTeamMember(userId));
  };

  const handleToggleRoleModule = async (roleId: RoleId, moduleId: ModuleId) => {
    let updatedRole: RoleDefinition | null = null;
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        const exists = r.allowedModules.includes(moduleId);
        const allowedModules = exists
          ? r.allowedModules.filter((m) => m !== moduleId)
          : [...r.allowedModules, moduleId];
        updatedRole = { ...r, allowedModules };
        return updatedRole;
      })
    );
    if (updatedRole) {
      reportIfError(`role "${roleId}"`, await syncRole(updatedRole));
    }
    void handleLogAction(`Toggled module ${moduleId}`, `Role: ${roleId}`);
  };

  const handleToggleRoleFlag = async (
    roleId: RoleId,
    flag: 'canViewFinancials' | 'canDelegateTasks' | 'canSwitchAllBusinesses'
  ) => {
    let updatedRole: RoleDefinition | null = null;
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        updatedRole = { ...r, [flag]: !r[flag] };
        return updatedRole;
      })
    );
    if (updatedRole) {
      reportIfError(`role "${roleId}"`, await syncRole(updatedRole));
    }
    void handleLogAction(`Updated ${flag}`, `Role: ${roleId}`);
  };

  const handleAddContent = async (item: ContentItem) => {
    setContentItems((prev) => [item, ...prev]);
    reportIfError(`content "${item.title}"`, await syncContentItem(item));
    void handleLogAction('Scheduled content', `${item.title} (${item.postDate})`);
    const assigned = getAssigneeList(item.assignees, item.assignedTo);
    const recipients = Array.from(
      new Set([...assigned, item.reviewer].filter((n): n is string => Boolean(n)))
    );
    for (const recipientName of recipients) {
      pushNotification({
        recipientName,
        title: 'Content Assigned',
        message: `${item.title} (${item.channel} · ${item.postDate})`,
        linkPath: `/b/${item.businessId}/content-planning/${item.id}`,
      });
    }
  };

  const handleUpdateContent = async (updated: ContentItem) => {
    setContentItems((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
    reportIfError(`content "${updated.title}"`, await syncContentItem(updated));
    void handleLogAction('Updated content', `${updated.title} (${updated.stage})`);
    const assigned = getAssigneeList(updated.assignees, updated.assignedTo);
    const recipients = Array.from(
      new Set([...assigned, updated.reviewer].filter((n): n is string => Boolean(n)))
    );
    for (const recipientName of recipients) {
      pushNotification({
        recipientName,
        title: 'Content Updated',
        message: `${updated.title} → ${updated.stage} (${updated.postDate})`,
        linkPath: `/b/${updated.businessId}/content-planning/${updated.id}`,
      });
    }
  };

  const notifyResearchProductMembers = (
    item: ProductResearchItem,
    title: string,
    message: string
  ) => {
    const assigned = getAssigneeList(item.assignees, item.assignedTo);
    const recipients = Array.from(
      new Set([...assigned, item.owner].filter((n) => Boolean(n)))
    );
    for (const recipientName of recipients) {
      pushNotification({
        recipientName,
        title,
        message,
        linkPath: `/b/${item.businessId}/product-research/${item.id}`,
      });
    }
  };

  const handleAddResearchProduct = async (item: ProductResearchItem) => {
    setResearchProducts((prev) => [item, ...prev]);
    reportIfError(
      `research product "${item.name}"`,
      await syncProductResearchItem(item)
    );
    void handleLogAction('Added research product', `${item.name} (${item.stage})`);
    notifyResearchProductMembers(
      item,
      'Assigned to Product Research',
      `${item.name} (${item.stage})`
    );
  };

  const handleUpdateResearchProduct = async (updated: ProductResearchItem) => {
    setResearchProducts((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    reportIfError(
      `research product "${updated.name}"`,
      await syncProductResearchItem(updated)
    );
    void handleLogAction('Updated research product', `${updated.name} (${updated.stage})`);
    notifyResearchProductMembers(
      updated,
      'Product Research Updated',
      `${updated.name} (${updated.stage})`
    );
  };

  const handleAddResearchTask = async (task: ProductResearchTask) => {
    setResearchTasks((prev) => [task, ...prev]);
    reportIfError(
      `research task "${task.title}"`,
      await syncProductResearchTask(task)
    );
    void handleLogAction('Added research task', `${task.title} (→ ${task.assignedTo})`);
    notifyAssignees(
      task.assignees,
      task.assignedTo,
      'New Research Task',
      `${task.title} (${task.priority})`,
      `/b/${task.businessId}/tasks/${task.id}`
    );
  };

  const handleUpdateResearchTask = async (updated: ProductResearchTask) => {
    setResearchTasks((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
    reportIfError(
      `research task "${updated.title}"`,
      await syncProductResearchTask(updated)
    );
    void handleLogAction('Updated research task', `${updated.title} → ${updated.status}`);
    notifyAssignees(
      updated.assignees,
      updated.assignedTo,
      'Research Task Updated',
      `${updated.title} → ${updated.status}`,
      `/b/${updated.businessId}/tasks/${updated.id}`
    );
  };

  const allowedBizIds = new Set(accessibleBusinesses.map((b) => b.id));
  const scopedTasks = hasFullPortfolioAccess
    ? tasks
    : tasks.filter((t) => allowedBizIds.has(t.businessId));
  const scopedResearchProducts = hasFullPortfolioAccess
    ? researchProducts
    : researchProducts.filter((p) => allowedBizIds.has(p.businessId));
  const scopedResearchTasks = hasFullPortfolioAccess
    ? researchTasks
    : researchTasks.filter((t) => allowedBizIds.has(t.businessId));

  // Strictly restrict task visibility: non-admin employees (or simulated non-admin role) only see tasks assigned to them or created by them
  const visibleTasks = isEffectiveAdmin
    ? scopedTasks
    : scopedTasks.filter((t) =>
        isTaskVisibleToUser(t.assignees, t.assignee, t.createdBy, currentUser.name)
      );
  const visibleResearchTasks = isEffectiveAdmin
    ? scopedResearchTasks
    : scopedResearchTasks.filter((t) =>
        isTaskVisibleToUser(t.assignees, t.assignedTo, t.createdBy, currentUser.name)
      );
  const scopedLeads = hasFullPortfolioAccess
    ? leads
    : leads.filter((l) => allowedBizIds.has(l.businessId));
  const scopedPayments = hasFullPortfolioAccess
    ? payments
    : payments.filter((p) => allowedBizIds.has(p.businessId));
  const scopedContent = hasFullPortfolioAccess
    ? contentItems
    : contentItems.filter((c) => allowedBizIds.has(c.businessId));
  const scopedProducts = hasFullPortfolioAccess
    ? products
    : products.filter((p) => allowedBizIds.has(p.businessId));

  const renderBusinessModule = () => {
    switch (activeModule) {
      case 'overview':
        return (
          <ExecutiveOverview
            businesses={accessibleBusinesses}
            activeBusiness={activeBusiness}
            activeRole={activeRole}
            tasks={visibleTasks}
            leads={scopedLeads}
            payments={scopedPayments}
            onSelectBusiness={handleSelectBusiness}
            onSelectModule={handleSelectModule}
          />
        );
      case 'my_day':
        return (
          <MyDayView
            businesses={accessibleBusinesses}
            activeBusiness={activeBusiness}
            activeRole={activeRole}
            currentUser={currentUser}
            dailyCheckins={dailyCheckins}
            tasks={visibleTasks}
            researchProducts={scopedResearchProducts}
            researchTasks={visibleResearchTasks}
            contentItems={scopedContent}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
            onToggleTask={handleToggleTask}
            onOpenCreateTask={() => setTaskModalOpen(true)}
          />
        );
      case 'product_research':
        return (
          <ProductResearchView
            activeBusiness={activeBusiness}
            businesses={accessibleBusinesses}
            roles={roles}
            team={team}
            currentUserName={currentUser.name}
            researchProducts={scopedResearchProducts}
            researchTasks={visibleResearchTasks}
            onAddResearchProduct={handleAddResearchProduct}
          />
        );
      case 'product_vault':
        return (
          <ProductVaultView
            businesses={accessibleBusinesses}
            activeBusiness={activeBusiness}
            products={scopedProducts}
            onAddProduct={handleAddProduct}
          />
        );
      case 'gtm':
        return <GtmStrategyView activeBusiness={activeBusiness} />;
      case 'leads':
        return (
          <LeadsView
            businesses={accessibleBusinesses}
            activeBusiness={activeBusiness}
            team={team}
            leads={scopedLeads}
            onAddLead={handleAddLead}
          />
        );
      case 'content_planning':
        return (
          <ContentPlanningView
            activeBusiness={activeBusiness}
            businesses={accessibleBusinesses}
            team={team}
            currentUserName={currentUser.name}
            contentItems={scopedContent}
            onAddContent={handleAddContent}
            onUpdateContent={handleUpdateContent}
            onSelectModule={handleSelectModule}
          />
        );
      case 'marketing_calendar':
        return (
          <MarketingCalendarView
            activeBusiness={activeBusiness}
            businesses={accessibleBusinesses}
            team={team}
            currentUserName={currentUser.name}
            contentItems={scopedContent}
            onAddContent={handleAddContent}
            onUpdateContent={handleUpdateContent}
            onSelectModule={handleSelectModule}
          />
        );
      case 'payments':
        return (
          <PaymentsView
            businesses={accessibleBusinesses}
            activeBusiness={activeBusiness}
            activeRole={activeRole}
            payments={scopedPayments}
            onAddPayment={handleAddPayment}
          />
        );
      case 'pnl':
        return (
          <PnLView
            businesses={accessibleBusinesses}
            activeBusiness={activeBusiness}
            activeRole={activeRole}
          />
        );
      case 'team_hierarchy':
        return (
          <TeamHierarchyView
            activeBusiness={activeBusiness}
            businesses={accessibleBusinesses}
            roles={roles}
            team={team}
          />
        );
      case 'audit_logs':
        return <AuditLogsView auditLogs={auditLogs} activeRole={activeRole} />;
      default:
        return <Navigate to={`/b/${activeBusiness.id}/overview`} replace />;
    }
  };

  const myNotifications = notifications.filter(
    (n) =>
      n.recipientName === currentUser.name ||
      (isEffectiveAdmin && n.recipientName === 'All')
  );

  const handleClickNotification = async (notif: AppNotification) => {
    if (!notif.isRead) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
      void markNotificationsRead([notif.id]);
    }
    if (notif.linkPath) {
      navigate(notif.linkPath);
    }
  };

  const handleMarkAllRead = () => {
    const unreadIds = myNotifications.filter((n) => !n.isRead).map((n) => n.id);
    if (unreadIds.length === 0) return;
    setNotifications((prev) =>
      prev.map((n) => (unreadIds.includes(n.id) ? { ...n, isRead: true } : n))
    );
    void markNotificationsRead(unreadIds);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 text-slate-900">
      <Sidebar
        businesses={accessibleBusinesses}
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
          activeRole={activeRole}
          currentUser={currentUser}
          notifications={myNotifications}
          onSelectRole={handleSelectRole}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onQuickCreateTask={() => setTaskModalOpen(true)}
          onClickNotification={handleClickNotification}
          onMarkAllRead={handleMarkAllRead}
          onLogout={handleLogout}
        />

        <main className="flex-1 overflow-y-auto p-5 lg:p-7">
          <div className="mx-auto max-w-7xl">
            {syncError && (
              <div className="mb-4 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
                <span>{syncError}</span>
                <button
                  onClick={() => setSyncError(null)}
                  className="ml-4 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}
            <Suspense
              fallback={
                <div className="py-12 text-center text-xs text-slate-400">
                  Loading module...
                </div>
              }
            >
              <Routes>
                <Route
                  path="/"
                  element={<Navigate to={`/b/${activeBusiness.id}/my-day`} replace />}
                />
                <Route path="/b/:businessId" element={<Navigate to="my-day" replace />} />
                <Route
                  path="/b/:businessId/tasks/:taskId"
                  element={
                    <TaskDetailView
                      businesses={accessibleBusinesses}
                      team={team}
                      currentUserName={currentUser.name}
                      tasks={visibleTasks}
                      researchTasks={visibleResearchTasks}
                      subtasks={taskSubtasks}
                      comments={taskComments}
                      onUpdateTask={handleUpdateTask}
                      onUpdateResearchTask={handleUpdateResearchTask}
                      onAddSubtask={handleAddSubtask}
                      onToggleSubtask={handleToggleSubtask}
                      onAddComment={handleAddComment}
                    />
                  }
                />
                <Route
                  path="/b/:businessId/product-research/:productId"
                  element={
                    <ProductResearchDetailView
                      businesses={accessibleBusinesses}
                      roles={roles}
                      team={team}
                      currentUserName={currentUser.name}
                      researchProducts={scopedResearchProducts}
                      researchTasks={visibleResearchTasks}
                      onUpdateResearchProduct={handleUpdateResearchProduct}
                      onAddResearchTask={handleAddResearchTask}
                      onUpdateResearchTask={handleUpdateResearchTask}
                    />
                  }
                />
                <Route
                  path="/b/:businessId/content-planning/:postId"
                  element={
                    <ContentPostDetailView
                      businesses={accessibleBusinesses}
                      team={team}
                      contentItems={scopedContent}
                      onUpdateContent={handleUpdateContent}
                    />
                  }
                />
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
                      onDeleteUser={handleDeleteUser}
                      onToggleRoleModule={handleToggleRoleModule}
                      onToggleRoleFlag={handleToggleRoleFlag}
                      onLogAction={handleLogAction}
                    />
                  }
                />
                <Route
                  path="*"
                  element={<Navigate to={`/b/${activeBusiness.id}/my-day`} replace />}
                />
              </Routes>
            </Suspense>
          </div>
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        businesses={accessibleBusinesses}
        activeRole={activeRole}
        onSelectBusiness={handleSelectBusiness}
        onSelectModule={handleSelectModule}
      />

      <DelegateTaskModal
        open={taskModalOpen}
        businesses={accessibleBusinesses}
        team={team}
        currentUserName={currentUser.name}
        defaultBusinessId={activeBusinessId}
        onClose={() => setTaskModalOpen(false)}
        onCreate={handleCreateTask}
      />
    </div>
  );
}

export default App;
