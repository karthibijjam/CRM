export type BusinessId = string;

export type BusinessSector = 'Portfolio' | 'FMCG' | 'B2B SaaS' | 'DevTools' | 'D2C' | 'Services';

export type RoleId =
  | 'founder'
  | 'co_founder'
  | 'bu_head'
  | 'growth_lead'
  | 'product_lead'
  | 'ops_rep';

export type ModuleId =
  | 'overview'
  | 'my_day'
  | 'product_research'
  | 'product_vault'
  | 'gtm'
  | 'leads'
  | 'content_planning'
  | 'marketing_calendar'
  | 'payments'
  | 'pnl'
  | 'team_hierarchy'
  | 'audit_logs'
  | 'admin';

export interface BusinessUnit {
  id: BusinessId;
  name: string;
  shortName: string;
  sector: BusinessSector;
  tagline: string;
  status?: 'Active' | 'Incubating' | 'Paused';
  enabledModules?: ModuleId[];
  logoUrl?: string;
  badgeClass: string;
  dotClass: string;
  headcount: number;
  monthlyRevenue: number;
  monthlyExpense: number;
  grossMarginPct: number;
  activeLeads: number;
  paymentsCollectedMTD: number;
  contextLabels: {
    leadEntity: string;
    productEntity: string;
    gtmFocus: string;
    marketingChannel: string;
    revenueMetric: string;
  };
}

export interface RoleDefinition {
  id: RoleId;
  title: string;
  level: string;
  scope: string;
  allowedModules: ModuleId[];
  canViewFinancials: boolean;
  canDelegateTasks: boolean;
  canSwitchAllBusinesses: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  businessId: Exclude<BusinessId, 'all'>;
  module: ModuleId;
  assignee: string;
  assignees?: string[];
  createdBy?: string;
  assigneeRole: string;
  dueTime: string;
  priority: 'P0' | 'P1' | 'P2';
  status: 'In Progress' | 'Scheduled' | 'Blocked' | 'Done';
  delegatedByFounder?: boolean;
  startDate?: string;
  targetDate?: string;
  estimatedHours?: number;
  loggedMinutes?: number;
}

export interface LeadItem {
  id: string;
  name: string;
  company: string;
  businessId: Exclude<BusinessId, 'all'>;
  stage: 'New' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won';
  value: number;
  source: string;
  owner: string;
  score: number;
  lastTouch: string;
}

export interface PaymentRecord {
  id: string;
  reference: string;
  customer: string;
  businessId: Exclude<BusinessId, 'all'>;
  amount: number;
  method: 'Stripe' | 'Wire / ACH' | 'Razorpay' | 'Distributor Net-30';
  status: 'Settled' | 'Pending' | 'Overdue';
  date: string;
}

export interface PnLLineItem {
  category: string;
  group: 'Revenue' | 'COGS' | 'OpEx' | 'Net';
  byBusiness: Record<Exclude<BusinessId, 'all'>, number>;
}

export interface ProductVaultItem {
  id: string;
  skuOrCode: string;
  name: string;
  businessId: Exclude<BusinessId, 'all'>;
  category: string;
  unitPrice: number;
  unitCost: number;
  marginPct: number;
  status: 'Active' | 'R&D' | 'Scaling';
  specSummary: string;
}

export type ProductResearchStage =
  | 'Discovery'
  | 'Formulation / Prototyping'
  | 'Market Validation'
  | 'Lab / Beta Testing'
  | 'Ready for Vault';

export type ProductResearchTaskStatus =
  | 'To Do'
  | 'In Progress'
  | 'Blocked'
  | 'Done';

export interface ProductResearchItem {
  id: string;
  name: string;
  businessId: Exclude<BusinessId, 'all'>;
  category: string;
  stage: ProductResearchStage;
  owner: string;
  assignedTo?: string;
  assignees?: string[];
  summary: string;
  workLog: string;
}

export interface ProductResearchTask {
  id: string;
  productId: string;
  businessId: Exclude<BusinessId, 'all'>;
  title: string;
  assignedTo: string;
  assignees?: string[];
  createdBy?: string;
  priority: 'P0' | 'P1' | 'P2';
  dueDate?: string;
  status: ProductResearchTaskStatus;
  notes?: string;
  startDate?: string;
  targetDate?: string;
  estimatedHours?: number;
  loggedMinutes?: number;
}

export interface TaskSubtask {
  id: string;
  taskId: string;
  title: string;
  completed: boolean;
  assignedTo?: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  author: string;
  kind: 'Update' | 'Issue';
  body: string;
  minutesLogged?: number;
  createdAt: string;
}

export interface DailyCheckIn {
  id: string;
  userId: string;
  userName: string;
  businessId: BusinessId;
  workDate: string; // YYYY-MM-DD
  checkedInAt: string;
  checkedOutAt?: string;
  dayFocus: string;
  status: 'Active' | 'Completed';
}

export interface AppNotification {
  id: string;
  recipientName: string;
  actorName: string;
  title: string;
  message: string;
  linkPath?: string;
  isRead: boolean;
  createdAt: string;
}

export interface TeamNode {
  id: string;
  name: string;
  email: string;
  password?: string;
  roleTitle: string;
  roleId: RoleId;
  businessId: BusinessId;
  businessIds?: BusinessId[];
  reportsTo: string | null;
  level: 1 | 2 | 3;
  activeTasks: number;
  status: 'Active' | 'Invited' | 'Suspended';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
}

export type ContentStage = 'Drafting' | 'In Review' | 'Approved' | 'Scheduled' | 'Published';

export type ReviewStatus = 'Pending' | 'Changes Requested' | 'Approved';

export interface ContentItem {
  id: string;
  serialNo?: number;
  title: string;
  businessId: Exclude<BusinessId, 'all'>;
  channel: 'Instagram' | 'YouTube' | 'LinkedIn' | 'Blog / Docs' | 'Meta Ads' | 'Email';
  format: string;
  postDate: string; // YYYY-MM-DD
  stage: ContentStage;
  owner: string;
  assignedTo?: string;
  assignees?: string[];
  draftBody?: string;
  briefNotes?: string;
  assetUrl?: string;
  reviewDate?: string;
  reviewer?: string;
  reviewStatus?: ReviewStatus;
  reviewNotes?: string;
}
