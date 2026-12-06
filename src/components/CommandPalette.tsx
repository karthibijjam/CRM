import React, { useEffect, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation';
import { BusinessId, BusinessUnit, ModuleId, RoleDefinition } from '../types/crm';
import { BusinessAvatar } from './BusinessAvatar';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  activeRole: RoleDefinition;
  onSelectBusiness: (id: BusinessId) => void;
  onSelectModule: (id: ModuleId) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  businesses,
  activeBusiness,
  activeRole,
  onSelectBusiness,
  onSelectModule,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filteredModules = NAV_ITEMS.filter(
    (m) =>
      activeRole.allowedModules.includes(m.id) &&
      (m.label.toLowerCase().includes(q) || m.shortDesc.toLowerCase().includes(q))
  );
  const filteredBusinesses = activeRole.canSwitchAllBusinesses
    ? businesses.filter(
        (b) => b.name.toLowerCase().includes(q) || b.sector.toLowerCase().includes(q)
      )
    : [activeBusiness];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 pt-24 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, business unit, or command..."
            className="w-full text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
          >
            ESC
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Modules
          </div>
          {filteredModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                onClick={() => {
                  onSelectModule(mod.id);
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-slate-400" />
                  <div>
                    <div className="font-medium text-slate-900">{mod.label}</div>
                    <div className="text-xs text-slate-500">{mod.shortDesc}</div>
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
              </button>
            );
          })}

          {activeRole.canSwitchAllBusinesses && (
            <>
              <div className="mt-2 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Switch Business Context
              </div>
              {filteredBusinesses.map((biz) => (
                <button
                  key={biz.id}
                  onClick={() => {
                    onSelectBusiness(biz.id);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100"
                >
                  <div className="flex items-center gap-2.5">
                    <BusinessAvatar business={biz} size="sm" />
                    <div>
                      <div className="font-medium text-slate-900">{biz.name}</div>
                      <div className="text-xs text-slate-500">{biz.tagline}</div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400">{biz.sector}</span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
