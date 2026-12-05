import React from 'react';
import { FlaskConical, Rocket } from 'lucide-react';
import { BusinessUnit, ProductVaultItem } from '../../types/crm';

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
}> = ({ businesses, activeBusiness, products }) => {
  const scoped =
    activeBusiness.id === 'all'
      ? products
      : products.filter((p) => p.businessId === activeBusiness.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Product Data Vault</h1>
        <p className="text-sm text-slate-500">
          Master repository: {activeBusiness.contextLabels.productEntity}
        </p>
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
                  No products in the vault yet for {activeBusiness.shortName}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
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
