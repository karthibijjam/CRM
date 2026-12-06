import React, { useState } from 'react';
import { Bell, Command, LogOut, Plus, Shield } from 'lucide-react';
import { AuditLogEntry, RoleDefinition, RoleId, TeamNode } from '../types/crm';

interface TopBarProps {
  roles: RoleDefinition[];
  activeRole: RoleDefinition;
  currentUser: TeamNode;
  auditLogs: AuditLogEntry[];
  onSelectRole: (roleId: RoleId) => void;
  onOpenCommandPalette: () => void;
  onQuickCreateTask: () => void;
  onLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  roles,
  activeRole,
  currentUser,
  auditLogs,
  onSelectRole,
  onOpenCommandPalette,
  onQuickCreateTask,
  onLogout,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const isAdminUser =
    currentUser.roleId === 'founder' || currentUser.roleId === 'co_founder';

  return (
    <header className="flex h-14 shrink-0 items-center justify-end border-b border-slate-200 bg-white px-5">
      <div className="flex items-center gap-2.5">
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

        {/* Multi-Level Role Simulator (Founder / Co-Founder Only) */}
        {isAdminUser && (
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
        )}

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

        {/* Notifications Popover */}
        <div className="relative">
          <button
            title="Recent Activity & Notifications"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          >
            <Bell className="h-4 w-4" />
            {auditLogs.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500" />
            )}
          </button>

          {notifOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setNotifOpen(false)}
              />
              <div className="absolute right-0 top-10 z-30 w-80 rounded-xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-900">
                  Recent Workspace Activity
                </div>
                <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                  {auditLogs.slice(0, 8).map((log) => (
                    <div key={log.id} className="px-4 py-2.5 text-xs">
                      <div className="font-medium text-slate-800">{log.action}</div>
                      <div className="text-[11px] text-slate-500">
                        {log.target} · {log.actor}
                      </div>
                    </div>
                  ))}
                  {auditLogs.length === 0 && (
                    <div className="px-4 py-6 text-center text-xs text-slate-400">
                      No recent activity yet.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
