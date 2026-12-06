import React, { useState } from 'react';
import { History, Lock, Search } from 'lucide-react';
import { AuditLogEntry, RoleDefinition } from '../../types/crm';

interface AuditLogsViewProps {
  auditLogs: AuditLogEntry[];
  activeRole: RoleDefinition;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({
  auditLogs,
  activeRole,
}) => {
  const [search, setSearch] = useState('');
  const [actorFilter, setActorFilter] = useState('All');

  if (activeRole.id !== 'founder' && activeRole.id !== 'co_founder') {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-20 text-center">
        <Lock className="mb-3 h-7 w-7 text-slate-300" />
        <h2 className="text-base font-semibold text-slate-900">Audit Logs Restricted</h2>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          Audit Logs are visible only to Founder &amp; Co-Founder / Business Owner roles.
        </p>
      </div>
    );
  }

  const actors = Array.from(new Set(auditLogs.map((l) => l.actor))).sort();
  const q = search.trim().toLowerCase();

  const filtered = auditLogs.filter((log) => {
    const matchesActor = actorFilter === 'All' || log.actor === actorFilter;
    const matchesSearch =
      !q ||
      log.action.toLowerCase().includes(q) ||
      log.target.toLowerCase().includes(q) ||
      log.actor.toLowerCase().includes(q);
    return matchesActor && matchesSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-indigo-600" />
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Audit Logs
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Real-time activity feed of every creation, update, deletion, and user action across all startups
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 tabular-nums">
          Total Events: <strong>{filtered.length}</strong>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user, action, or item..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-slate-400 focus:outline-none"
          />
        </div>

        <select
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none"
        >
          <option value="All">All Users ({actors.length})</option>
          {actors.map((actor) => (
            <option key={actor} value={actor}>
              {actor}
            </option>
          ))}
        </select>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Timestamp</th>
              <th className="px-4 py-3">User (Actor)</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-5 py-3">Target / Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/80">
                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-500">
                  {log.timestamp}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-slate-900">
                  {log.actor}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-800">
                    {log.action}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-slate-600">{log.target}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-xs text-slate-400">
                  No audit logs match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
