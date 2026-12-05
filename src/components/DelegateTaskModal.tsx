import React, { useState } from 'react';
import { X } from 'lucide-react';
import { BusinessId, BusinessUnit, TaskItem, TeamNode } from '../types/crm';

interface DelegateTaskModalProps {
  open: boolean;
  businesses: BusinessUnit[];
  team: TeamNode[];
  defaultBusinessId: BusinessId;
  onClose: () => void;
  onCreate: (task: TaskItem) => void;
}

export const DelegateTaskModal: React.FC<DelegateTaskModalProps> = ({
  open,
  businesses,
  team,
  defaultBusinessId,
  onClose,
  onCreate,
}) => {
  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const [title, setTitle] = useState('');
  const [businessId, setBusinessId] = useState<Exclude<BusinessId, 'all'>>(
    defaultBusinessId === 'all'
      ? operatingCompanies[0]?.id ?? 'all'
      : defaultBusinessId
  );
  const [assignee, setAssignee] = useState(team[0]?.name ?? '');
  const [priority, setPriority] = useState<'P0' | 'P1' | 'P2'>('P1');
  const [dueTime, setDueTime] = useState('03:00 PM');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      id: `t-${Date.now()}`,
      title: title.trim(),
      businessId,
      module: 'my_day',
      assignee,
      assigneeRole: 'Team Lead',
      dueTime,
      priority,
      status: 'Scheduled',
      delegatedByFounder: true,
    });
    setTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">Delegate Task to Team</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-700">Task Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Finalize Q1 distributor pricing sheet"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Business Unit</label>
              <select
                value={businessId}
                onChange={(e) =>
                  setBusinessId(e.target.value as Exclude<BusinessId, 'all'>)
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:outline-none"
              >
                {operatingCompanies.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName} ({b.sector})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'P0' | 'P1' | 'P2')}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:outline-none"
              >
                <option value="P0">P0 · Critical</option>
                <option value="P1">P1 · High</option>
                <option value="P2">P2 · Normal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Assign To</label>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:outline-none"
              >
                {team.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Due Time</label>
              <input
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              Assign Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
