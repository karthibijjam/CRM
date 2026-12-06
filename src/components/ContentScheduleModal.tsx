import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  BusinessId,
  BusinessUnit,
  ContentItem,
  ContentStage,
  TeamNode,
} from '../types/crm';

export const CONTENT_STAGES: ContentStage[] = [
  'Drafting',
  'In Review',
  'Approved',
  'Scheduled',
  'Published',
];

export const CONTENT_CHANNELS: ContentItem['channel'][] = [
  'Instagram',
  'YouTube',
  'LinkedIn',
  'Blog / Docs',
  'Meta Ads',
  'Email',
];

interface ContentScheduleModalProps {
  open: boolean;
  editingItem: ContentItem | null;
  prefillDate?: string;
  activeBusiness: BusinessUnit;
  businesses: BusinessUnit[];
  team: TeamNode[];
  currentUserName?: string;
  onClose: () => void;
  onSave: (item: ContentItem, isEdit: boolean) => void;
}

const getTodayDateStr = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

export const ContentScheduleModal: React.FC<ContentScheduleModalProps> = ({
  open,
  editingItem,
  prefillDate,
  activeBusiness,
  businesses,
  team,
  currentUserName,
  onClose,
  onSave,
}) => {
  const operatingCompanies = businesses.filter((b) => b.id !== 'all');

  const [fTitle, setFTitle] = useState('');
  const [fSerialNo, setFSerialNo] = useState('');
  const [fBizId, setFBizId] = useState<Exclude<BusinessId, 'all'>>('all');
  const [fChannel, setFChannel] = useState<ContentItem['channel']>('Instagram');
  const [fFormat, setFFormat] = useState('Reel / Short');
  const [fDate, setFDate] = useState(getTodayDateStr);
  const [fStage, setFStage] = useState<ContentStage>('Drafting');
  const [fOwner, setFOwner] = useState(currentUserName ?? '');
  const [fAssignees, setFAssignees] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setFTitle(editingItem.title);
      setFSerialNo(
        editingItem.serialNo !== undefined ? String(editingItem.serialNo) : ''
      );
      setFBizId(editingItem.businessId);
      setFChannel(editingItem.channel);
      setFFormat(editingItem.format);
      setFDate(editingItem.postDate);
      setFStage(editingItem.stage);
      setFOwner(editingItem.owner);
      setFAssignees(
        editingItem.assignees && editingItem.assignees.length > 0
          ? editingItem.assignees
          : editingItem.assignedTo
          ? editingItem.assignedTo
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : []
      );
    } else {
      setFTitle('');
      setFSerialNo('');
      setFBizId(
        activeBusiness.id === 'all'
          ? operatingCompanies[0]?.id ?? 'all'
          : activeBusiness.id
      );
      setFChannel('Instagram');
      setFFormat('Reel / Short');
      setFDate(prefillDate ?? getTodayDateStr());
      setFStage('Drafting');
      setFOwner(currentUserName ?? team[0]?.name ?? '');
      setFAssignees([]);
    }
    // Only initialize when modal opens or editingItem changes so background syncs don't reset inputs
  }, [open, editingItem]);

  if (!open) return null;

  const activeTeam = team.filter((m) => m.status !== 'Suspended');

  const toggleFAssignee = (memberName: string) => {
    setFAssignees((prev) =>
      prev.includes(memberName)
        ? prev.filter((n) => n !== memberName)
        : [...prev, memberName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fTitle.trim()) return;
    const parsedSerial = fSerialNo.trim() ? Number(fSerialNo.trim()) : undefined;
    const item: ContentItem = {
      ...(editingItem ?? {}),
      id: editingItem ? editingItem.id : `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      serialNo:
        parsedSerial !== undefined && !Number.isNaN(parsedSerial)
          ? parsedSerial
          : undefined,
      title: fTitle.trim(),
      businessId: fBizId,
      channel: fChannel,
      format: fFormat.trim() || 'Campaign Asset',
      postDate: fDate,
      stage: fStage,
      owner: fOwner,
      assignedTo: fAssignees.length > 0 ? fAssignees.join(', ') : undefined,
      assignees: fAssignees,
    };
    onSave(item, Boolean(editingItem));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            {editingItem ? 'Edit Scheduled Content' : 'Schedule Marketing Content'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div className="grid grid-cols-4 gap-3">
            <div className="col-span-1">
              <label className="mb-1 block font-medium text-slate-700">
                Serial No.
              </label>
              <input
                type="number"
                min={1}
                value={fSerialNo}
                onChange={(e) => setFSerialNo(e.target.value)}
                placeholder="e.g. 1"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
            <div className="col-span-3">
              <label className="mb-1 block font-medium text-slate-700">
                Content / Campaign Title
              </label>
              <input
                required
                value={fTitle}
                onChange={(e) => setFTitle(e.target.value)}
                placeholder="e.g., Product Launch Teaser Reel"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Business Unit
              </label>
              <select
                value={fBizId}
                onChange={(e) => setFBizId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
              >
                {operatingCompanies.length === 0 && (
                  <option value="all">Group Portfolio</option>
                )}
                {operatingCompanies.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Posting Date
              </label>
              <input
                required
                type="date"
                value={fDate}
                onChange={(e) => setFDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">Channel</label>
              <select
                value={fChannel}
                onChange={(e) =>
                  setFChannel(e.target.value as ContentItem['channel'])
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
              >
                {CONTENT_CHANNELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Format</label>
              <input
                value={fFormat}
                onChange={(e) => setFFormat(e.target.value)}
                placeholder="e.g., Reel / Case Study"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium text-slate-700">
                Owner (Created By)
              </label>
              <select
                value={fOwner}
                onChange={(e) => setFOwner(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
              >
                {fOwner && !activeTeam.some((m) => m.name === fOwner) && (
                  <option value={fOwner}>{fOwner} (Inactive)</option>
                )}
                {activeTeam.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-slate-700">Stage</label>
              <select
                value={fStage}
                onChange={(e) => setFStage(e.target.value as ContentStage)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
              >
                {CONTENT_STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-slate-700">
              Assigned To ({fAssignees.length} selected)
            </label>
            <div className="max-h-32 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
              {activeTeam.map((m) => {
                const checked = fAssignees.includes(m.name);
                return (
                  <label
                    key={m.id}
                    className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1 hover:bg-white"
                  >
                    <span className="flex items-center gap-2 text-slate-800">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFAssignee(m.name)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-slate-900"
                      />
                      <span className="font-medium">{m.name}</span>
                    </span>
                    <span className="text-[10px] text-slate-400">{m.roleTitle}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-800"
            >
              {editingItem ? 'Update Schedule' : 'Add to Calendar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
