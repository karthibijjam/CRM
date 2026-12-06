import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BusinessId, BusinessUnit, TaskItem, TeamNode } from '../types/crm';

interface DelegateTaskModalProps {
  open: boolean;
  businesses: BusinessUnit[];
  team: TeamNode[];
  currentUserName: string;
  defaultBusinessId: BusinessId;
  onClose: () => void;
  onCreate: (task: TaskItem) => void;
}

export const DelegateTaskModal: React.FC<DelegateTaskModalProps> = ({
  open,
  businesses,
  team,
  currentUserName,
  defaultBusinessId,
  onClose,
  onCreate,
}) => {
  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const [title, setTitle] = useState('');
  const [businessId, setBusinessId] = useState<Exclude<BusinessId, 'all'>>('all');
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [priority, setPriority] = useState<'P0' | 'P1' | 'P2'>('P1');
  const [dueTime, setDueTime] = useState('03:00 PM');

  const activeTeam = team.filter((m) => m.status !== 'Suspended');

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setBusinessId(
      defaultBusinessId === 'all'
        ? operatingCompanies[0]?.id ?? 'all'
        : defaultBusinessId
    );
    setSelectedAssignees(activeTeam[0]?.name ? [activeTeam[0].name] : [currentUserName]);
    setPriority('P1');
    setDueTime('03:00 PM');
  }, [open, defaultBusinessId]);

  if (!open) return null;

  const toggleAssignee = (name: string) => {
    setSelectedAssignees((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const finalAssignees =
      selectedAssignees.length > 0 ? selectedAssignees : [currentUserName];
    const primaryMember = activeTeam.find((m) => m.name === finalAssignees[0]);
    onCreate({
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      businessId,
      module: 'my_day',
      assignee: finalAssignees.join(', '),
      assignees: finalAssignees,
      createdBy: currentUserName,
      assigneeRole: primaryMember?.roleTitle ?? 'Team Member',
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
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
          >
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
                {operatingCompanies.length === 0 && (
                  <option value="all">Group Portfolio</option>
                )}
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

          <div>
            <label className="mb-1.5 block font-medium text-slate-700">
              Assign To (Select 1 or more people)
            </label>
            <div className="max-h-32 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/60 p-2.5">
              {activeTeam.map((m) => (
                <label
                  key={m.id}
                  className="flex cursor-pointer items-center justify-between text-xs text-slate-700"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedAssignees.includes(m.name)}
                      onChange={() => toggleAssignee(m.name)}
                      className="h-3.5 w-3.5 accent-slate-900"
                    />
                    <span className="font-medium text-slate-800">{m.name}</span>
                  </span>
                  <span className="text-[11px] text-slate-400">{m.roleTitle}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-medium text-slate-700">Due Time</label>
            <input
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-800 focus:outline-none"
            />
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
              Assign Task ({selectedAssignees.length || 1})
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
