import { supabase } from './supabase';
import {
  AppNotification,
  AuditLogEntry,
  BusinessUnit,
  ContentItem,
  DailyCheckIn,
  LeadItem,
  PaymentRecord,
  ProductResearchItem,
  ProductResearchTask,
  ProductVaultItem,
  RoleDefinition,
  TaskComment,
  TaskItem,
  TaskSubtask,
  TeamNode,
} from '../types/crm';

export type DbSyncStatus = 'connecting' | 'connected' | 'schema_pending' | 'error';

export interface SyncResult {
  ok: boolean;
  error?: string;
}

let activeWrites = 0;
let lastWriteAt = 0;

function beginWrite() {
  activeWrites += 1;
  lastWriteAt = Date.now();
}

function endWrite() {
  activeWrites = Math.max(0, activeWrites - 1);
  lastWriteAt = Date.now();
}

export function isLocalWriteActive(): boolean {
  return activeWrites > 0 || Date.now() - lastWriteAt < 1500;
}

export async function verifyCrmLogin(
  email: string,
  password: string
): Promise<{ ok: boolean; user?: TeamNode; error?: string }> {
  try {
    const { data, error } = await supabase.rpc('verify_crm_login', {
      p_email: email.trim(),
      p_password: password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    const res = data as { ok: boolean; user?: TeamNode; error?: string } | null;
    if (!res || !res.ok || !res.user) {
      return { ok: false, error: res?.error || 'Invalid credentials.' };
    }
    return { ok: true, user: res.user };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to reach server.',
    };
  }
}

export async function fetchInitialCrmData(): Promise<{
  status: DbSyncStatus;
  businesses?: BusinessUnit[];
  roles?: RoleDefinition[];
  team?: TeamNode[];
  tasks?: TaskItem[];
  leads?: LeadItem[];
  payments?: PaymentRecord[];
  contentItems?: ContentItem[];
  products?: ProductVaultItem[];
  researchProducts?: ProductResearchItem[];
  researchTasks?: ProductResearchTask[];
  taskSubtasks?: TaskSubtask[];
  taskComments?: TaskComment[];
  dailyCheckins?: DailyCheckIn[];
  notifications?: AppNotification[];
  auditLogs?: AuditLogEntry[];
}> {
  try {
    const [
      bRes,
      rRes,
      tRes,
      taskRes,
      leadRes,
      payRes,
      contentRes,
      prodRes,
      resProdRes,
      resTaskRes,
      subtaskRes,
      commentRes,
      checkinRes,
      notifRes,
      audRes,
    ] = await Promise.all([
      supabase.from('businesses').select('*'),
      supabase.from('roles').select('*'),
      supabase
        .from('team_members')
        .select(
          'id, name, email, role_title, role_id, business_id, business_ids, reports_to, level, active_tasks, status'
        ),
      supabase.from('tasks').select('*'),
      supabase.from('leads').select('*'),
      supabase.from('payments').select('*'),
      supabase.from('content_items').select('*'),
      supabase.from('product_vault').select('*'),
      supabase
        .from('product_research_items')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('product_research_tasks')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('task_subtasks')
        .select('*')
        .order('created_at', { ascending: true }),
      supabase
        .from('task_comments')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('daily_checkins')
        .select('*')
        .order('checked_in_at', { ascending: false })
        .limit(100),
      supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200),
    ]);

    if (bRes.error) {
      const code = bRes.error.code ?? '';
      if (
        code === 'PGRST205' ||
        code === '42P01' ||
        bRes.error.message.includes('Could not find the table')
      ) {
        return { status: 'schema_pending' };
      }
      return { status: 'error' };
    }

    return {
      status: 'connected',
      businesses:
        bRes.data && bRes.data.length > 0
          ? bRes.data.map((r) => ({
              id: r.id,
              name: r.name,
              shortName: r.short_name,
              sector: r.sector,
              tagline: r.tagline,
              status: r.status,
              logoUrl: r.logo_url ?? undefined,
              badgeClass: r.badge_class,
              dotClass: r.dot_class,
              headcount: r.headcount,
              monthlyRevenue: Number(r.monthly_revenue),
              monthlyExpense: Number(r.monthly_expense),
              grossMarginPct: Number(r.gross_margin_pct),
              activeLeads: r.active_leads,
              paymentsCollectedMTD: Number(r.payments_collected_mtd),
              contextLabels: r.context_labels,
            }))
          : undefined,
      roles:
        rRes.data && rRes.data.length > 0
          ? rRes.data.map((r) => ({
              id: r.id,
              title: r.title,
              level: r.level,
              scope: r.scope,
              allowedModules: r.allowed_modules,
              canViewFinancials: r.can_view_financials,
              canDelegateTasks: r.can_delegate_tasks,
              canSwitchAllBusinesses: r.can_switch_all_businesses,
            }))
          : undefined,
      team: tRes.data
        ? tRes.data.map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            roleTitle: u.role_title,
            roleId: u.role_id,
            businessId: u.business_id,
            businessIds: Array.isArray(u.business_ids) ? u.business_ids : undefined,
            reportsTo: u.reports_to,
            level: u.level,
            activeTasks: u.active_tasks,
            status: u.status,
          }))
        : undefined,
      tasks:
        taskRes.data && taskRes.data.length > 0
          ? taskRes.data.map((t) => ({
              id: t.id,
              title: t.title,
              businessId: t.business_id,
              module: t.module,
              assignee: t.assignee,
              assignees: Array.isArray(t.assignees) ? t.assignees : undefined,
              createdBy: t.created_by || undefined,
              assigneeRole: t.assignee_role,
              dueTime: t.due_time,
              priority: t.priority,
              status: t.status,
              delegatedByFounder: t.delegated_by_founder,
              startDate: t.start_date ?? undefined,
              targetDate: t.target_date ?? undefined,
              estimatedHours:
                t.estimated_hours !== null && t.estimated_hours !== undefined
                  ? Number(t.estimated_hours)
                  : undefined,
              loggedMinutes:
                t.logged_minutes !== null && t.logged_minutes !== undefined
                  ? Number(t.logged_minutes)
                  : 0,
            }))
          : undefined,
      leads:
        leadRes.data && leadRes.data.length > 0
          ? leadRes.data.map((l) => ({
              id: l.id,
              name: l.name,
              company: l.company,
              businessId: l.business_id,
              stage: l.stage,
              value: Number(l.value),
              source: l.source,
              owner: l.owner,
              score: l.score,
              lastTouch: l.last_touch,
            }))
          : undefined,
      payments:
        payRes.data && payRes.data.length > 0
          ? payRes.data.map((p) => ({
              id: p.id,
              reference: p.reference,
              customer: p.customer,
              businessId: p.business_id,
              amount: Number(p.amount),
              method: p.method,
              status: p.status,
              date: p.date,
            }))
          : undefined,
      contentItems: contentRes.data
        ? contentRes.data.map((c) => ({
            id: c.id,
            serialNo: c.serial_no ?? undefined,
            title: c.title,
            businessId: c.business_id,
            channel: c.channel,
            format: c.format,
            postDate: c.post_date,
            stage: c.stage,
            owner: c.owner,
            assignedTo: c.assigned_to ?? undefined,
            assignees: Array.isArray(c.assignees) ? c.assignees : undefined,
            draftBody: c.draft_body ?? undefined,
            briefNotes: c.brief_notes ?? undefined,
            assetUrl: c.asset_url ?? undefined,
            reviewDate: c.review_date ?? undefined,
            reviewer: c.reviewer ?? undefined,
            reviewStatus: c.review_status ?? undefined,
            reviewNotes: c.review_notes ?? undefined,
          }))
        : undefined,
      products: prodRes.data
        ? prodRes.data.map((p) => ({
            id: p.id,
            skuOrCode: p.sku_or_code,
            name: p.name,
            businessId: p.business_id,
            category: p.category,
            unitPrice: Number(p.unit_price),
            unitCost: Number(p.unit_cost),
            marginPct: Number(p.margin_pct),
            status: p.status,
            specSummary: p.spec_summary,
          }))
        : undefined,
      researchProducts: resProdRes.data
        ? resProdRes.data.map((rp) => ({
            id: rp.id,
            name: rp.name,
            businessId: rp.business_id,
            category: rp.category,
            stage: rp.stage,
            owner: rp.owner,
            assignedTo: rp.assigned_to ?? undefined,
            assignees: Array.isArray(rp.assignees) ? rp.assignees : undefined,
            summary: rp.summary,
            workLog: rp.work_log,
          }))
        : undefined,
      researchTasks: resTaskRes.data
        ? resTaskRes.data.map((rt) => ({
            id: rt.id,
            productId: rt.product_id,
            businessId: rt.business_id,
            title: rt.title,
            assignedTo: rt.assigned_to,
            assignees: Array.isArray(rt.assignees) ? rt.assignees : undefined,
            createdBy: rt.created_by || undefined,
            priority: rt.priority,
            dueDate: rt.due_date ?? undefined,
            status: rt.status,
            notes: rt.notes ?? undefined,
            startDate: rt.start_date ?? undefined,
            targetDate: rt.target_date ?? undefined,
            estimatedHours:
              rt.estimated_hours !== null && rt.estimated_hours !== undefined
                ? Number(rt.estimated_hours)
                : undefined,
            loggedMinutes:
              rt.logged_minutes !== null && rt.logged_minutes !== undefined
                ? Number(rt.logged_minutes)
                : 0,
          }))
        : undefined,
      taskSubtasks: subtaskRes.data
        ? subtaskRes.data.map((s) => ({
            id: s.id,
            taskId: s.task_id,
            title: s.title,
            completed: Boolean(s.completed),
            assignedTo: s.assigned_to ?? undefined,
          }))
        : undefined,
      taskComments: commentRes.data
        ? commentRes.data.map((c) => ({
            id: c.id,
            taskId: c.task_id,
            author: c.author,
            kind: c.kind === 'Issue' ? 'Issue' : 'Update',
            body: c.body,
            minutesLogged:
              c.minutes_logged !== null && c.minutes_logged !== undefined
                ? Number(c.minutes_logged)
                : 0,
            createdAt: c.created_at,
          }))
        : undefined,
      dailyCheckins: checkinRes.data
        ? checkinRes.data.map((d) => ({
            id: d.id,
            userId: d.user_id,
            userName: d.user_name,
            businessId: d.business_id,
            workDate: d.work_date,
            checkedInAt: d.checked_in_at,
            checkedOutAt: d.checked_out_at ?? undefined,
            dayFocus: d.day_focus ?? '',
            status: d.status === 'Completed' ? 'Completed' : 'Active',
          }))
        : undefined,
      notifications: notifRes.data
        ? notifRes.data.map((n) => ({
            id: n.id,
            recipientName: n.recipient_name,
            actorName: n.actor_name,
            title: n.title,
            message: n.message,
            linkPath: n.link_path ?? undefined,
            isRead: Boolean(n.is_read),
            createdAt: n.created_at,
          }))
        : undefined,
      auditLogs: audRes.data
        ? audRes.data.map((a) => ({
            id: a.id,
            timestamp: a.timestamp,
            actor: a.actor,
            action: a.action,
            target: a.target,
          }))
        : undefined,
    };
  } catch {
    return { status: 'error' };
  }
}

