import React, { useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { NAV_GROUPS, NAV_ITEMS } from '../config/navigation';
import { BusinessId, BusinessUnit, ModuleId, RoleDefinition } from '../types/crm';
import { BusinessAvatar } from './BusinessAvatar';

interface SidebarProps {
  businesses: BusinessUnit[];
  activeBusiness: BusinessUnit;
  onSelectBusiness: (id: BusinessId) => void;
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  activeRole: RoleDefinition;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  businesses,
  activeBusiness,
  onSelectBusiness,
  activeModule,
  onSelectModule,
  activeRole,
  collapsed,
  onToggleCollapse,
}) => {
  const [bizMenuOpen, setBizMenuOpen] = useState(false);

  const selectableBusinesses = activeRole.canSwitchAllBusinesses
    ? businesses
    : businesses.filter((b) => b.id === activeBusiness.id || b.id !== 'all');
  const canSwitchStartup = activeRole.canSwitchAllBusinesses;
  const operatingCount = businesses.filter((b) => b.id !== 'all').length;

  return (
    <aside
      className={`relative flex flex-col border-r border-slate-200 bg-white transition-all duration-200 select-none ${
        collapsed ? 'w-[72px]' : 'w-[272px]'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-3.5">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-sm">
            <Layers className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold tracking-tight text-slate-900">
                  Strata OS
                </span>
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                  CRM
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-500">Multi-Business Command</p>
            </div>
          )}
        </div>
        <button
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Multi-Business Context Switcher */}
      <div className="relative border-b border-slate-200 p-2.5">
        <button
          type="button"
          onClick={() => canSwitchStartup && setBizMenuOpen((v) => !v)}
          className={`flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-left transition ${
            canSwitchStartup ? 'hover:border-slate-300 hover:bg-slate-100/70' : 'cursor-default'
          } ${collapsed ? 'justify-center px-0' : ''}`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <BusinessAvatar business={activeBusiness} size="sm" />
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-slate-900">
                  {activeBusiness.shortName}
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  {activeBusiness.sector} Context
                </div>
              </div>
            )}
          </div>
          {!collapsed && canSwitchStartup && (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          )}
        </button>

        {bizMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-20"
              onClick={() => setBizMenuOpen(false)}
            />
            <div className="absolute left-2.5 right-2.5 top-[60px] z-30 min-w-[244px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Switch Operating Company
              </div>
              {selectableBusinesses.map((biz) => {
                const isSelected = biz.id === activeBusiness.id;
                return (
                  <button
                    key={biz.id}
                    onClick={() => {
                      onSelectBusiness(biz.id);
                      setBizMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <BusinessAvatar business={biz} size="sm" inverted={isSelected} />
                      <div className="min-w-0">
                        <div className="truncate font-medium">{biz.name}</div>
                        <div
                          className={`truncate text-[10px] ${
                            isSelected ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {biz.sector} · {biz.headcount} people
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Module Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-3">
        {NAV_GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group}>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {group}
                </div>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isAllowed = activeRole.allowedModules.includes(item.id);
                  const isActive = activeModule === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => isAllowed && onSelectModule(item.id)}
                      disabled={!isAllowed}
                      title={
                        !isAllowed
                          ? `${item.label} (Restricted for ${activeRole.title})`
                          : item.label
                      }
                      className={`group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-sm'
                          : isAllowed
                          ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          : 'cursor-not-allowed text-slate-300'
                      } ${collapsed ? 'justify-center px-0' : ''}`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive
                              ? 'text-white'
                              : isAllowed
                              ? 'text-slate-400 group-hover:text-slate-700'
                              : 'text-slate-300'
                          }`}
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </div>
                      {!collapsed && !isAllowed && (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Role & Hierarchy Indicator */}
      <div className="border-t border-slate-200 p-2.5">
        <div
          className={`flex items-center gap-2.5 rounded-lg bg-slate-50 px-2.5 py-2 ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
            <ShieldCheck className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-slate-900">
                {activeRole.title}
              </div>
              <div className="truncate text-[10px] text-slate-500">{activeRole.level}</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <Building2 className="h-3 w-3" /> {operatingCount} Startups Active
            </span>
            <span>RBAC Live</span>
          </div>
        )}
      </div>
    </aside>
  );
};
