import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  FlaskConical,
  Plus,
  Save,
  X,
} from 'lucide-react';
import {
  BusinessId,
  BusinessUnit,
  ProductResearchItem,
  ProductResearchStage,
  ProductResearchTask,
  ProductResearchTaskStatus,
  RoleDefinition,
  TeamNode,
} from '../../types/crm';
import { BusinessAvatar } from '../BusinessAvatar';
import { RESEARCH_STAGES } from './ProductResearchView';

interface ProductResearchDetailViewProps {
  businesses: BusinessUnit[];
  roles: RoleDefinition[];
  team: TeamNode[];
  currentUserName: string;
  researchProducts: ProductResearchItem[];
  researchTasks: ProductResearchTask[];
  onUpdateResearchProduct: (item: ProductResearchItem) => void;
  onAddResearchTask: (task: ProductResearchTask) => void;
  onUpdateResearchTask: (task: ProductResearchTask) => void;
}

const TASK_STATUSES: ProductResearchTaskStatus[] = [
  'To Do',
  'In Progress',
  'Blocked',
  'Done',
];

const STATUS_BADGE: Record<ProductResearchTaskStatus, string> = {
  'To Do': 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-indigo-50 text-indigo-700',
  Blocked: 'bg-rose-50 text-rose-700',
  Done: 'bg-emerald-50 text-emerald-700',
};

