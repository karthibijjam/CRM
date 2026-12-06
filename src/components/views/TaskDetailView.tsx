import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageSquare,
  Play,
  Plus,
  Square,
} from 'lucide-react';
import {
  BusinessUnit,
  ProductResearchTask,
  ProductResearchTaskStatus,
  TaskComment,
  TaskItem,
  TaskSubtask,
  TeamNode,
} from '../../types/crm';
import { BusinessAvatar } from '../BusinessAvatar';

interface TaskDetailViewProps {
  businesses: BusinessUnit[];
  team: TeamNode[];
  currentUserName: string;
  tasks: TaskItem[];
  researchTasks: ProductResearchTask[];
  subtasks: TaskSubtask[];
  comments: TaskComment[];
  onUpdateTask: (task: TaskItem) => void;
  onUpdateResearchTask: (task: ProductResearchTask) => void;
  onAddSubtask: (subtask: TaskSubtask) => void;
  onToggleSubtask: (subtask: TaskSubtask) => void;
  onAddComment: (comment: TaskComment) => void;
}

const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const formatMinutes = (mins: number) => {
  if (!mins || mins <= 0) return '0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
};

export const TaskDetailView: React.FC<TaskDetailViewProps> = ({
  businesses,
  team,
  currentUserName,
  tasks,
  researchTasks,
  subtasks,
  comments,
  onUpdateTask,
  onUpdateResearchTask,
  onAddSubtask,
  onToggleSubtask,
  onAddComment,
}) => {
  const { businessId = 'all', taskId } = useParams<{
    businessId: string;
    taskId: string;
  }>();
  const navigate = useNavigate();

  const stdTask = tasks.find((t) => t.id === taskId);
  const resTask = !stdTask ? researchTasks.find((t) => t.id === taskId) : undefined;
  const activeTask = stdTask ?? resTask;

  // Subtask form
  const [subTitle, setSubTitle] = useState('');
  const [subAssignee, setSubAssignee] = useState('');

  // Comment / Issue form
  const [commentKind, setCommentKind] = useState<'Update' | 'Issue'>('Update');
  const [commentBody, setCommentBody] = useState('');
  const [logMins, setLogMins] = useState('');

  // Persisted live timer per taskId
  const timerStorageKey = taskId ? `strata_task_timer_${taskId}` : '';
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(() => {
    if (!timerStorageKey) return null;
    try {
      const raw = localStorage.getItem(timerStorageKey);
      if (!raw) return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  });
  const timerRunning = timerStartedAt !== null;
  const [elapsedSec, setElapsedSec] = useState(() =>
    timerStartedAt ? Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000)) : 0
  );

  useEffect(() => {
    if (!timerStorageKey) {
      setTimerStartedAt(null);
      return;
    }
    try {
      const raw = localStorage.getItem(timerStorageKey);
      const parsed = raw ? Number(raw) : NaN;
      setTimerStartedAt(Number.isFinite(parsed) && parsed > 0 ? parsed : null);
    } catch {
      setTimerStartedAt(null);
    }
  }, [timerStorageKey]);

  useEffect(() => {
    if (!timerStartedAt) {
      setElapsedSec(0);
      return;
    }
    setElapsedSec(Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000)));
    const id = setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [timerStartedAt]);

  if (!activeTask) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Task Not Found</h2>
        <p className="mt-1 text-xs text-slate-500">
          This task may have been removed or is still loading.
        </p>
        <button
          onClick={() => navigate(`/b/${businessId}/my-day`)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Day
        </button>
      </div>
    );
  }

  const biz =
    businesses.find((b) => b.id === activeTask.businessId) ?? businesses[0];
  const assigneeName = stdTask ? stdTask.assignee : resTask!.assignedTo;
  const taskSubtasks = subtasks.filter((s) => s.taskId === activeTask.id);
  const taskComments = comments.filter((c) => c.taskId === activeTask.id);
  const completedCount = taskSubtasks.filter((s) => s.completed).length;
  const totalLoggedMins = activeTask.loggedMinutes ?? 0;

  const updateMeta = (patch: {
    status?: string;
    startDate?: string;
    targetDate?: string;
    estimatedHours?: number;
    loggedMinutes?: number;
  }) => {
    if (stdTask) {
      onUpdateTask({
        ...stdTask,
        status: (patch.status as TaskItem['status']) ?? stdTask.status,
        startDate: patch.startDate !== undefined ? patch.startDate : stdTask.startDate,
        targetDate: patch.targetDate !== undefined ? patch.targetDate : stdTask.targetDate,
        estimatedHours:
          patch.estimatedHours !== undefined ? patch.estimatedHours : stdTask.estimatedHours,
        loggedMinutes:
          patch.loggedMinutes !== undefined ? patch.loggedMinutes : stdTask.loggedMinutes,
      });
    } else if (resTask) {
      onUpdateResearchTask({
        ...resTask,
        status: (patch.status as ProductResearchTaskStatus) ?? resTask.status,
        startDate: patch.startDate !== undefined ? patch.startDate : resTask.startDate,
        targetDate: patch.targetDate !== undefined ? patch.targetDate : resTask.targetDate,
        estimatedHours:
          patch.estimatedHours !== undefined ? patch.estimatedHours : resTask.estimatedHours,
        loggedMinutes:
          patch.loggedMinutes !== undefined ? patch.loggedMinutes : resTask.loggedMinutes,
      });
    }
  };

  const handleStartTimer = () => {
    const now = Date.now();
    setTimerStartedAt(now);
    if (timerStorageKey) {
      localStorage.setItem(timerStorageKey, String(now));
    }
  };

  const handleStopTimer = () => {
    const finalSec = timerStartedAt
      ? Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000))
      : elapsedSec;
    setTimerStartedAt(null);
    if (timerStorageKey) {
      localStorage.removeItem(timerStorageKey);
    }
    setElapsedSec(0);
    if (finalSec < 10) return;
    const addedMins = Math.max(1, Math.round(finalSec / 60));
    updateMeta({ loggedMinutes: totalLoggedMins + addedMins });
    onAddComment({
      id: makeId('tc'),
      taskId: activeTask.id,
      author: currentUserName,
      kind: 'Update',
      body: `Logged ${formatMinutes(addedMins)} via live task timer.`,
      minutesLogged: addedMins,
      createdAt: new Date().toISOString(),
    });
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subTitle.trim()) return;
    onAddSubtask({
      id: makeId('sub'),
      taskId: activeTask.id,
      title: subTitle.trim(),
      completed: false,
      assignedTo: subAssignee || assigneeName,
    });
    setSubTitle('');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    const mins = Math.max(0, Number(logMins) || 0);
    onAddComment({
      id: makeId('tc'),
      taskId: activeTask.id,
      author: currentUserName,
      kind: commentKind,
      body: commentBody.trim(),
      minutesLogged: mins,
      createdAt: new Date().toISOString(),
    });
    if (mins > 0) {
      updateMeta({ loggedMinutes: totalLoggedMins + mins });
    }
    if (commentKind === 'Issue' && activeTask.status !== 'Blocked') {
      updateMeta({ status: 'Blocked' });
    }
    setCommentBody('');
    setLogMins('');
  };

  const statusOptions = stdTask
    ? ['Scheduled', 'In Progress', 'Blocked', 'Done']
    : ['To Do', 'In Progress', 'Blocked', 'Done'];

  const timerDisplay = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(
    elapsedSec % 60
  ).padStart(2, '0')}`;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>

        <div className="flex items-center gap-2">
          <span
            className={`rounded px-2 py-1 text-xs font-semibold ${
              activeTask.priority === 'P0'
                ? 'bg-rose-50 text-rose-700'
                : activeTask.priority === 'P1'
                ? 'bg-amber-50 text-amber-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {activeTask.priority}
          </span>
          <select
            value={activeTask.status}
            onChange={(e) => updateMeta({ status: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Simple Task Header + Timeline & Timer */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2">
              <BusinessAvatar business={biz} size="sm" />
              <span className="text-xs font-medium text-slate-500">
                {biz.shortName} · Assigned to <strong className="text-slate-800">{assigneeName}</strong>
              </span>
            </div>
            <h1 className="mt-2 text-lg font-semibold text-slate-900">
              {activeTask.title}
            </h1>
          </div>

          {/* Live Timer */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <Clock className="h-4 w-4 text-slate-500" />
            <div className="text-xs">
              <div className="text-[10px] text-slate-400">Time Logged</div>
              <div className="font-mono font-semibold text-slate-900">
                {formatMinutes(totalLoggedMins)}
                {timerRunning && (
                  <span className="ml-1.5 text-indigo-600">(+{timerDisplay})</span>
                )}
              </div>
            </div>
            {!timerRunning ? (
              <button
                type="button"
                onClick={handleStartTimer}
                className="ml-2 inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                <Play className="h-3 w-3" /> Start
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopTimer}
                className="ml-2 inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
              >
                <Square className="h-3 w-3" /> Stop &amp; Save
              </button>
            )}
          </div>
        </div>

        {/* Simple Timeline Row */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-medium text-slate-500">Start Date</label>
            <input
              type="date"
              value={activeTask.startDate ?? ''}
              onChange={(e) => updateMeta({ startDate: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-500">Target Completion Date</label>
            <input
              type="date"
              value={activeTask.targetDate ?? ''}
              onChange={(e) => updateMeta({ targetDate: e.target.value })}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-500">Estimated Hours</label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={activeTask.estimatedHours ?? ''}
              placeholder="e.g., 8"
              onChange={(e) =>
                updateMeta({ estimatedHours: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-800"
            />
          </div>
        </div>
      </div>

      {/* Simple 2-Column Workspace: Subtasks + Comments/Issues */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* LEFT: Subtasks */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Subtasks ({completedCount}/{taskSubtasks.length})
            </h2>
          </div>

          <form onSubmit={handleAddSubtask} className="mt-3 flex gap-2">
            <input
              value={subTitle}
              onChange={(e) => setSubTitle(e.target.value)}
              placeholder="Add a subtask..."
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:outline-none"
            />
            <select
              value={subAssignee}
              onChange={(e) => setSubAssignee(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700"
            >
              <option value="">{assigneeName}</option>
              {team.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          <div className="mt-4 divide-y divide-slate-100">
            {taskSubtasks.map((sub) => (
              <div
                key={sub.id}
                onClick={() => onToggleSubtask({ ...sub, completed: !sub.completed })}
                className="flex cursor-pointer items-center justify-between py-2.5 text-xs hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      sub.completed ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span
                    className={
                      sub.completed
                        ? 'text-slate-400 line-through'
                        : 'font-medium text-slate-800'
                    }
                  >
                    {sub.title}
                  </span>
                </div>
                {sub.assignedTo && (
                  <span className="text-[11px] text-slate-400">{sub.assignedTo}</span>
                )}
              </div>
            ))}
            {taskSubtasks.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">
                Break this task into smaller subtasks above.
              </p>
            )}
          </div>
        </div>

        {/* RIGHT: Comments & Issues */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="text-sm font-semibold text-slate-900">
            Work Updates, Comments &amp; Issues
          </h2>

          <form onSubmit={handleAddComment} className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setCommentKind('Update')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                    commentKind === 'Update'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  <MessageSquare className="h-3 w-3" /> Work Update
                </button>
                <button
                  type="button"
                  onClick={() => setCommentKind('Issue')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                    commentKind === 'Issue'
                      ? 'bg-rose-600 text-white shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  <AlertTriangle className="h-3 w-3" /> Report Issue
                </button>
              </div>

              <input
                type="number"
                min={0}
                value={logMins}
                onChange={(e) => setLogMins(e.target.value)}
                placeholder="+ Mins (e.g. 30)"
                className="w-28 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
              />
            </div>

            <textarea
              rows={2}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={
                commentKind === 'Issue'
                  ? 'Describe the blocker or issue...'
                  : 'What did you complete on this task?'
              }
              className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-900 focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                {commentKind === 'Issue' ? 'Post Issue' : 'Post Update'}
              </button>
            </div>
          </form>

          <div className="mt-4 max-h-72 divide-y divide-slate-100 overflow-y-auto">
            {taskComments.map((c) => (
              <div key={c.id} className="py-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{c.author}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                        c.kind === 'Issue'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {c.kind}
                    </span>
                    {c.minutesLogged ? (
                      <span className="font-mono text-[10px] text-indigo-600">
                        +{formatMinutes(c.minutesLogged)}
                      </span>
                    ) : null}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(c.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-slate-700">{c.body}</p>
              </div>
            ))}
            {taskComments.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400">
                No updates or issues posted yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
