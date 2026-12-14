import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { verificationApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  Panel,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import { cn, formatDate, humanize, timeAgo } from '../../../lib/utils.js';

const TABS = ['pending', 'additional_documents', 'verified', 'rejected', 'all'];

const DECISIONS = [
  {
    value: 'verified',
    title: 'Approve documents',
    description: 'The uploaded documents appear consistent and sufficient for the Urugo badge.',
  },
  {
    value: 'additional_documents',
    title: 'Request more documents',
    description: 'The submission is incomplete or unclear. The lister can add files and resubmit.',
  },
  {
    value: 'rejected',
    title: 'Reject verification',
    description: 'The documents do not support the listing. Explain what failed review.',
  },
];

const formatBytes = (bytes) => {
  const size = Number(bytes) || 0;
  if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  if (size >= 1024) return `${Math.round(size / 1024)} KB`;
  return `${size} B`;
};

export default function AdminVerification() {
  usePageTitle('Verification queue');
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useApiData(
    () => verificationApi.adminRequests(),
    []
  );
  const [tab, setTab] = useState('pending');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [decision, setDecision] = useState('verified');
  const [notes, setNotes] = useState('');
  const [noteError, setNoteError] = useState('');
  const [saving, setSaving] = useState(false);

  const requests = data || [];

  const counts = useMemo(() => {
    const base = { all: requests.length, pending: 0, additional_documents: 0, verified: 0, rejected: 0 };
    requests.forEach((request) => {
      base[request.status] = (base[request.status] || 0) + 1;
    });
    return base;
  }, [requests]);

  const filtered = useMemo(
    () => (tab === 'all' ? requests : requests.filter((request) => request.status === tab)),
    [requests, tab]
  );

  const openReview = (request) => {
    setReviewTarget(request);
    setDecision(request.status === 'additional_documents' ? 'additional_documents' : 'verified');
    setNotes('');
    setNoteError('');
  };

  const download = async (document) => {
    try {
      const response = await verificationApi.downloadDocument(document.id);
      const disposition = response.headers?.['content-disposition'] || '';
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const filename = match?.[1] || `${document.title || 'document'}-${document.id}`;
      const url = URL.createObjectURL(response.data);
      const anchor = window.document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    }
  };

  const submitReview = async () => {
    if (!reviewTarget) return;
    if ((decision === 'rejected' || decision === 'additional_documents') && !notes.trim()) {
      setNoteError('Add a short note explaining the decision so the lister knows what to do next.');
      return;
    }
    setSaving(true);
    setNoteError('');
    try {
      const updated = await verificationApi.review(reviewTarget.id, {
        decision,
        notes: notes.trim() || undefined,
      });
      setData((current) =>
        (current || []).map((request) =>
          request.id === reviewTarget.id
            ? {
                ...request,
                ...updated,
                property: request.property
                  ? { ...request.property, verificationStatus: decision }
                  : request.property,
              }
            : request
        )
      );
      toast(`Verification marked ${humanize(decision).toLowerCase()}.`, 'success');
      setReviewTarget(null);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Trust"
        title="Verification queue"
        description="Review private documents submitted by listers. Decisions update the public badge on each listing."
      />

      <div className="flex items-start gap-3 rounded-2xl border border-forest-900/10 bg-forest-50/60 px-4 py-3 text-xs leading-6 text-charcoal/60">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
        <p>
          You are approving the <strong>document set for display purposes</strong>, not certifying title,
          ownership or build legality. If anything is unclear, request additional documents rather than
          approving.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-[0.66rem] font-bold uppercase tracking-[0.1em] transition',
              tab === item
                ? 'border-forest-900 bg-forest-900 text-cream'
                : 'border-forest-900/15 bg-white text-charcoal/55 hover:border-forest-900/30'
            )}
          >
            {humanize(item)}
            {counts[item] > 0 && <span className="ml-1 opacity-60">· {counts[item]}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={requests.length ? 'Nothing in this queue' : 'No verification requests yet'}
          description={
            requests.length
              ? 'Switch to another queue to see reviewed or pending submissions.'
              : 'When a lister submits documents, the request will appear here for review.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((request) => {
            const documents = request.documents || [];
            return (
              <article
                key={request.id}
                className={cn(
                  'rounded-3xl border bg-white/65 p-5',
                  request.status === 'pending' ? 'border-gold/35' : 'border-forest-900/10'
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={request.status} />
                      <span className="text-[0.62rem] text-charcoal/35">
                        Submitted {timeAgo(request.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-xl text-forest-950">
                      {request.property ? (
                        <Link
                          to={`/properties/${request.property.slug}`}
                          className="hover:text-forest-700"
                          data-no-translate
                        >
                          {request.property.title}
                        </Link>
                      ) : (
                        'Listing'
                      )}
                    </h2>
                    <p className="mt-1 text-[0.68rem] text-charcoal/45">
                      By {request.submitter ? `${request.submitter.firstName} ${request.submitter.lastName}` : 'Unknown'}
                      {request.submitter?.email ? ` · ${request.submitter.email}` : ''} ·{' '}
                      {formatDate(request.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {request.property && (
                      <Link
                        to={`/properties/${request.property.slug}`}
                        className="btn-ghost btn-sm"
                        title="Open listing"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    {['pending', 'additional_documents'].includes(request.status) && (
                      <button
                        type="button"
                        onClick={() => openReview(request)}
                        className="btn-primary btn-sm"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> Review
                      </button>
                    )}
                    {request.status === 'verified' && (
                      <button
                        type="button"
                        onClick={() => openReview(request)}
                        className="btn-outline btn-sm"
                      >
                        Change decision
                      </button>
                    )}
                  </div>
                </div>

                {request.notes && (
                  <p className="mt-3 rounded-2xl bg-sand/40 px-4 py-3 text-xs leading-6 text-charcoal/60">
                    <span className="font-bold uppercase tracking-[0.1em] text-charcoal/40">Lister note: </span>
                    {request.notes}
                  </p>
                )}
                {request.decisionNotes && (
                  <p className="mt-3 rounded-2xl bg-forest-50/60 px-4 py-3 text-xs leading-6 text-charcoal/60">
                    <span className="font-bold uppercase tracking-[0.1em] text-forest-800">Reviewer note: </span>
                    {request.decisionNotes}
                    {request.reviewedAt && (
                      <span className="ml-1 text-charcoal/35">· {formatDate(request.reviewedAt)}</span>
                    )}
                  </p>
                )}

                <div className="mt-3">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-charcoal/40">
                    Private documents ({documents.length})
                  </p>
                  {documents.length ? (
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {documents.map((document) => (
                        <div
                          key={document.id}
                          className="flex items-center gap-3 rounded-xl border border-forest-900/10 bg-white p-2.5"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest-900/5 text-forest-800">
                            <FileText className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-forest-950">{document.title}</p>
                            <p className="text-[0.58rem] text-charcoal/40">
                              {humanize(document.type)} · {formatBytes(document.sizeBytes)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => download(document)}
                            className="rounded-lg p-2 text-charcoal/45 hover:bg-sand hover:text-forest-900"
                            aria-label={`Download ${document.title}`}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-[0.68rem] text-charcoal/40">
                      No documents are attached to this request.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Review verification"
        description={reviewTarget?.property?.title}
        size="lg"
      >
        {reviewTarget && (
          <div className="space-y-4">
            <div className="space-y-2">
              {DECISIONS.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition',
                    decision === option.value
                      ? 'border-forest-900/35 bg-white shadow-soft'
                      : 'border-forest-900/10 bg-white/50 hover:bg-white'
                  )}
                >
                  <input
                    type="radio"
                    name="verification-decision"
                    value={option.value}
                    checked={decision === option.value}
                    onChange={() => {
                      setDecision(option.value);
                      setNoteError('');
                    }}
                    className="mt-0.5 h-4 w-4 accent-forest-800"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-forest-950">{option.title}</span>
                    <span className="mt-0.5 block text-[0.68rem] leading-5 text-charcoal/50">
                      {option.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            <div>
              <label className="label" htmlFor="review-notes">
                Review notes {decision !== 'verified' && '*'}
              </label>
              <textarea
                id="review-notes"
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  setNoteError('');
                }}
                className="field min-h-[100px] text-xs"
                placeholder={
                  decision === 'additional_documents'
                    ? 'Say exactly which document is missing or unclear.'
                    : decision === 'rejected'
                      ? 'Explain why the submitted documents are not acceptable.'
                      : 'Optional internal note for the lister.'
                }
              />
              {noteError && <p className="mt-1 text-[0.68rem] text-red-600">{noteError}</p>}
              <p className="mt-1 text-[0.62rem] text-charcoal/40">
                The lister receives these notes with the decision and by email when configured.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setReviewTarget(null)} className="btn-ghost">
                Cancel
              </button>
              <button
                type="button"
                onClick={submitReview}
                disabled={saving}
                className={cn(
                  'btn',
                  decision === 'rejected'
                    ? 'bg-red-700 text-white hover:bg-red-800'
                    : decision === 'additional_documents'
                      ? 'btn-gold'
                      : 'btn-primary'
                )}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : decision === 'rejected' ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                {saving ? 'Saving…' : humanize(decision)}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
