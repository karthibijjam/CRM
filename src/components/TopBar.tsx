import React from 'react';
import { Bell, Command, Database, LogOut, Plus, Shield, Sparkles } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation';
import { DbSyncStatus } from '../lib/crmRepository';
import { BusinessUnit, ModuleId, RoleDefinition, RoleId, TeamNode } from '../types/crm';

interface TopBarProps {
  roles: RoleDefinition[];
  activeBusiness: BusinessUnit;
  activeModule: ModuleId;
  activeRole: RoleDefinition;
  currentUser: TeamNode;
  dbStatus: DbSyncStatus;
  onSelectRole: (roleId: RoleId) => void;
  onOpenCommandPalette: () => void;
  onQuickCreateTask: () => void;
  onLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  roles,
  activeBusiness,
  activeModule,
  activeRole,
  currentUser,
  dbStatus,
  onSelectRole,
  onOpenCommandPalette,
  onQuickCreateTask,
  onLogout,
}) => {
  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5">
      {/* Left: Breadcrumb & Dynamic Context Badge */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-slate-500">{activeBusiness.shortName}</span>
          <span className="text-slate-300">/</span>
          <span className="font-semibold text-slate-900">{currentNav?.label}</span>
        </div>

        <span
          className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium sm:inline-flex ${activeBusiness.badgeClass}`}
        >
          <Sparkles className="h-3 w-3" />
          {activeBusiness.sector} Context
        </span>
      </div>

      {/* Right: DB Status, Command Search, Role Simulator, Quick Action */}
      <div className="flex items-center gap-2.5">
        <span
          title="Supabase Connection Status"
          className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium xl:inline-flex ${
            dbStatus === 'connected'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : dbStatus === 'schema_pending'
              ? 'border-amber-200 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-slate-50 text-slate-500'
          }`}
        >
          <Database className="h-3 w-3" />
          {dbStatus === 'connected'
            ? 'Supabase Live'
            : dbStatus === 'schema_pending'
            ? 'Supabase: Run SQL'
            : dbStatus === 'connecting'
            ? 'Connecting...'
            : 'Offline Mode'}
        </span>
        <button
          onClick={onOpenCommandPalette}
          className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 transition hover:border-slate-300 hover:bg-white md:flex"
        >
          <Command className="h-3.5 w-3.5 text-slate-400" />
          <span>Jump to module or company...</span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
            ⌘K
          </kbd>
        </button>

        {/* Multi-Level Role Switcher */}
        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs">
          <Shield className="h-3.5 w-3.5 text-indigo-600" />
          <span className="hidden text-slate-400 lg:inline">View as:</span>
          <select
            value={activeRole.id}
            onChange={(e) => onSelectRole(e.target.value as RoleId)}
            className="cursor-pointer bg-transparent font-medium text-slate-800 focus:outline-none"
          >
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </select>
        </div>

        {activeRole.canDelegateTasks && (
          <button
            onClick={onQuickCreateTask}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Delegate Task</span>
          </button>
        )}

        <button
          title={`Signed in as ${currentUser.name} — Sign Out`}
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Sign Out</span>
        </button>

        <button
          title="Notifications"
          className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
        >
          <Bell className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