export const ProductResearchDetailView: React.FC<ProductResearchDetailViewProps> = ({
  businesses,
  roles,
  team,
  currentUserName,
  researchProducts,
  researchTasks,
  onUpdateResearchProduct,
  onAddResearchTask,
  onUpdateResearchTask,
}) => {
  const { businessId = 'all', productId } = useParams<{
    businessId: string;
    productId: string;
  }>();
  const navigate = useNavigate();

  const product = researchProducts.find((p) => p.id === productId);

  const [name, setName] = useState('');
  const [bizId, setBizId] = useState<Exclude<BusinessId, 'all'>>('all');
  const [category, setCategory] = useState('');
  const [stage, setStage] = useState<ProductResearchStage>('Discovery');
  const [owner, setOwner] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const [workLog, setWorkLog] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  // Add Task modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [tTitle, setTTitle] = useState('');
  const [tAssignees, setTAssignees] = useState<string[]>([]);
  const [tPriority, setTPriority] = useState<'P0' | 'P1' | 'P2'>('P1');
  const [tDueDate, setTDueDate] = useState('');
  const [tNotes, setTNotes] = useState('');

  useEffect(() => {
    if (!product) return;
    setName(product.name);
    setBizId(product.businessId);
    setCategory(product.category);
    setStage(product.stage);
    setOwner(product.owner);
    setAssignees(
      product.assignees && product.assignees.length > 0
        ? product.assignees
        : product.assignedTo
        ? product.assignedTo
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : []
    );
    setSummary(product.summary);
    setWorkLog(product.workLog);
  }, [product]);

  if (!product) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Product Not Found</h2>
        <p className="mt-1 text-xs text-slate-500">
          This product research workspace may have been removed or is still syncing.
        </p>
        <button
          onClick={() => navigate(`/b/${businessId}/product-research`)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Product Research
        </button>
      </div>
    );
  }

  const currentBiz = businesses.find((b) => b.id === bizId) ?? businesses[0];
  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const productTasks = researchTasks.filter((t) => t.productId === product.id);

  // Filter team members who have access to this product's startup AND product_research module
  const eligibleMembers = team.filter((u) => {
    if (u.status === 'Suspended') return false;
    const roleObj = roles.find((r) => r.id === u.roleId);
    const hasModuleAccess = roleObj?.allowedModules.includes('product_research') ?? false;
    if (!hasModuleAccess) return false;
    if (u.roleId === 'founder' || u.businessId === 'all' || u.businessIds?.includes('all')) {
      return true;
    }
    if (u.businessIds && u.businessIds.length > 0) {
      return u.businessIds.includes(product.businessId);
    }
    return u.businessId === product.businessId;
  });

  const toggleProductAssignee = (memberName: string) => {
    setAssignees((prev) =>
      prev.includes(memberName)
        ? prev.filter((n) => n !== memberName)
        : [...prev, memberName]
    );
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateResearchProduct({
      ...product,
      name: name.trim() || product.name,
      businessId: bizId,
      category: category.trim() || 'New Product',
      stage,
      owner,
      assignedTo: assignees.length > 0 ? assignees.join(', ') : undefined,
      assignees,
      summary,
      workLog,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    const finalAssignees =
      tAssignees.length > 0
        ? tAssignees
        : [eligibleMembers[0]?.name || product.owner];
    onAddResearchTask({
      id: `prt-${Date.now()}`,
      productId: product.id,
      businessId: product.businessId,
      title: tTitle.trim(),
      assignedTo: finalAssignees.join(', '),
      assignees: finalAssignees,
      createdBy: currentUserName,
      priority: tPriority,
      dueDate: tDueDate || undefined,
      status: 'To Do',
      notes: tNotes.trim() || undefined,
    });
    setTTitle('');
    setTDueDate('');
    setTNotes('');
    setTaskModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => navigate(`/b/${businessId}/product-research`)}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Product Research
        </button>

        <div className="flex items-center gap-2.5">
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" /> Product Work Saved
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setTAssignees([eligibleMembers[0]?.name ?? product.owner]);
              setTaskModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Add Task
          </button>
          <button
            type="submit"
            form="product-research-form"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800"
          >
            <Save className="h-3.5 w-3.5" /> Save Work &amp; Details
          </button>
        </div>
      </div>

      {/* Main Split */}
      <form
        id="product-research-form"
        onSubmit={handleSaveProduct}
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {/* Left: Product Research Work Log */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <BusinessAvatar business={currentBiz} size="sm" />
              <span className="text-xs font-medium text-slate-500">
                {currentBiz.name} · {category}
              </span>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Product Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-base font-semibold text-slate-900 focus:border-slate-400 focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-slate-800">
                Research Hypothesis / Objective
              </label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="What problem are we solving, target pricing, or key market hypothesis?"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-xs leading-relaxed text-slate-800 focus:border-slate-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <FlaskConical className="h-3.5 w-3.5 text-indigo-600" />
                  Ongoing Work, Experiments &amp; R&amp;D Log
                </label>
                <span className="text-[11px] text-slate-400">
                  {workLog.length} chars
                </span>
              </div>
              <textarea
                rows={10}
                value={workLog}
                onChange={(e) => setWorkLog(e.target.value)}
                placeholder="Log all ongoing work here: supplier quotes, formulation trials, user interview notes, lab test results, cost breakdowns..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right: Metadata */}
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Product Configuration
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Business Unit
                </label>
                <select
                  value={bizId}
                  onChange={(e) => setBizId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  {operatingCompanies.length === 0 && (
                    <option value="all">Group Portfolio</option>
                  )}
                  {operatingCompanies.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Category
                </label>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Research Stage
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as ProductResearchStage)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  {RESEARCH_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Research Lead
                </label>
                <select
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  {owner && !eligibleMembers.some((m) => m.name === owner) && (
                    <option value={owner}>{owner} (Current Lead)</option>
                  )}
                  {eligibleMembers.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name} ({m.roleTitle})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block font-medium text-slate-700">
                  Assigned Team Members ({assignees.length} selected)
                </label>
                <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
                  {eligibleMembers.map((m) => {
                    const checked = assignees.includes(m.name);
                    return (
                      <label
                        key={m.id}
                        className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1 hover:bg-white"
                      >
                        <span className="flex items-center gap-2 text-slate-800">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProductAssignee(m.name)}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
                          />
                          <span className="font-medium">{m.name}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">{m.roleTitle}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Authorized Team ({eligibleMembers.length})
            </h3>
            <p className="mt-1 text-[11px] text-slate-500">
              Team members with access to {currentBiz.shortName} &amp; Product Research
            </p>
            <div className="mt-3 space-y-2">
              {eligibleMembers.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="font-medium text-slate-800">{m.name}</span>
                  <span className="text-[11px] text-slate-500">{m.roleTitle}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>

      {/* Product Tasks Section */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Product Research Tasks ({productTasks.length})
            </h2>
            <p className="text-xs text-slate-500">
              Tasks assigned to authorized team members for {product.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setTAssignees([eligibleMembers[0]?.name ?? product.owner]);
              setTaskModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add Task
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {productTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => navigate(`/b/${businessId}/tasks/${task.id}`)}
              className="flex cursor-pointer flex-col justify-between gap-3 px-5 py-3.5 transition hover:bg-slate-50/80 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateResearchTask({
                      ...task,
                      status: task.status === 'Done' ? 'To Do' : 'Done',
                    });
                  }}
                  className="mt-0.5 text-slate-400 hover:text-emerald-600"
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
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>Assigned to: <strong className="text-slate-700">{task.assignedTo}</strong></span>
                    {task.dueDate && <span>· Due: {task.dueDate}</span>}
                    {task.notes && <span>· {task.notes}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <select
                  value={task.status}
                  onChange={(e) =>
                    onUpdateResearchTask({
                      ...task,
                      status: e.target.value as ProductResearchTaskStatus,
                    })
                  }
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold focus:outline-none ${STATUS_BADGE[task.status]}`}
                >
                  {TASK_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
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
              </div>
            </div>
          ))}
          {productTasks.length === 0 && (
            <div className="px-5 py-10 text-center text-xs text-slate-400">
              No tasks added yet for this product. Click &ldquo;Add Task&rdquo; to assign research work.
            </div>
          )}
        </div>
      </div>

      {/* ADD TASK MODAL */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Add Research Task — {product.name}
              </h2>
              <button
                type="button"
                onClick={() => setTaskModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Task Description
                </label>
                <input
                  required
                  value={tTitle}
                  onChange={(e) => setTTitle(e.target.value)}
                  placeholder="e.g., Request lab sample & COA from vendor"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-slate-700">
                  Assign To (Select 1 or more people)
                </label>
                <div className="max-h-32 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/60 p-2.5">
                  {eligibleMembers.map((m) => (
                    <label
                      key={m.id}
                      className="flex cursor-pointer items-center justify-between text-xs text-slate-700"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={tAssignees.includes(m.name)}
                          onChange={() =>
                            setTAssignees((prev) =>
                              prev.includes(m.name)
                                ? prev.filter((n) => n !== m.name)
                                : [...prev, m.name]
                            )
                          }
                          className="h-3.5 w-3.5 accent-slate-900"
                        />
                        <span className="font-medium text-slate-800">{m.name}</span>
                      </span>
                      <span className="text-[11px] text-slate-400">{m.roleTitle}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Priority
                </label>
                <select
                  value={tPriority}
                  onChange={(e) =>
                    setTPriority(e.target.value as 'P0' | 'P1' | 'P2')
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  <option value="P0">P0 · Critical</option>
                  <option value="P1">P1 · High</option>
                  <option value="P2">P2 · Normal</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={tDueDate}
                  onChange={(e) => setTDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Notes
                </label>
                <input
                  value={tNotes}
                  onChange={(e) => setTNotes(e.target.value)}
                  placeholder="Instructions or acceptance criteria..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
