import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, FlaskConical, Plus, X } from 'lucide-react';
import {
  BusinessId,
  BusinessUnit,
  ProductResearchItem,
  ProductResearchStage,
  ProductResearchTask,
  RoleDefinition,
  TeamNode,
} from '../../types/crm';
import { BusinessAvatar } from '../BusinessAvatar';

export const RESEARCH_STAGES: ProductResearchStage[] = [
  'Discovery',
  'Formulation / Prototyping',
  'Market Validation',
  'Lab / Beta Testing',
  'Ready for Vault',
];

const STAGE_BADGE: Record<ProductResearchStage, string> = {
  Discovery: 'bg-slate-100 text-slate-700',
  'Formulation / Prototyping': 'bg-indigo-50 text-indigo-700',
  'Market Validation': 'bg-sky-50 text-sky-700',
  'Lab / Beta Testing': 'bg-amber-50 text-amber-700',
  'Ready for Vault': 'bg-emerald-50 text-emerald-700',
};

interface ProductResearchViewProps {
  activeBusiness: BusinessUnit;
  businesses: BusinessUnit[];
  roles: RoleDefinition[];
  team: TeamNode[];
  currentUserName?: string;
  researchProducts: ProductResearchItem[];
  researchTasks: ProductResearchTask[];
  onAddResearchProduct: (item: ProductResearchItem) => void;
}

