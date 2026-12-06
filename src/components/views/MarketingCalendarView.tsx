import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
} from 'lucide-react';
import {
  BusinessUnit,
  ContentItem,
  ModuleId,
  TeamNode,
} from '../../types/crm';
import {
  CONTENT_CHANNELS,
  ContentScheduleModal,
} from '../ContentScheduleModal';

interface MarketingCalendarViewProps {
  activeBusiness: BusinessUnit;
  businesses: BusinessUnit[];
  team: TeamNode[];
  currentUserName?: string;
  contentItems: ContentItem[];
  onAddContent: (item: ContentItem) => void;
  onUpdateContent: (item: ContentItem) => void;
  onSelectModule: (id: ModuleId) => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const label = `${MONTH_NAMES[month].slice(0, 3)} ${day}`;
  return { year, month, day, dateStr, label };
};

export const MarketingCalendarView: React.FC<MarketingCalendarViewProps> = ({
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
  const today = getLocalToday();
  const [calYear, setCalYear] = useState(today.year);
  const [calMonth, setCalMonth] = useState(today.month);
  const [channelFilter, setChannelFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [prefillDate, setPrefillDate] = useState<string>(today.dateStr);

  const findBiz = (id: string) =>
    businesses.find((b) => b.id === id) ?? businesses[0];

  const scopedItems = contentItems.filter(
    (item) =>
      (activeBusiness.id === 'all' || item.businessId === activeBusiness.id) &&
      (channelFilter === 'All' || item.channel === channelFilter)
  );

  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const totalCells = Math.ceil((firstDayOfWeek + daysInMonth) / 7) * 7;

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const formatCellDate = (day: number) => {
    const mm = String(calMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${calYear}-${mm}-${dd}`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Marketing Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Visual posting schedule for {activeBusiness.shortName} — synced live with Content Planning
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectModule('content_planning')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-3.5 w-3.5 text-indigo-600" /> Content Planning Queue →
          </button>
          <button
            onClick={() => {
              setEditingItem(null);
              setPrefillDate(today.dateStr);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Schedule Post
          </button>
        </div>
      </div>

      {/* Channel Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['All', ...CONTENT_CHANNELS] as const).map((ch) => (
          <button
            key={ch}
            onClick={() => setChannelFilter(ch)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              channelFilter === ch
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {ch}
          </button>
        ))}
      </div>

      {/* Calendar Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-indigo-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {MONTH_NAMES[calMonth]} {calYear}
              </h2>
              <p className="text-[11px] text-slate-500">
                Click any date cell to schedule a post, or click an event pill to edit/reschedule
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const current = getLocalToday();
                setCalYear(current.year);
                setCalMonth(current.month);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Today ({today.label})
            </button>
            <div className="flex items-center rounded-lg border border-slate-200 bg-white">
              <button
                onClick={prevMonth}
                className="p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                title="Previous Month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2.5 text-xs font-semibold text-slate-800">
                {MONTH_NAMES[calMonth].slice(0, 3)} {calYear}
              </span>
              <button
                onClick={nextMonth}
                className="p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                title="Next Month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Day of Week Header */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Cells */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
          {Array.from({ length: totalCells }).map((_, idx) => {
            const dayNum = idx - firstDayOfWeek + 1;
            const isValidDay = dayNum >= 1 && dayNum <= daysInMonth;

            if (!isValidDay) {
              return <div key={idx} className="min-h-[120px] bg-slate-50/40 p-2" />;
            }

            const dateStr = formatCellDate(dayNum);
            const isToday = dateStr === today.dateStr;
            const dayItems = scopedItems.filter((i) => i.postDate === dateStr);

            return (
              <div
                key={idx}
                onClick={() => {
                  setEditingItem(null);
                  setPrefillDate(dateStr);
                  setModalOpen(true);
                }}
                className={`group min-h-[120px] cursor-pointer p-2 transition hover:bg-slate-50/80 ${
                  isToday ? 'bg-indigo-50/30' : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      isToday ? 'bg-indigo-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    {dayNum}
                  </span>
                  <span className="opacity-0 transition group-hover:opacity-100">
                    <Plus className="h-3.5 w-3.5 text-slate-400" />
                  </span>
                </div>

                <div className="mt-1.5 space-y-1">
                  {dayItems.map((item) => {
                    const biz = findBiz(item.businessId);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/b/${activeBusiness.id}/content-planning/${item.id}`);
                        }}
                        className={`flex w-full items-center gap-1.5 rounded-md border px-1.5 py-1 text-left text-[11px] transition hover:brightness-95 ${biz.badgeClass}`}
                        title={`${item.title} (${item.channel} · ${item.stage})`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${biz.dotClass}`}
                        />
                        <span className="truncate font-medium">
                          {item.channel}: {item.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ContentScheduleModal
        open={modalOpen}
        editingItem={editingItem}
        prefillDate={prefillDate}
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