export async function syncBusiness(b: BusinessUnit): Promise<SyncResult> {
  beginWrite();
  try {
    const payload = {
      id: b.id,
      name: b.name,
      short_name: b.shortName,
      sector: b.sector,
      tagline: b.tagline,
      status: b.status ?? 'Active',
      logo_url: b.logoUrl ?? null,
      badge_class: b.badgeClass,
      dot_class: b.dotClass,
      headcount: b.headcount,
      monthly_revenue: b.monthlyRevenue,
      monthly_expense: b.monthlyExpense,
      gross_margin_pct: b.grossMarginPct,
      active_leads: b.activeLeads,
      payments_collected_mtd: b.paymentsCollectedMTD,
      context_labels: b.contextLabels,
    };

    const { error } = await supabase.from('businesses').upsert(payload);
    if (error) {
      if (error.message.includes('logo_url')) {
        const { logo_url: _omit, ...fallback } = payload;
        const retry = await supabase.from('businesses').upsert(fallback);
        if (retry.error) return { ok: false, error: retry.error.message };
        return { ok: true };
      }
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncTeamMember(u: TeamNode): Promise<SyncResult> {
  beginWrite();
  try {
    const payload: Record<string, unknown> = {
      id: u.id,
      name: u.name,
      email: u.email,
      role_title: u.roleTitle,
      role_id: u.roleId,
      business_id: u.businessId,
      business_ids: u.businessIds ?? [],
      reports_to: u.reportsTo,
      level: u.level,
      active_tasks: u.activeTasks,
      status: u.status,
    };
    if (u.password !== undefined && u.password !== '') {
      payload.password = u.password;
    }
    const { error } = await supabase.from('team_members').upsert(payload);
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function deleteTeamMember(id: string): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncRole(r: RoleDefinition): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('roles').upsert({
      id: r.id,
      title: r.title,
      level: r.level,
      scope: r.scope,
      allowed_modules: r.allowedModules,
      can_view_financials: r.canViewFinancials,
      can_delegate_tasks: r.canDelegateTasks,
      can_switch_all_businesses: r.canSwitchAllBusinesses,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncTask(t: TaskItem): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('tasks').upsert({
      id: t.id,
      title: t.title,
      business_id: t.businessId,
      module: t.module,
      assignee: t.assignee,
      assignees: t.assignees ?? [],
      created_by: t.createdBy ?? '',
      assignee_role: t.assigneeRole,
      due_time: t.dueTime,
      priority: t.priority,
      status: t.status,
      delegated_by_founder: Boolean(t.delegatedByFounder),
      start_date: t.startDate || null,
      target_date: t.targetDate || null,
      estimated_hours: t.estimatedHours ?? 0,
      logged_minutes: t.loggedMinutes ?? 0,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncLead(l: LeadItem): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('leads').upsert({
      id: l.id,
      name: l.name,
      company: l.company,
      business_id: l.businessId,
      stage: l.stage,
      value: l.value,
      source: l.source,
      owner: l.owner,
      score: l.score,
      last_touch: l.lastTouch,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncPayment(p: PaymentRecord): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('payments').upsert({
      id: p.id,
      reference: p.reference,
      customer: p.customer,
      business_id: p.businessId,
      amount: p.amount,
      method: p.method,
      status: p.status,
      date: p.date,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncProductVaultItem(
  p: ProductVaultItem
): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('product_vault').upsert({
      id: p.id,
      sku_or_code: p.skuOrCode,
      name: p.name,
      business_id: p.businessId,
      category: p.category,
      unit_price: p.unitPrice,
      unit_cost: p.unitCost,
      margin_pct: p.marginPct,
      status: p.status,
      spec_summary: p.specSummary,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncProductResearchItem(
  p: ProductResearchItem
): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('product_research_items').upsert({
      id: p.id,
      name: p.name,
      business_id: p.businessId,
      category: p.category,
      stage: p.stage,
      owner: p.owner,
      assigned_to: p.assignedTo ?? null,
      assignees: p.assignees ?? [],
      summary: p.summary,
      work_log: p.workLog,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncProductResearchTask(
  t: ProductResearchTask
): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('product_research_tasks').upsert({
      id: t.id,
      product_id: t.productId,
      business_id: t.businessId,
      title: t.title,
      assigned_to: t.assignedTo,
      assignees: t.assignees ?? [],
      created_by: t.createdBy ?? '',
      priority: t.priority,
      due_date: t.dueDate || null,
      status: t.status,
      notes: t.notes ?? '',
      start_date: t.startDate || null,
      target_date: t.targetDate || null,
      estimated_hours: t.estimatedHours ?? 0,
      logged_minutes: t.loggedMinutes ?? 0,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncTaskSubtask(s: TaskSubtask): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('task_subtasks').upsert({
      id: s.id,
      task_id: s.taskId,
      title: s.title,
      completed: s.completed,
      assigned_to: s.assignedTo ?? null,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncTaskComment(c: TaskComment): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('task_comments').insert({
      id: c.id,
      task_id: c.taskId,
      author: c.author,
      kind: c.kind,
      body: c.body,
      minutes_logged: c.minutesLogged ?? 0,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncDailyCheckIn(d: DailyCheckIn): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('daily_checkins').upsert({
      id: d.id,
      user_id: d.userId,
      user_name: d.userName,
      business_id: d.businessId,
      work_date: d.workDate,
      checked_in_at: d.checkedInAt,
      checked_out_at: d.checkedOutAt ?? null,
      day_focus: d.dayFocus,
      status: d.status,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncNotification(n: AppNotification): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('notifications').upsert({
      id: n.id,
      recipient_name: n.recipientName,
      actor_name: n.actorName,
      title: n.title,
      message: n.message,
      link_path: n.linkPath ?? null,
      is_read: n.isRead,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function markNotificationsRead(ids: string[]): Promise<SyncResult> {
  if (ids.length === 0) return { ok: true };
  beginWrite();
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .in('id', ids);
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncContentItem(c: ContentItem): Promise<SyncResult> {
  beginWrite();
  try {
    const fullPayload = {
      id: c.id,
      serial_no: c.serialNo ?? null,
      title: c.title,
      business_id: c.businessId,
      channel: c.channel,
      format: c.format,
      post_date: c.postDate,
      stage: c.stage,
      owner: c.owner,
      assigned_to: c.assignedTo ?? null,
      assignees: c.assignees ?? [],
      draft_body: c.draftBody ?? null,
      brief_notes: c.briefNotes ?? null,
      asset_url: c.assetUrl ?? null,
      review_date: c.reviewDate ?? null,
      reviewer: c.reviewer ?? null,
      review_status: c.reviewStatus ?? 'Pending',
      review_notes: c.reviewNotes ?? null,
    };

    const { error } = await supabase.from('content_items').upsert(fullPayload);
    if (error) {
      const retry = await supabase.from('content_items').upsert({
        id: c.id,
        title: c.title,
        business_id: c.businessId,
        channel: c.channel,
        format: c.format,
        post_date: c.postDate,
        stage: c.stage,
        owner: c.owner,
      });
      return retry.error ? { ok: false, error: retry.error.message } : { ok: true };
    }
    return { ok: true };
  } finally {
    endWrite();
  }
}

export async function syncAuditLog(a: AuditLogEntry): Promise<SyncResult> {
  beginWrite();
  try {
    const { error } = await supabase.from('audit_logs').insert({
      id: a.id,
      timestamp: a.timestamp,
      actor: a.actor,
      action: a.action,
      target: a.target,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } finally {
    endWrite();
  }
}

export function subscribeToCrmChanges(onRemoteChange: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const scheduleSync = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      if (isLocalWriteActive()) {
        scheduleSync();
        return;
      }
      onRemoteChange();
    }, 1000);
  };

  const channel = supabase
    .channel('strata-crm-realtime')
    .on('postgres_changes', { event: '*', schema: 'public' }, () => {
      scheduleSync();
    })
    .subscribe();

  return () => {
    if (timer) clearTimeout(timer);
    void supabase.removeChannel(channel);
  };
}
