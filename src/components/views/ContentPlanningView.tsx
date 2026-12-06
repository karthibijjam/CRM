import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  ExternalLink,
  FileText,
  Plus,
} from 'lucide-react';
import {
  BusinessUnit,
  ContentItem,
  ContentStage,
  ModuleId,
  TeamNode,
} from '../../types/crm';
import {
  CONTENT_CHANNELS,
  CONTENT_STAGES,
  ContentScheduleModal,
} from '../ContentScheduleModal';

interface ContentPlanningViewProps {
  activeBusiness: BusinessUnit;
  businesses: BusinessUnit[];
  team: TeamNode[];
  currentUserName?: string;
  contentItems: ContentItem[];
  onAddContent: (item: ContentItem) => void;
  onUpdateContent: (item: ContentItem) => void;
  onSelectModule: (id: ModuleId) => void;
}

type SortKey =
  | 'serialNo'
  | 'title'
  | 'business'
  | 'channel'
  | 'postDate'
  | 'stage';

const STAGE_BADGE: Record<ContentStage, string> = {
  Drafting: 'bg-slate-100 text-slate-700',
  'In Review': 'bg-amber-50 text-amber-700',
  Approved: 'bg-sky-50 text-sky-700',
  Scheduled: 'bg-indigo-50 text-indigo-700',
  Published: 'bg-emerald-50 text-emerald-700',
};

const SafeDateInput: React.FC<{
  value: string;
  onCommit: (nextDate: string) => void;
}> = ({ value, onCommit }) => {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commitIfValid = () => {
    if (!draft || draft === value) return;
    const year = Number(draft.split('-')[0]);
    if (Number.isNaN(year) || year < 2020 || year > 2099) {
      setDraft(value);
      return;
    }
    onCommit(draft);
  };

  return (
    <input
      type="date"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commitIfValid}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          (e.target as HTMLInputElement).blur();
        }
      }}
      className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-slate-400 focus:outline-none"
    />
  );
};

const SafeSerialInput: React.FC<{
  value?: number;
  onCommit: (nextSerial: number | undefined) => void;
}> = ({ value, onCommit }) => {
  const [draft, setDraft] = useState(value !== undefined ? String(value) : '');

  useEffect(() => {
    setDraft(value !== undefined ? String(value) : '');
  }, [value]);

  const commit = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      if (value !== undefined) onCommit(undefined);
      return;
    }
    const num = Number(trimmed);
    if (!Number.isNaN(num) && num >= 1 && num !== value) {
      onCommit(num);
    }
  };

  return (
    <input
      type="number"
      min={1}
      value={draft}
      placeholder="—"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          (e.target as HTMLInputElement).blur();
        }
      }}
      className="w-14 rounded border border-slate-200 bg-white px-2 py-1 text-center font-mono text-xs font-semibold text-slate-800 focus:border-slate-400 focus:outline-none"
    />
  );
};

