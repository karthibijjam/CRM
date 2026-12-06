import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, ExternalLink, FlaskConical, Lock, Plus, ShieldCheck, X } from 'lucide-react';
import {
  BusinessId,
  BusinessUnit,
  ContentItem,
  DailyCheckIn,
  LeadItem,
  PaymentRecord,
  ProductResearchItem,
  ProductResearchTask,
  RoleDefinition,
  TaskItem,
  TeamNode,
} from '../../types/crm';

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);

const findBiz = (businesses: BusinessUnit[], id: BusinessId) =>
  businesses.find((b) => b.id === id) ?? businesses[0];

const getTodayDateStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
};

/* 1. MY DAY & TEAM TASK DELEGATION */
export const MyDayView: React.FC<{
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  activeRole: RoleDefinition;
  currentUser: TeamNode;
  dailyCheckins: DailyCheckIn[];
  tasks: TaskItem[];
  researchProducts: ProductResearchItem[];
  researchTasks: ProductResearchTask[];
  contentItems: ContentItem[];
  onCheckIn: (dayFocus: string) => void;
  onCheckOut: (checkin: DailyCheckIn) => void;
  onToggleTask: (id: string) => void;
  onOpenCreateTask: () => void;
}> = ({
  businesses,
  activeBusiness,
  activeRole,
  currentUser,
  dailyCheckins,
  tasks,
  researchProducts,
  researchTasks,
  contentItems,
  onCheckIn,
  onCheckOut,
  onToggleTask,
  onOpenCreateTask,
}) => {
  const navigate = useNavigate();
  const [focusInput, setFocusInput] = useState('');
  const todayStr = getTodayDateStr();

  const myTodayCheckin = dailyCheckins.find(
    (c) => c.userId === currentUser.id && c.workDate === todayStr
  );
  const teamTodayCheckins = dailyCheckins.filter((c) => c.workDate === todayStr);

  const scoped = (
    activeBusiness.id === 'all'
      ? tasks
      : tasks.filter((t) => t.businessId === activeBusiness.id)
  )
    .slice()
    .sort((a, b) => Number(a.status === 'Done') - Number(b.status === 'Done'));
  const openCount = scoped.filter((t) => t.status !== 'Done').length;
  const doneCount = scoped.length - openCount;

  const isNameInList = (list: string[] | undefined, str: string | undefined, target: string) => {
    if (list && list.includes(target)) return true;
    return (str ?? '')
      .split(',')
      .map((s) => s.trim())
      .includes(target);
  };

  const myResearchProducts = researchProducts.filter(
    (p) =>
      (activeBusiness.id === 'all' || p.businessId === activeBusiness.id) &&
      (p.owner === currentUser.name || isNameInList(p.assignees, p.assignedTo, currentUser.name))
  );

  const myResearchTasks = researchTasks.filter(
    (t) =>
      (activeBusiness.id === 'all' || t.businessId === activeBusiness.id) &&
      (t.createdBy === currentUser.name ||
        isNameInList(t.assignees, t.assignedTo, currentUser.name))
  );

  const myContentItems = contentItems
    .filter(
      (c) =>
        (activeBusiness.id === 'all' || c.businessId === activeBusiness.id) &&
        (isNameInList(c.assignees, c.assignedTo, currentUser.name) ||
          c.owner === currentUser.name ||
          c.reviewer === currentUser.name)
    )
    .sort((a, b) => {
      const aToday = a.postDate === todayStr || a.reviewDate === todayStr ? 0 : 1;
      const bToday = b.postDate === todayStr || b.reviewDate === todayStr ? 0 : 1;
      if (aToday !== bToday) return aToday - bToday;
      return a.postDate.localeCompare(b.postDate);
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">My Day &amp; Tasks</h1>
          <p className="text-sm text-slate-500">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}{' '}
            · Daily check-in &amp; task execution
          </p>
        </div>
        {activeRole.canDelegateTasks && (
          <button
            onClick={onOpenCreateTask}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Assign New Task
          </button>
        )}
      </div>

      {/* Daily Check-In Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        {!myTodayCheckin ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCheckIn(focusInput.trim());
              setFocusInput('');
            }}
            className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
          >
            <div className="flex-1">
              <div className="text-sm font-semibold text-slate-900">
                Good{' '}
                {new Date().getHours() < 12
                  ? 'Morning'
                  : new Date().getHours() < 17
                  ? 'Afternoon'
                  : 'Evening'}
                , {currentUser.name}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Check in to start your workday and log your main focus.
              </p>
              <input
                value={focusInput}
                onChange={(e) => setFocusInput(e.target.value)}
                placeholder="What is your main focus today? (optional)"
                className="mt-2.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:outline-none sm:max-w-md"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" /> Check In &amp; Start My Day
            </button>
          </form>
        ) : (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    myTodayCheckin.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {myTodayCheckin.status === 'Active' ? 'Checked In · Day Active' : 'Day Completed'}
                </span>
                <span className="text-xs text-slate-500">
                  Started at{' '}
                  <strong className="text-slate-800">
                    {new Date(myTodayCheckin.checkedInAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </strong>
                  {myTodayCheckin.checkedOutAt && (
                    <>
                      {' '}
                      · Ended at{' '}
                      <strong className="text-slate-800">
                        {new Date(myTodayCheckin.checkedOutAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </strong>
                    </>
                  )}
                </span>
              </div>
              {myTodayCheckin.dayFocus && (
                <p className="mt-1.5 text-xs text-slate-600">
                  Today&apos;s Focus: <strong className="text-slate-900">{myTodayCheckin.dayFocus}</strong>
                </p>
              )}
            </div>

            {myTodayCheckin.status === 'Active' && (
              <button
                type="button"
                onClick={() => onCheckOut(myTodayCheckin)}
                className="shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                End Day / Check Out
              </button>
            )}
          </div>
        )}

        {/* Team Check-Ins Summary for Leadership */}
        {(activeRole.id === 'founder' ||
          activeRole.id === 'co_founder' ||
          activeRole.id === 'bu_head') &&
          teamTodayCheckins.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Team Checked In Today ({teamTodayCheckins.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {teamTodayCheckins.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        c.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    <strong className="font-medium text-slate-900">{c.userName}</strong>
                    <span className="text-slate-400">
                      {new Date(c.checkedInAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>Today&apos;s Queue ({openCount} open)</span>
          {doneCount > 0 && (
            <span className="text-[11px] font-medium normal-case text-emerald-600">
              {doneCount} completed
            </span>
          )}
        </div>
        <div className="divide-y divide-slate-100">
          {scoped.map((task) => {
            const biz = findBiz(businesses, task.businessId);
            return (
              <div
                key={task.id}
                onClick={() => navigate(`/b/${activeBusiness.id}/tasks/${task.id}`)}
                className="flex cursor-pointer flex-col justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTask(task.id);
                    }}
                    className="mt-0.5 text-slate-400 hover:text-emerald-600"
                    title="Toggle Done"
                  >
                    <CheckCircle2
                      className={`h-5 w-5 ${
                        task.status === 'Done' ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                    />
                  </button>
                  <div>
                    <div
                      className={`text-sm font-medium ${
                        task.status === 'Done'
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${biz.badgeClass}`}
                      >
                        {biz.shortName}
                      </span>
                      <span>Assignee: {task.assignee}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {task.dueTime}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {task.status}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      task.priority === 'P0'
                        ? 'bg-rose-50 text-rose-700'
                        : task.priority === 'P1'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {task.priority}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-300" />
                </div>
              </div>
            );
          })}
          {scoped.length === 0 && (
            <div className="px-5 py-10 text-center text-xs text-slate-400">
              No tasks scheduled yet for {activeBusiness.shortName}. Click &ldquo;Assign New Task&rdquo; to delegate work.
            </div>
          )}
        </div>
      </div>

      {/* Product Research Assigned / Tagged to Current User */}
      {(myResearchProducts.length > 0 || myResearchTasks.length > 0) && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <FlaskConical className="h-3.5 w-3.5 text-indigo-600" />
              Product Research Assigned ({myResearchProducts.length} products · {myResearchTasks.length} tasks)
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {myResearchProducts.map((p) => {
              const biz = findBiz(businesses, p.businessId);
              const assignedLabel =
                p.assignees && p.assignees.length > 0
                  ? p.assignees.join(', ')
                  : p.assignedTo || 'Unassigned';
              return (
                <div
                  key={`pr-${p.id}`}
                  onClick={() => navigate(`/b/${p.businessId}/product-research/${p.id}`)}
                  className="flex cursor-pointer flex-col justify-between gap-2 px-5 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                        Product Heading
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{p.name}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${biz.badgeClass}`}>
                        {biz.shortName}
                      </span>
                      <span>Lead: {p.owner}</span>
                      <span>· Team: {assignedLabel}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {p.stage}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-300" />
                  </div>
                </div>
              );
            })}
            {myResearchTasks.map((rt) => {
              const biz = findBiz(businesses, rt.businessId);
              const parentProd = researchProducts.find((p) => p.id === rt.productId);
              return (
                <div
                  key={`rt-${rt.id}`}
                  onClick={() => navigate(`/b/${rt.businessId}/tasks/${rt.id}`)}
                  className="flex cursor-pointer flex-col justify-between gap-2 px-5 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                        R&amp;D Task
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          rt.status === 'Done' ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {rt.title}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${biz.badgeClass}`}>
                        {biz.shortName}
                      </span>
                      {parentProd && <span>Product: {parentProd.name}</span>}
                      <span>Assignee: {rt.assignedTo}</span>
                      {rt.dueDate && <span>· Due: {rt.dueDate}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {rt.status}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                        rt.priority === 'P0'
                          ? 'bg-rose-50 text-rose-700'
                          : rt.priority === 'P1'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {rt.priority}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-300" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Content Planning Assigned to Current User */}
      {myContentItems.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" />
              Content Planning Assigned ({myContentItems.length})
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {myContentItems.map((c) => {
              const biz = findBiz(businesses, c.businessId);
              const isForToday = c.postDate === todayStr || c.reviewDate === todayStr;
              return (
                <div
                  key={`cnt-${c.id}`}
                  onClick={() => navigate(`/b/${c.businessId}/content-planning/${c.id}`)}
                  className="flex cursor-pointer flex-col justify-between gap-2 px-5 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      {isForToday && (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Today
                        </span>
                      )}
                      <span className="text-sm font-medium text-slate-900">{c.title}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${biz.badgeClass}`}>
                        {biz.shortName}
                      </span>
                      <span>
                        {c.channel} · {c.format}
                      </span>
                      <span>· Post Date: {c.postDate}</span>
                      {c.assignedTo && <span>· Assigned: {c.assignedTo}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {c.stage}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-300" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* 2. LEADS & PIPELINE */
export const LeadsView: React.FC<{
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  team: TeamNode[];
  leads: LeadItem[];
  onAddLead: (lead: LeadItem) => void;
}> = ({ businesses, activeBusiness, team, leads, onAddLead }) => {
  const [stageFilter, setStageFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const operatingCompanies = businesses.filter((b) => b.id !== 'all');

  const [lName, setLName] = useState('');
  const [lCompany, setLCompany] = useState('');
  const [lBizId, setLBizId] = useState<Exclude<BusinessId, 'all'>>(
    activeBusiness.id === 'all' ? operatingCompanies[0]?.id ?? 'all' : activeBusiness.id
  );
  const [lStage, setLStage] = useState<LeadItem['stage']>('New');
  const [lValue, setLValue] = useState('0');
  const [lSource, setLSource] = useState('Inbound');
  const [lOwner, setLOwner] = useState(team[0]?.name ?? '');

  const scoped = leads.filter(
    (l) =>
      (activeBusiness.id === 'all' || l.businessId === activeBusiness.id) &&
      (stageFilter === 'All' || l.stage === stageFilter)
  );

  const stages = ['All', 'New', 'Qualified', 'Proposal', 'Negotiation', 'Won'];

  const handleSaveLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lName.trim() || !lCompany.trim()) return;
    onAddLead({
      id: `l-${Date.now()}`,
      name: lName.trim(),
      company: lCompany.trim(),
      businessId: lBizId,
      stage: lStage,
      value: Number(lValue) || 0,
      source: lSource.trim() || 'Inbound',
      owner: lOwner || team[0]?.name || 'Founder',
      score: 75,
      lastTouch: 'Just now',
    });
    setLName('');
    setLCompany('');
    setLValue('0');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Leads &amp; Revenue Pipeline</h1>
          <p className="text-sm text-slate-500">
            Context: {activeBusiness.contextLabels.leadEntity}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {stages.map((st) => (
              <button
                key={st}
                onClick={() => setStageFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  stageFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setLBizId(
                activeBusiness.id === 'all'
                  ? operatingCompanies[0]?.id ?? 'all'
                  : activeBusiness.id
              );
              setLOwner(team[0]?.name ?? '');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add Lead
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Account / Contact</th>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3">Stage</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3 text-right">Deal Value</th>
              <th className="px-4 py-3 text-right">Score</th>
              <th className="px-5 py-3 text-right">Owner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {scoped.map((lead) => {
              const biz = findBiz(businesses, lead.businessId);
              return (
                <tr key={lead.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-slate-900">{lead.company}</div>
                    <div className="text-xs text-slate-500">{lead.name}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${biz.badgeClass}`}
                    >
                      {biz.shortName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {lead.stage}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{lead.source}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {fmtCurrency(lead.value)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-xs font-semibold text-emerald-600 tabular-nums">
                    {lead.score}/100
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-slate-600">{lead.owner}</td>
                </tr>
              );
            })}
            {scoped.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-xs text-slate-400">
                  No leads added yet for {activeBusiness.shortName}. Click &ldquo;Add Lead&rdquo; to create your first opportunity.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">Add New Lead</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveLead} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Contact Name</label>
                  <input required value={lName} onChange={(e) => setLName(e.target.value)} placeholder="e.g., Rahul Sharma" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Company / Account</label>
                  <input required value={lCompany} onChange={(e) => setLCompany(e.target.value)} placeholder="e.g., FreshMart Retail" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Business Unit</label>
                  <select value={lBizId} onChange={(e) => setLBizId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800">
                    {operatingCompanies.length === 0 && <option value="all">Group Portfolio</option>}
                    {operatingCompanies.map((b) => <option key={b.id} value={b.id}>{b.shortName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Deal Value (₹)</label>
                  <input type="number" min={0} value={lValue} onChange={(e) => setLValue(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Stage</label>
                  <select value={lStage} onChange={(e) => setLStage(e.target.value as LeadItem['stage'])} className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-slate-800">
                    {stages.filter((s) => s !== 'All').map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Source</label>
                  <input value={lSource} onChange={(e) => setLSource(e.target.value)} className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-slate-900" />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Owner</label>
                  <select value={lOwner} onChange={(e) => setLOwner(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-slate-800">
                    {team.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600">Cancel</button>
                <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800">Save Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* 3. PAYMENTS & BILLING */
export const PaymentsView: React.FC<{
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  activeRole: RoleDefinition;
  payments: PaymentRecord[];
  onAddPayment: (payment: PaymentRecord) => void;
}> = ({ businesses, activeBusiness, activeRole, payments, onAddPayment }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const operatingCompanies = businesses.filter((b) => b.id !== 'all');

  const [pRef, setPRef] = useState('');
  const [pCustomer, setPCustomer] = useState('');
  const [pBizId, setPBizId] = useState<Exclude<BusinessId, 'all'>>(
    activeBusiness.id === 'all' ? operatingCompanies[0]?.id ?? 'all' : activeBusiness.id
  );
  const [pAmount, setPAmount] = useState('0');
  const [pMethod, setPMethod] = useState<PaymentRecord['method']>('Razorpay');
  const [pStatus, setPStatus] = useState<PaymentRecord['status']>('Settled');

  if (!activeRole.canViewFinancials) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-20 text-center">
        <Lock className="mb-3 h-7 w-7 text-slate-300" />
        <h2 className="text-base font-semibold text-slate-900">Access Restricted</h2>
        <p className="mt-1 text-sm text-slate-500">
          Payments &amp; Billing requires Founder or Business Unit Head permissions.
        </p>
      </div>
    );
  }

  const scoped =
    activeBusiness.id === 'all'
      ? payments
      : payments.filter((p) => p.businessId === activeBusiness.id);

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pCustomer.trim()) return;
    onAddPayment({
      id: `p-${Date.now()}`,
      reference: pRef.trim() || `INV-${Date.now().toString().slice(-5)}`,
      customer: pCustomer.trim(),
      businessId: pBizId,
      amount: Number(pAmount) || 0,
      method: pMethod,
      status: pStatus,
      date: new Date().toLocaleDateString('en-IN', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    });
    setPRef('');
    setPCustomer('');
    setPAmount('0');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Payments &amp; Collections</h1>
          <p className="text-sm text-slate-500">
            Incoming settlements, distributor invoices &amp; SaaS subscriptions across businesses
          </p>
        </div>
        <button
          onClick={() => {
            setPBizId(
              activeBusiness.id === 'all'
                ? operatingCompanies[0]?.id ?? 'all'
                : activeBusiness.id
            );
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" /> Record Payment
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Reference</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-5 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {scoped.map((p) => {
              const biz = findBiz(businesses, p.businessId);
              return (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{p.reference}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">{p.customer}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${biz.badgeClass}`}
                    >
                      {biz.shortName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{p.method}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">{p.date}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                        p.status === 'Settled'
                          ? 'bg-emerald-50 text-emerald-700'
                          : p.status === 'Pending'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {fmtCurrency(p.amount)}
                  </td>
                </tr>
              );
            })}
            {scoped.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-xs text-slate-400">
                  No payments recorded yet for {activeBusiness.shortName}. Click &ldquo;Record Payment&rdquo; to add one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">Record Payment</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSavePayment} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Customer / Account</label>
                  <input required value={pCustomer} onChange={(e) => setPCustomer(e.target.value)} placeholder="e.g., Apollo Retail" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Invoice / Ref</label>
                  <input value={pRef} onChange={(e) => setPRef(e.target.value)} placeholder="INV-001" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Business Unit</label>
                  <select value={pBizId} onChange={(e) => setPBizId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800">
                    {operatingCompanies.length === 0 && <option value="all">Group Portfolio</option>}
                    {operatingCompanies.map((b) => <option key={b.id} value={b.id}>{b.shortName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Amount (₹)</label>
                  <input required type="number" min={0} value={pAmount} onChange={(e) => setPAmount(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Method</label>
                  <select value={pMethod} onChange={(e) => setPMethod(e.target.value as PaymentRecord['method'])} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800">
                    <option value="Razorpay">Razorpay</option>
                    <option value="Stripe">Stripe</option>
                    <option value="Wire / ACH">Wire / ACH</option>
                    <option value="Distributor Net-30">Distributor Net-30</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Status</label>
                  <select value={pStatus} onChange={(e) => setPStatus(e.target.value as PaymentRecord['status'])} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800">
                    <option value="Settled">Settled</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600">Cancel</button>
                <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800">Save Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* 4. P&L & UNIT ECONOMICS */
export const PnLView: React.FC<{
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  activeRole: RoleDefinition;
}> = ({ businesses, activeBusiness, activeRole }) => {
  if (!activeRole.canViewFinancials) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-20 text-center">
        <Lock className="mb-3 h-7 w-7 text-slate-300" />
        <h2 className="text-base font-semibold text-slate-900">P&amp;L Statement Restricted</h2>
        <p className="mt-1 text-sm text-slate-500">
          Switch to Founder or BU Head role to inspect consolidated P&amp;L statements.
        </p>
      </div>
    );
  }

  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const cols =
    activeBusiness.id === 'all' ? operatingCompanies : [activeBusiness];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">P&amp;L &amp; Unit Economics</h1>
        <p className="text-sm text-slate-500">
          Monthly Profit &amp; Loss statement ({activeBusiness.shortName})
        </p>
      </div>

      {cols.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center text-xs text-slate-500">
          No operating startups added yet. Add your first startup in the Admin Control Panel to track P&amp;L.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Line Item</th>
                {cols.map((c) => (
                  <th key={c.id} className="px-4 py-3 text-right">
                    {c.shortName}
                  </th>
                ))}
                {cols.length > 1 && <th className="px-5 py-3 text-right">Consolidated</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3 font-medium text-slate-800">Gross Revenue</td>
                {cols.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-right text-slate-700 tabular-nums">
                    {fmtCurrency(c.monthlyRevenue)}
                  </td>
                ))}
                {cols.length > 1 && (
                  <td className="px-5 py-3 text-right font-semibold text-slate-900 tabular-nums">
                    {fmtCurrency(cols.reduce((acc, c) => acc + c.monthlyRevenue, 0))}
                  </td>
                )}
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3 font-medium text-slate-800">Total Operating Expenses</td>
                {cols.map((c) => (
                  <td key={c.id} className="px-4 py-3 text-right text-slate-700 tabular-nums">
                    ({fmtCurrency(c.monthlyExpense)})
                  </td>
                ))}
                {cols.length > 1 && (
                  <td className="px-5 py-3 text-right font-semibold text-slate-900 tabular-nums">
                    ({fmtCurrency(cols.reduce((acc, c) => acc + c.monthlyExpense, 0))})
                  </td>
                )}
              </tr>
              <tr className="bg-slate-900 text-white">
                <td className="px-5 py-3.5 font-semibold">Net Operating Profit (EBITDA)</td>
                {cols.map((c) => (
                  <td key={c.id} className="px-4 py-3.5 text-right font-semibold tabular-nums">
                    {fmtCurrency(c.monthlyRevenue - c.monthlyExpense)}
                  </td>
                ))}
                {cols.length > 1 && (
                  <td className="px-5 py-3.5 text-right font-bold tabular-nums">
                    {fmtCurrency(
                      cols.reduce((acc, c) => acc + (c.monthlyRevenue - c.monthlyExpense), 0)
                    )}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* 5. TEAM & MULTI-LEVEL HIERARCHY */
export const TeamHierarchyView: React.FC<{
  activeBusiness: BusinessUnit;
  businesses: BusinessUnit[];
  roles: RoleDefinition[];
  team: TeamNode[];
}> = ({ activeBusiness, businesses, roles, team }) => {
  const scopedTeam =
    activeBusiness.id === 'all'
      ? team
      : team.filter((m) => m.businessId === 'all' || m.businessId === activeBusiness.id);

  const findBiz = (id: BusinessId) => businesses.find((b) => b.id === id) ?? businesses[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Team Hierarchy & Role-Based Access
        </h1>
        <p className="text-sm text-slate-500">
          Multi-level reporting structure & permission boundaries across companies
        </p>
      </div>

      {/* Org Tree Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {scopedTeam.map((member) => {
          const biz = findBiz(member.businessId);
          return (
            <div
              key={member.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  Level {member.level}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${biz.badgeClass}`}
                >
                  {biz.shortName}
                </span>
              </div>
              <div className="mt-3 font-semibold text-slate-900">{member.name}</div>
              <div className="text-xs text-slate-500">{member.roleTitle}</div>
              <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                Active Assigned Tasks: <strong>{member.activeTasks}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* RBAC Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
          <ShieldCheck className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Role-Based Access Control (RBAC) Matrix
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {roles.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between gap-2 px-5 py-3 sm:flex-row sm:items-center"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">{r.title}</div>
                <div className="text-xs text-slate-500">{r.scope}</div>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                  {r.allowedModules.length}/11 Modules
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-medium ${
                    r.canViewFinancials
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {r.canViewFinancials ? 'P&L Visible' : 'P&L Masked'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
