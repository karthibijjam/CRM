import { supabase } from './supabase';
import {
  AuditLogEntry,
  BusinessUnit,
  ContentItem,
  LeadItem,
  PaymentRecord,
  ProductVaultItem,
  RoleDefinition,
  TaskItem,
  TeamNode,
} from '../types/crm';

export type DbSyncStatus = 'connecting' | 'connected' | 'schema_pending' | 'error';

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
  auditLogs?: AuditLogEntry[];
}> {
  try {
    const [bRes, rRes, tRes, taskRes, leadRes, payRes, contentRes, prodRes, audRes] =
      await Promise.all([
        supabase.from('businesses').select('*'),
        supabase.from('roles').select('*'),
        supabase.from('team_members').select('*'),
        supabase.from('tasks').select('*'),
        supabase.from('leads').select('*'),
        supabase.from('payments').select('*'),
        supabase.from('content_items').select('*'),
        supabase.from('product_vault').select('*'),
        supabase
          .from('audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(30),
      ]);

    // If businesses table doesn't exist yet (404 / PGRST205 / 42P01), schema is pending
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
              accentColor: r.accent_color,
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
            password: u.password ?? undefined,
            roleTitle: u.role_title,
            roleId: u.role_id,
            businessId: u.business_id,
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
              assigneeRole: t.assignee_role,
              dueTime: t.due_time,
              priority: t.priority,
              status: t.status,
              delegatedByFounder: t.delegated_by_founder,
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
            title: c.title,
            businessId: c.business_id,
            channel: c.channel,
            format: c.format,
            postDate: c.post_date,
            stage: c.stage,
            owner: c.owner,
            assignedTo: c.assigned_to ?? undefined,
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

export async function syncBusiness(b: BusinessUnit) {
  const payload = {
    id: b.id,
    name: b.name,
    short_name: b.shortName,
    sector: b.sector,
    tagline: b.tagline,
    status: b.status ?? 'Active',
    accent_color: b.accentColor,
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
    console.error('Supabase syncBusiness error:', error.message);
    if (error.message.includes('logo_url')) {
      const { logo_url: _omit, ...fallback } = payload;
      await supabase.from('businesses').upsert(fallback);
    }
  }
}

export async function syncTeamMember(u: TeamNode) {
  await supabase.from('team_members').upsert({
    id: u.id,
    name: u.name,
    email: u.email,
    password: u.password ?? null,
    role_title: u.roleTitle,
    role_id: u.roleId,
    business_id: u.businessId,
    reports_to: u.reportsTo,
    level: u.level,
    active_tasks: u.activeTasks,
    status: u.status,
  });
}

export async function syncRole(r: RoleDefinition) {
  await supabase.from('roles').upsert({
    id: r.id,
    title: r.title,
    level: r.level,
    scope: r.scope,
    allowed_modules: r.allowedModules,
    can_view_financials: r.canViewFinancials,
    can_delegate_tasks: r.canDelegateTasks,
    can_switch_all_businesses: r.canSwitchAllBusinesses,
  });
}

export async function syncTask(t: TaskItem) {
  await supabase.from('tasks').upsert({
    id: t.id,
    title: t.title,
    business_id: t.businessId,
    module: t.module,
    assignee: t.assignee,
    assignee_role: t.assigneeRole,
    due_time: t.dueTime,
    priority: t.priority,
    status: t.status,
    delegated_by_founder: Boolean(t.delegatedByFounder),
  });
}

export async function syncContentItem(c: ContentItem) {
  const fullPayload = {
    id: c.id,
    title: c.title,
    business_id: c.businessId,
    channel: c.channel,
    format: c.format,
    post_date: c.postDate,
    stage: c.stage,
    owner: c.owner,
    assigned_to: c.assignedTo ?? null,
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
    console.error('Supabase syncContentItem error:', error.message);
    // Fallback to base columns if extended columns migration hasn't been run yet
    await supabase.from('content_items').upsert({
      id: c.id,
      title: c.title,
      business_id: c.businessId,
      channel: c.channel,
      format: c.format,
      post_date: c.postDate,
      stage: c.stage,
      owner: c.owner,
    });
  }
}

export async function syncAuditLog(a: AuditLogEntry) {
  await supabase.from('audit_logs').insert({
    id: a.id,
    timestamp: a.timestamp,
    actor: a.actor,
    action: a.action,
    target: a.target,
  });
}

export function subscribeToCrmChanges(onRemoteChange: () => void): () => void {
  const channel = supabase
    .channel('strata-crm-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public' },
      () => {
        onRemoteChange();
      }
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
