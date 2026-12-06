import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  CalendarDays,
  Check,
  FileText,
  Link as LinkIcon,
  Save,
} from 'lucide-react';
import {
  BusinessId,
  BusinessUnit,
  ContentItem,
  ContentStage,
  ReviewStatus,
  TeamNode,
} from '../../types/crm';
import {
  CONTENT_CHANNELS,
  CONTENT_STAGES,
} from '../ContentScheduleModal';
import { BusinessAvatar } from '../BusinessAvatar';

interface ContentPostDetailViewProps {
  businesses: BusinessUnit[];
  team: TeamNode[];
  contentItems: ContentItem[];
  onUpdateContent: (item: ContentItem) => void;
}

const REVIEW_STATUSES: ReviewStatus[] = [
  'Pending',
  'Changes Requested',
  'Approved',
];

export const ContentPostDetailView: React.FC<ContentPostDetailViewProps> = ({
  businesses,
  team,
  contentItems,
  onUpdateContent,
}) => {
  const { businessId = 'all', postId } = useParams<{
    businessId: string;
    postId: string;
  }>();
  const navigate = useNavigate();

  const post = contentItems.find((c) => c.id === postId);

  const [title, setTitle] = useState('');
  const [serialNo, setSerialNo] = useState('');
  const [bizId, setBizId] = useState<Exclude<BusinessId, 'all'>>('all');
  const [channel, setChannel] = useState<ContentItem['channel']>('Instagram');
  const [format, setFormat] = useState('');
  const [postDate, setPostDate] = useState('');
  const [stage, setStage] = useState<ContentStage>('Drafting');
  const [owner, setOwner] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [draftBody, setDraftBody] = useState('');
  const [briefNotes, setBriefNotes] = useState('');
  const [assetUrl, setAssetUrl] = useState('');
  const [reviewDate, setReviewDate] = useState('');
  const [reviewer, setReviewer] = useState('');
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('Pending');
  const [reviewNotes, setReviewNotes] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (!post) return;
    setTitle(post.title);
    setSerialNo(post.serialNo !== undefined ? String(post.serialNo) : '');
    setBizId(post.businessId);
    setChannel(post.channel);
    setFormat(post.format);
    setPostDate(post.postDate);
    setStage(post.stage);
    setOwner(post.owner);
    setAssignees(
      post.assignees && post.assignees.length > 0
        ? post.assignees
        : post.assignedTo
        ? post.assignedTo
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : []
    );
    setDraftBody(post.draftBody ?? '');
    setBriefNotes(post.briefNotes ?? '');
    setAssetUrl(post.assetUrl ?? '');
    setReviewDate(post.reviewDate ?? '');
    setReviewer(post.reviewer ?? '');
    setReviewStatus(post.reviewStatus ?? 'Pending');
    setReviewNotes(post.reviewNotes ?? '');
  }, [post]);

  if (!post) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-base font-semibold text-slate-900">Post Not Found</h2>
        <p className="mt-1 text-xs text-slate-500">
          This content item may have been removed or is still syncing.
        </p>
        <button
          onClick={() => navigate(`/b/${businessId}/content-planning`)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Content Planning
        </button>
      </div>
    );
  }

  const operatingCompanies = businesses.filter((b) => b.id !== 'all');
  const currentBiz = businesses.find((b) => b.id === bizId) ?? businesses[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSerial = serialNo.trim() ? Number(serialNo.trim()) : undefined;
    onUpdateContent({
      ...post,
      serialNo:
        parsedSerial !== undefined && !Number.isNaN(parsedSerial)
          ? parsedSerial
          : undefined,
      title: title.trim() || post.title,
      businessId: bizId,
      channel,
      format: format.trim() || 'Campaign Asset',
      postDate,
      stage,
      owner,
      assignedTo: assignees.length > 0 ? assignees.join(', ') : undefined,
      assignees,
      draftBody,
      briefNotes,
      assetUrl: assetUrl.trim() || undefined,
      reviewDate: reviewDate || undefined,
      reviewer: reviewer || undefined,
      reviewStatus,
      reviewNotes,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/b/${businessId}/content-planning`)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Content Queue
          </button>
          <button
            type="button"
            onClick={() => navigate(`/b/${businessId}/marketing-calendar`)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <CalendarDays className="h-3.5 w-3.5 text-indigo-600" /> Marketing Calendar
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <Check className="h-3.5 w-3.5" /> Draft &amp; Review Saved
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-slate-800"
          >
            <Save className="h-3.5 w-3.5" /> Save Post &amp; Review
          </button>
        </div>
      </div>

      {/* Main Layout: Left Drafting Canvas (2 cols) + Right Metadata & Scheduled Review (1 col) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT: Content Drafting Workspace */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <BusinessAvatar business={currentBiz} size="sm" />
              <span className="text-xs font-medium text-slate-500">
                {currentBiz.name} · {channel}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-3">
              <div className="col-span-1">
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Serial No.
                </label>
                <input
                  type="number"
                  min={1}
                  value={serialNo}
                  onChange={(e) => setSerialNo(e.target.value)}
                  placeholder="#"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-base font-semibold text-slate-900 focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div className="col-span-3">
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Post / Campaign Title
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-base font-semibold text-slate-900 focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <FileText className="h-3.5 w-3.5 text-indigo-600" />
                  Content Draft (Hook, Copy, Script &amp; CTA)
                </label>
                <span className="text-[11px] text-slate-400">
                  {draftBody.length} chars
                </span>
              </div>
              <textarea
                rows={11}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Write your full post caption, video script, carousel slide-by-slide copy, hashtags, and call-to-action here..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Creative / Visual Brief
                </label>
                <textarea
                  rows={3}
                  value={briefNotes}
                  onChange={(e) => setBriefNotes(e.target.value)}
                  placeholder="Visual direction, B-roll notes, or design instructions..."
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-700">
                  <LinkIcon className="h-3 w-3 text-slate-400" /> Asset / Figma / Drive Link
                </label>
                <input
                  value={assetUrl}
                  onChange={(e) => setAssetUrl(e.target.value)}
                  placeholder="https://drive.google.com/... or Figma link"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Assignment, Schedule & Scheduled Review */}
        <div className="space-y-5">
          {/* Assignment & Posting Details */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Assignment &amp; Publishing
            </h2>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Business Unit
                </label>
                <select
                  value={bizId}
                  onChange={(e) => setBizId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  {operatingCompanies.length === 0 && (
                    <option value="all">Group Portfolio</option>
                  )}
                  {operatingCompanies.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Owner (Creator)
                </label>
                <select
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  {owner &&
                    !team.some((m) => m.status !== 'Suspended' && m.name === owner) && (
                      <option value={owner}>{owner} (Inactive)</option>
                    )}
                  {team
                    .filter((m) => m.status !== 'Suspended')
                    .map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block font-medium text-slate-700">
                  Assigned To ({assignees.length} selected)
                </label>
                <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
                  {team
                    .filter((m) => m.status !== 'Suspended')
                    .map((m) => {
                      const checked = assignees.includes(m.name);
                      return (
                        <label
                          key={m.id}
                          className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1 hover:bg-white"
                        >
                          <span className="flex items-center gap-2 text-slate-800">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setAssignees((prev) =>
                                  prev.includes(m.name)
                                    ? prev.filter((n) => n !== m.name)
                                    : [...prev, m.name]
                                )
                              }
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

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Channel
                  </label>
                  <select
                    value={channel}
                    onChange={(e) =>
                      setChannel(e.target.value as ContentItem['channel'])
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
                  <label className="mb-1 block font-medium text-slate-700">
                    Format
                  </label>
                  <input
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Posting Date
                  </label>
                  <input
                    type="date"
                    value={postDate}
                    onChange={(e) => setPostDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as ContentStage)}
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
            </div>
          </div>

          {/* Scheduled Review Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Scheduled Review
              </h2>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Schedule a review date and track approval feedback before publishing
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Review Date
                  </label>
                  <input
                    type="date"
                    value={reviewDate}
                    onChange={(e) => setReviewDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-slate-700">
                    Review Status
                  </label>
                  <select
                    value={reviewStatus}
                    onChange={(e) =>
                      setReviewStatus(e.target.value as ReviewStatus)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                  >
                    {REVIEW_STATUSES.map((rs) => (
                      <option key={rs} value={rs}>
                        {rs}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Reviewer
                </label>
                <select
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-slate-800"
                >
                  <option value="">Select Reviewer</option>
                  {team.map((m) => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-medium text-slate-700">
                  Review Notes &amp; Feedback
                </label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Feedback from Founder / Marketing Lead..."
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-slate-800 focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
