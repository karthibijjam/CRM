import {
  LayoutDashboard,
  CalendarCheck2,
  FlaskConical,
  Database,
  Rocket,
  Users,
  FileText,
  CalendarDays,
  CreditCard,
  TrendingUp,
  Network,
  History,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { ModuleId } from '../types/crm';

export interface NavItem {
  id: ModuleId;
  label: string;
  shortDesc: string;
  icon: LucideIcon;
  group:
    | 'Command & Execution'
    | 'Product & Strategy'
    | 'Growth & Revenue'
    | 'Content & Marketing'
    | 'Finance & Governance';
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'my_day',
    label: 'My Day & Tasks',
    shortDesc: 'Daily check-in, planner & team task delegation',
    icon: CalendarCheck2,
    group: 'Command & Execution',
  },
  {
    id: 'overview',
    label: 'Executive Overview',
    shortDesc: 'Portfolio & business unit command center',
    icon: LayoutDashboard,
    group: 'Command & Execution',
  },
  {
    id: 'product_research',
    label: 'Product Research',
    shortDesc: 'Market intel, R&D & competitor teardown',
    icon: FlaskConical,
    group: 'Product & Strategy',
  },
  {
    id: 'product_vault',
    label: 'Product Data Vault',
    shortDesc: 'Master SKUs, specs, BOM & SaaS tiers',
    icon: Database,
    group: 'Product & Strategy',
  },
  {
    id: 'gtm',
    label: 'GTM Strategy',
    shortDesc: 'Launch playbooks, channels & milestones',
    icon: Rocket,
    group: 'Product & Strategy',
  },
  {
    id: 'leads',
    label: 'Leads & Pipeline',
    shortDesc: 'Multi-stage deals, scoring & attribution',
    icon: Users,
    group: 'Growth & Revenue',
  },
  {
    id: 'content_planning',
    label: 'Content Planning',
    shortDesc: 'Editorial pipeline, briefs & approvals',
    icon: FileText,
    group: 'Content & Marketing',
  },
  {
    id: 'marketing_calendar',
    label: 'Marketing Calendar',
    shortDesc: 'Monthly posting schedule & campaign dates',
    icon: CalendarDays,
    group: 'Content & Marketing',
  },
  {
    id: 'payments',
    label: 'Payments & Billing',
    shortDesc: 'Collections, invoices & settlement tracking',
    icon: CreditCard,
    group: 'Finance & Governance',
  },
  {
    id: 'pnl',
    label: 'P&L & Unit Economics',
    shortDesc: 'Consolidated & per-business profit/loss',
    icon: TrendingUp,
    group: 'Finance & Governance',
  },
  {
    id: 'team_hierarchy',
    label: 'Team & Hierarchy',
    shortDesc: 'Multi-level org tree & role permissions',
    icon: Network,
    group: 'Finance & Governance',
  },
  {
    id: 'audit_logs',
    label: 'Audit Logs',
    shortDesc: 'Full activity history across all users & startups',
    icon: History,
    group: 'Finance & Governance',
  },
  {
    id: 'admin',
    label: 'Admin Control Panel',
    shortDesc: 'Manage startups, users, RBAC & settings',
    icon: Settings,
    group: 'Finance & Governance',
  },
];

export const NAV_GROUPS: NavItem['group'][] = [
  'Command & Execution',
  'Product & Strategy',
  'Growth & Revenue',
  'Content & Marketing',
  'Finance & Governance',
];

export const MODULE_TO_SLUG: Record<ModuleId, string> = {
  overview: 'overview',
  my_day: 'my-day',
  product_research: 'product-research',
  product_vault: 'product-vault',
  gtm: 'gtm-strategy',
  leads: 'leads',
  content_planning: 'content-planning',
  marketing_calendar: 'marketing-calendar',
  payments: 'payments',
  pnl: 'pnl',
  team_hierarchy: 'team-hierarchy',
  audit_logs: 'audit-logs',
  admin: 'admin',
};

export const SLUG_TO_MODULE: Record<string, ModuleId> = Object.fromEntries(
  Object.entries(MODULE_TO_SLUG).map(([k, v]) => [v, k as ModuleId])
) as Record<string, ModuleId>;

export function getModulePath(businessId: string, moduleId: ModuleId): string {
  if (moduleId === 'admin') {
    return '/admin/startups';
  }
  return `/b/${businessId}/${MODULE_TO_SLUG[moduleId] ?? 'overview'}`;
}