export const ContentPlanningView: React.FC<ContentPlanningViewProps> = ({
  activeBusiness,
  businesses,
  team,
  currentUserName,
  contentItems,
  onAddContent,
  onUpdateContent,
  onSelectModule,
}) => {
  const navigate = useNavigate();
  const [stageFilter, setStageFilter] = useState<'All' | ContentStage>('All');
  const [channelFilter, setChannelFilter] = useState<string>('All');
  const [businessFilter, setBusinessFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('serialNo');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);

  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const findBiz = (id: string) =>
    businesses.find((b) => b.id === id) ?? businesses[0];

  const scopedItems = contentItems.filter(
    (item) =>
      activeBusiness.id === 'all' || item.businessId === activeBusiness.id
  );

  const filteredItems = scopedItems
    .filter((item) => stageFilter === 'All' || item.stage === stageFilter)
    .filter((item) => channelFilter === 'All' || item.channel === channelFilter)
    .filter(
      (item) => businessFilter === 'All' || item.businessId === businessFilter
    )
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      switch (sortKey) {
        case 'serialNo': {
          const sa = a.serialNo ?? Number.MAX_SAFE_INTEGER;
          const sb = b.serialNo ?? Number.MAX_SAFE_INTEGER;
          return (sa - sb) * dir;
        }
        case 'title':
          return a.title.localeCompare(b.title) * dir;
        case 'business':
          return (
            findBiz(a.businessId).shortName.localeCompare(
              findBiz(b.businessId).shortName
            ) * dir
          );
        case 'channel': {
          const chCmp = a.channel.localeCompare(b.channel);
          return (chCmp !== 0 ? chCmp : a.format.localeCompare(b.format)) * dir;
        }
        case 'postDate':
          return a.postDate.localeCompare(b.postDate) * dir;
        case 'stage':
          return (
            (CONTENT_STAGES.indexOf(a.stage) - CONTENT_STAGES.indexOf(b.stage)) *
            dir
          );
        default:
          return 0;
      }
    });

  const renderSortArrows = (col: SortKey) => (
    <span className="ml-1 inline-flex items-center gap-0.5">
      <button
        type="button"
        onClick={() => {
          setSortKey(col);
          setSortDir('asc');
        }}
        title="Sort Ascending"
        className={`rounded p-0.5 transition ${
          sortKey === col && sortDir === 'asc'
            ? 'bg-slate-900 text-white'
            : 'text-slate-400 hover:bg-slate-200 hover:text-slate-700'
        }`}
      >
        <ArrowUp className="h-3 w-3" />
      </button>
      <button
        type="button"
        onClick={() => {
          setSortKey(col);
          setSortDir('desc');
        }}
        title="Sort Descending"
        className={`rounded p-0.5 transition ${
          sortKey === col && sortDir === 'desc'
            ? 'bg-slate-900 text-white'
            : 'text-slate-400 hover:bg-slate-200 hover:text-slate-700'
        }`}
      >
        <ArrowDown className="h-3 w-3" />
      </button>
    </span>
  );

  const scheduledOrApprovedCount = scopedItems.filter(
    (i) =>
      i.stage === 'Scheduled' ||
      i.stage === 'Approved' ||
      i.stage === 'Published'
  ).length;
  const inReviewCount = scopedItems.filter((i) => i.stage === 'In Review').length;
  const uniqueChannels = new Set(scopedItems.map((i) => i.channel)).size;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Content Planning &amp; Editorial Pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage sequence numbers, content briefs, approvals &amp; posting dates for{' '}
            {activeBusiness.shortName}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectModule('marketing_calendar')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <CalendarDays className="h-3.5 w-3.5 text-indigo-600" /> Open Marketing Calendar →
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Schedule Content
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Planned Assets</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {scopedItems.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Ready / Scheduled</div>
          <div className="mt-1.5 text-2xl font-semibold text-emerald-600 tabular-nums">
            {scheduledOrApprovedCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Pending Review</div>
          <div className="mt-1.5 text-2xl font-semibold text-amber-600 tabular-nums">
            {inReviewCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Active Channels</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {uniqueChannels}
          </div>
        </div>
      </div>

      {/* Content Planning Queue */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-3.5 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Content Planning Queue
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Business Filter */}
            {activeBusiness.id === 'all' && (
              <select
                value={businessFilter}
                onChange={(e) => setBusinessFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:outline-none"
              >
                <option value="All">All Businesses</option>
                {operatingCompanies.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName}
                  </option>
                ))}
              </select>
            )}

            {/* Channel Filter */}
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="All">All Channels</option>
              {[...CONTENT_CHANNELS]
                .sort((a, b) => a.localeCompare(b))
                .map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
            </select>

            {/* Stage Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {(['All', ...CONTENT_STAGES] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStageFilter(st)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    stageFilter === st
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">
                  <div className="flex items-center">
                    <span>S.No</span>
                    {renderSortArrows('serialNo')}
                  </div>
                </th>
                <th className="px-4 py-3">
                  <div className="flex items-center">
                    <span>Content Title</span>
                    {renderSortArrows('title')}
                  </div>
                </th>
                <th className="px-4 py-3">
                  <div className="flex items-center">
                    <span>Business</span>
                    {renderSortArrows('business')}
                  </div>
                </th>
                <th className="px-4 py-3">
                  <div className="flex items-center">
                    <span>Channel &amp; Format</span>
                    {renderSortArrows('channel')}
                  </div>
                </th>
                <th className="px-4 py-3">
                  <div className="flex items-center">
                    <span>Posting Date</span>
                    {renderSortArrows('postDate')}
                  </div>
                </th>
                <th className="px-4 py-3">
                  <div className="flex items-center">
                    <span>Stage</span>
                    {renderSortArrows('stage')}
                  </div>
                </th>
                <th className="px-4 py-3">Owner / Assigned To</th>
                <th className="px-5 py-3 text-right">Draft</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((item) => {
                const biz = findBiz(item.businessId);
                return (
                  <tr
                    key={item.id}
                    onClick={() =>
                      navigate(`/b/${activeBusiness.id}/content-planning/${item.id}`)
                    }
                    className="cursor-pointer transition hover:bg-slate-50/80"
                  >
                    <td
                      className="px-4 py-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <SafeSerialInput
                        value={item.serialNo}
                        onCommit={(nextSerial) =>
                          onUpdateContent({ ...item, serialNo: nextSerial })
                        }
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.title}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${biz.badgeClass}`}
                      >
                        {biz.shortName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <span className="font-medium text-slate-800">{item.channel}</span>{' '}
                      · {item.format}
                    </td>
                    <td
                      className="px-4 py-3 font-mono text-xs text-slate-700"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <SafeDateInput
                        value={item.postDate}
                        onCommit={(nextDate) =>
                          onUpdateContent({ ...item, postDate: nextDate })
                        }
                      />
                    </td>
                    <td
                      className="px-4 py-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={item.stage}
                        onChange={(e) =>
                          onUpdateContent({
                            ...item,
                            stage: e.target.value as ContentStage,
                          })
                        }
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold focus:outline-none ${STAGE_BADGE[item.stage]}`}
                      >
                        {CONTENT_STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>{item.owner}</div>
                      <div className="text-[11px] text-slate-400">
                        → {item.assignedTo || 'Unassigned'}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/b/${activeBusiness.id}/content-planning/${item.id}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredItems.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-8 text-center text-xs text-slate-400"
                  >
                    No content items match these filters. Click &ldquo;Schedule Content&rdquo; to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ContentScheduleModal
        open={modalOpen}
        editingItem={editingItem}
        activeBusiness={activeBusiness}
        businesses={businesses}
        team={team}
        currentUserName={currentUserName}
        onClose={() => setModalOpen(false)}
        onSave={(item, isEdit) =>
          isEdit ? onUpdateContent(item) : onAddContent(item)
        }
      />
    </div>
  );
};
