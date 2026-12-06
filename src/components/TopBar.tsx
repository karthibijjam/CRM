import React, { useState } from 'react';
import { Bell, CheckCheck, Command, LogOut, Plus, Shield } from 'lucide-react';
import { AppNotification, RoleDefinition, RoleId, TeamNode } from '../types/crm';

interface TopBarProps {
  roles: RoleDefinition[];
  activeRole: RoleDefinition;
  currentUser: TeamNode;
  notifications: AppNotification[];
  onSelectRole: (roleId: RoleId) => void;
  onOpenCommandPalette: () => void;
  onQuickCreateTask: () => void;
  onClickNotification: (notif: AppNotification) => void;
  onMarkAllRead: () => void;
  onLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  roles,
  activeRole,
  currentUser,
  notifications,
  onSelectRole,
  onOpenCommandPalette,
  onQuickCreateTask,
  onClickNotification,
  onMarkAllRead,
  onLogout,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const isAdminUser =
    currentUser.roleId === 'founder' || currentUser.roleId === 'co_founder';
  const unreadCount = notifications.filter((n) => !n.isRead).length;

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
            title="Notifications"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setNotifOpen(false)}
              />
              <div className="absolute right-0 top-10 z-30 w-80 rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                  <span className="text-xs font-semibold text-slate-900">
                    Notifications {unreadCount > 0 ? `(${unreadCount} unread)` : ''}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                  {notifications.slice(0, 20).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onClickNotification(n);
                        setNotifOpen(false);
                      }}
                      className={`flex w-full items-start gap-2.5 px-4 py-3 text-left text-xs transition hover:bg-slate-50 ${
                        !n.isRead ? 'bg-indigo-50/40' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          !n.isRead ? 'bg-indigo-600' : 'bg-transparent'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">{n.title}</span>
                          <span className="shrink-0 text-[10px] text-slate-400">
                            {new Date(n.createdAt).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                          {n.message}
                        </p>
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          by {n.actorName}
                        </div>
                      </div>
                    </button>
                  ))}
                  {notifications.length === 0 && (
                    <div className="px-4 py-8 text-center text-xs text-slate-400">
                      No notifications yet. Task updates &amp; issues will appear here.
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
