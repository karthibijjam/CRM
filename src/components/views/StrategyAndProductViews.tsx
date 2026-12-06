import React, { useState } from 'react';
import { FlaskConical, Plus, Rocket, X } from 'lucide-react';
import { BusinessId, BusinessUnit, ProductVaultItem } from '../../types/crm';

export const ProductResearchView: React.FC<{ activeBusiness: BusinessUnit }> = ({
  activeBusiness,
}) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Product Research &amp; Market Intel</h1>
      <p className="text-sm text-slate-500">
        R&amp;D hypotheses, competitor teardown &amp; consumer insights for {activeBusiness.shortName}
      </p>
    </div>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {[
        {
          title: 'Competitor Benchmark & Pricing Matrix',
          tag: `${activeBusiness.sector} Intel`,
          desc: 'Side-by-side feature/formulation teardown, unit pricing & customer review sentiment.',
        },
        {
          title: 'Customer Discovery & Pain-Point Synthesis',
          tag: 'Qualitative R&D',
          desc: 'Structured interview notes, NPS verbatims, and repeat-purchase drivers.',
        },
        {
          title: 'Next-Gen Product Validation Pipeline',
          tag: 'Stage-Gate',
          desc: 'Concept scoring, margin viability, and pilot batch / beta readiness.',
        },
      ].map((card) => (
        <div
          key={card.title}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <FlaskConical className="h-4 w-4 text-indigo-600" />
            <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              {card.tag}
            </span>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">{card.title}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{card.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

export const ProductVaultView: React.FC<{
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  products: ProductVaultItem[];
  onAddProduct: (product: ProductVaultItem) => void;
}> = ({ businesses, activeBusiness, products, onAddProduct }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const operatingCompanies = businesses.filter((b) => b.id !== 'all');

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [bizId, setBizId] = useState<Exclude<BusinessId, 'all'>>(
    activeBusiness.id === 'all' ? operatingCompanies[0]?.id ?? 'all' : activeBusiness.id
  );
  const [category, setCategory] = useState('SKU');
  const [price, setPrice] = useState('0');
  const [cost, setCost] = useState('0');
  const [status, setStatus] = useState<ProductVaultItem['status']>('Active');
  const [spec, setSpec] = useState('');

  const scoped =
    activeBusiness.id === 'all'
      ? products
      : products.filter((p) => p.businessId === activeBusiness.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const uPrice = Number(price) || 0;
    const uCost = Number(cost) || 0;
    const marginPct =
      uPrice > 0 ? Number((((uPrice - uCost) / uPrice) * 100).toFixed(1)) : 0;

    onAddProduct({
      id: `pv-${Date.now()}`,
      skuOrCode: sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      businessId: bizId,
      category: category.trim() || 'SKU',
      unitPrice: uPrice,
      unitCost: uCost,
      marginPct,
      status,
      specSummary: spec.trim() || 'Standard specification',
    });
    setSku('');
    setName('');
    setPrice('0');
    setCost('0');
    setSpec('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Product Data Vault</h1>
          <p className="text-sm text-slate-500">
            Master repository: {activeBusiness.contextLabels.productEntity}
          </p>
        </div>
        <button
          onClick={() => {
            setBizId(
              activeBusiness.id === 'all'
                ? operatingCompanies[0]?.id ?? 'all'
                : activeBusiness.id
            );
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" /> Add Product
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">SKU / Code</th>
              <th className="px-4 py-3">Product Name &amp; Specs</th>
              <th className="px-4 py-3">Business</th>
              <th className="px-4 py-3 text-right">Unit Price</th>
              <th className="px-4 py-3 text-right">Margin</th>
              <th className="px-5 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {scoped.map((item) => {
              const biz =
                businesses.find((b) => b.id === item.businessId) ?? businesses[0];
              return (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                    {item.skuOrCode}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.specSummary}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${biz.badgeClass}`}
                    >
                      {biz.shortName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-slate-900 tabular-nums">
                    ₹{item.unitPrice.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-emerald-600 tabular-nums">
                    {item.marginPct}%
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {item.status}
                    </span>
                  </td>
                </tr>
              );
            })}
            {scoped.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-400">
                  No products in the vault yet for {activeBusiness.shortName}. Click &ldquo;Add Product&rdquo; to create one.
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
              <h2 className="text-sm font-semibold text-slate-900">Add Product to Vault</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="mb-1 block font-medium text-slate-700">SKU / Code</label>
                  <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="BF-001" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block font-medium text-slate-700">Product Name</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., A2 Desi Cow Ghee (500ml)" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Business Unit</label>
                  <select value={bizId} onChange={(e) => setBizId(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800">
                    {operatingCompanies.length === 0 && <option value="all">Group Portfolio</option>}
                    {operatingCompanies.map((b) => <option key={b.id} value={b.id}>{b.shortName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Category</label>
                  <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Price (₹)</label>
                  <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Cost (₹)</label>
                  <input type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as ProductVaultItem['status'])} className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-slate-800">
                    <option value="Active">Active</option>
                    <option value="R&D">R&amp;D</option>
                    <option value="Scaling">Scaling</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-medium text-slate-700">Specifications</label>
                <input value={spec} onChange={(e) => setSpec(e.target.value)} placeholder="Shelf life, packaging, MOQ..." className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600">Cancel</button>
                <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const GtmStrategyView: React.FC<{ activeBusiness: BusinessUnit }> = ({
  activeBusiness,
}) => (
  <div className="space-y-5">
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Go-To-Market (GTM) Strategy</h1>
      <p className="text-sm text-slate-500">
        Active GTM Focus: {activeBusiness.contextLabels.gtmFocus}
      </p>
    </div>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {[
        { phase: 'Phase 1 · Positioning & ICP', status: 'Ready to Plan' },
        { phase: 'Phase 2 · Channel & Partner Rollout', status: 'Ready to Plan' },
        { phase: 'Phase 3 · Scale & Territory Expansion', status: 'Ready to Plan' },
      ].map((p) => (
        <div key={p.phase} className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <Rocket className="h-4 w-4 text-indigo-600" />
            <span className="text-xs font-medium text-slate-400">{p.status}</span>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">{p.phase}</h3>
        </div>
      ))}
    </div>
  </div>
);