export const ProductResearchView: React.FC<ProductResearchViewProps> = ({
  activeBusiness,
  businesses,
  roles,
  team,
  currentUserName,
  researchProducts,
  researchTasks,
  onAddResearchProduct,
}) => {
  const navigate = useNavigate();
  const [stageFilter, setStageFilter] = useState<'All' | ProductResearchStage>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const findBiz = (id: string) =>
    businesses.find((b) => b.id === id) ?? businesses[0];

  const [pName, setPName] = useState('');
  const [pBizId, setPBizId] = useState<Exclude<BusinessId, 'all'>>(
    activeBusiness.id === 'all' ? operatingCompanies[0]?.id ?? 'all' : activeBusiness.id
  );
  const [pCategory, setPCategory] = useState('New Product');
  const [pStage, setPStage] = useState<ProductResearchStage>('Discovery');
  const [pOwner, setPOwner] = useState(currentUserName ?? team[0]?.name ?? '');
  const [pAssignees, setPAssignees] = useState<string[]>([]);
  const [pSummary, setPSummary] = useState('');

  const scoped = researchProducts.filter(
    (p) => activeBusiness.id === 'all' || p.businessId === activeBusiness.id
  );
  const filtered = scoped.filter(
    (p) => stageFilter === 'All' || p.stage === stageFilter
  );

  const getEligibleMembersForBiz = (targetBizId: Exclude<BusinessId, 'all'>) =>
    team.filter((u) => {
      if (u.status === 'Suspended') return false;
      const roleObj = roles.find((r) => r.id === u.roleId);
      if (!roleObj?.allowedModules.includes('product_research')) return false;
      if (u.roleId === 'founder' || u.roleId === 'co_founder' || u.businessId === 'all' || u.businessIds?.includes('all')) {
        return true;
      }
      if (u.businessIds && u.businessIds.length > 0) {
        return u.businessIds.includes(targetBizId);
      }
      return u.businessId === targetBizId;
    });

  const eligibleMembers = getEligibleMembersForBiz(pBizId);

  const openModal = () => {
    const initialBizId =
      activeBusiness.id === 'all' ? operatingCompanies[0]?.id ?? 'all' : activeBusiness.id;
    const initialEligible = getEligibleMembersForBiz(initialBizId);
    const defaultLead =
      initialEligible.find((m) => m.name === currentUserName)?.name ??
      initialEligible[0]?.name ??
      currentUserName ??
      '';
    setPName('');
    setPBizId(initialBizId);
    setPCategory('New Product');
    setPStage('Discovery');
    setPOwner(defaultLead);
    setPAssignees([]);
    setPSummary('');
    setModalOpen(true);
  };

  const togglePAssignee = (memberName: string) => {
    setPAssignees((prev) =>
      prev.includes(memberName)
        ? prev.filter((n) => n !== memberName)
        : [...prev, memberName]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    const item: ProductResearchItem = {
      id: `pr-${Date.now()}`,
      name: pName.trim(),
      businessId: pBizId,
      category: pCategory.trim() || 'New Product',
      stage: pStage,
      owner: pOwner || 'Founder',
      assignedTo: pAssignees.length > 0 ? pAssignees.join(', ') : undefined,
      assignees: pAssignees,
      summary: pSummary.trim(),
      workLog: '',
    };
    onAddResearchProduct(item);
    setModalOpen(false);
  };

  const activeTaskCount = researchTasks.filter(
    (t) =>
      (activeBusiness.id === 'all' || t.businessId === activeBusiness.id) &&
      t.status !== 'Done'
  ).length;
  const testingCount = scoped.filter(
    (p) => p.stage === 'Market Validation' || p.stage === 'Lab / Beta Testing'
  ).length;
  const readyCount = scoped.filter((p) => p.stage === 'Ready for Vault').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Product Research &amp; R&amp;D Lab
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add products under research for {activeBusiness.shortName}, track ongoing work, and assign tasks to your team
          </p>
        </div>

        <button
          onClick={openModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" /> Add Product
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Products in Research</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {scoped.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Active R&amp;D Tasks</div>
          <div className="mt-1.5 text-2xl font-semibold text-indigo-600 tabular-nums">
            {activeTaskCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">In Validation / Testing</div>
          <div className="mt-1.5 text-2xl font-semibold text-amber-600 tabular-nums">
            {testingCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Ready for Vault</div>
          <div className="mt-1.5 text-2xl font-semibold text-emerald-600 tabular-nums">
            {readyCount}
          </div>
        </div>
      </div>

      {/* Stage Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(['All', ...RESEARCH_STAGES] as const).map((st) => (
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

      {/* Products Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <FlaskConical className="mx-auto mb-2 h-7 w-7 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            No products in research yet for {activeBusiness.shortName}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Click &ldquo;Add Product&rdquo; to create a product workspace, log R&amp;D work, and assign tasks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => {
            const biz = findBiz(product.businessId);
            const pTasks = researchTasks.filter((t) => t.productId === product.id);
            const openTasks = pTasks.filter((t) => t.status !== 'Done').length;
            return (
              <div
                key={product.id}
                onClick={() =>
                  navigate(`/b/${product.businessId}/product-research/${product.id}`)
                }
                className="flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BusinessAvatar business={biz} size="sm" />
                      <span className="text-xs font-medium text-slate-500">
                        {biz.shortName} · {product.category}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STAGE_BADGE[product.stage]}`}
                    >
                      {product.stage}
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-semibold text-slate-900">
                    {product.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                    {product.summary || 'Click to open workspace, log research work, and assign tasks.'}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <div className="text-slate-500">
                    <div>
                      Lead: <strong className="text-slate-800">{product.owner}</strong> ·{' '}
                      {openTasks}/{pTasks.length} tasks
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Assigned:{' '}
                      {product.assignees && product.assignees.length > 0
                        ? product.assignees.join(', ')
                        : product.assignedTo || 'Unassigned'}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-medium text-indigo-600">
                    Open <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Add Product for Research
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Product Name
                </label>
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="e.g., Cold-Pressed A2 Bilona Ghee"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Business Unit
                  </label>
                  <select
                    value={pBizId}
                    onChange={(e) => {
                      const nextBizId = e.target.value;
                      setPBizId(nextBizId);
                      const nextEligible = getEligibleMembersForBiz(nextBizId);
                      const eligibleNames = new Set(nextEligible.map((m) => m.name));
                      setPAssignees((prev) => prev.filter((name) => eligibleNames.has(name)));
                      if (!eligibleNames.has(pOwner)) {
                        setPOwner(nextEligible[0]?.name ?? '');
                      }
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                  >
                    {operatingCompanies.length === 0 && (
                      <option value="all">Group Portfolio</option>
                    )}
                    {operatingCompanies.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.shortName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Category
                  </label>
                  <input
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    placeholder="e.g., Dairy, Skincare, SaaS"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Research Lead
                  </label>
                  <select
                    value={pOwner}
                    onChange={(e) => setPOwner(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                  >
                    {pOwner && !eligibleMembers.some((m) => m.name === pOwner) && (
                      <option value={pOwner}>{pOwner}</option>
                    )}
                    {eligibleMembers.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Research Stage
                  </label>
                  <select
                    value={pStage}
                    onChange={(e) =>
                      setPStage(e.target.value as ProductResearchStage)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                  >
                    {RESEARCH_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-medium text-slate-700">
                  Assigned Team Members ({pAssignees.length} selected)
                </label>
                <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
                  {eligibleMembers.map((m) => {
                    const checked = pAssignees.includes(m.name);
                    return (
                      <label
                        key={m.id}
                        className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1 hover:bg-white"
                      >
                        <span className="flex items-center gap-2 text-slate-800">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePAssignee(m.name)}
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

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Research Hypothesis / Goal
                </label>
                <textarea
                  rows={3}
                  value={pSummary}
                  onChange={(e) => setPSummary(e.target.value)}
                  placeholder="Target customer problem, formulation goal, or market opportunity..."
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800"
                >
                  Create Product Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
