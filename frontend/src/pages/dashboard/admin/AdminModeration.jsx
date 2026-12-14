import { useState } from 'react';
import { Flag, MessageSquare, ShieldCheck } from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { adminApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import { DashboardPageHeader, Panel, StatusPill } from '../../../components/dashboard/DashboardBits.jsx';
import { formatDate, fullName } from '../../../lib/utils.js';

export default function AdminModeration() {
  usePageTitle('Reports & reviews');
  const { toast } = useToast();
  const [tab, setTab] = useState('reports');
  const reports = useApiData(() => adminApi.reports(), []);
  const reviews = useApiData(() => adminApi.reviews(), []);

  const updateReport = async (id, status) => {
    try {
      await adminApi.updateReport(id, { status });
      toast('Report updated.', 'success');
      reports.reload();
    } catch (err) {
      toast(getApiError(err).message, 'error');
    }
  };

  const updateReview = async (id, status) => {
    try {
      await adminApi.updateReview(id, { status });
      toast('Review updated.', 'success');
      reviews.reload();
    } catch (err) {
      toast(getApiError(err).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Trust & safety"
        title="Reports and reviews"
        description="Handle listing reports and moderate agent reviews. Approving a review does not endorse the agent."
      />

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setTab('reports')} className={tab === 'reports' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}>
          <Flag className="h-4 w-4" /> Reports
        </button>
        <button type="button" onClick={() => setTab('reviews')} className={tab === 'reviews' ? 'btn-primary btn-sm' : 'btn-outline btn-sm'}>
          <MessageSquare className="h-4 w-4" /> Agent reviews
        </button>
      </div>

      {tab === 'reports' ? (
        <Panel title="Reports" description="Triage reports from signed-in users and guests.">
          {reports.loading && <div className="skeleton h-40 rounded-2xl" />}
          {reports.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{reports.error}</p>}
          <div className="space-y-3">
            {(reports.data || []).map((report) => (
              <article key={report.id} className="rounded-2xl border border-forest-900/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-forest-950">{report.reason}</p>
                    <p className="mt-1 text-[0.66rem] text-charcoal/45">
                      {report.targetType} #{report.targetId} · {formatDate(report.createdAt)} ·{' '}
                      {report.reporter ? `${fullName(report.reporter)} (${report.reporter.email})` : 'Guest report'}
                    </p>
                  </div>
                  <StatusPill status={report.status} />
                </div>
                {report.details && <p className="mt-2 text-xs leading-6 text-charcoal/60">{report.details}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {['reviewing', 'resolved', 'dismissed'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateReport(report.id, status)}
                      disabled={report.status === status}
                      className="btn-outline btn-sm"
                    >
                      {status === 'reviewing' ? 'Start review' : status === 'resolved' ? 'Resolve' : 'Dismiss'}
                    </button>
                  ))}
                </div>
              </article>
            ))}
            {!reports.loading && !reports.data?.length && <p className="py-8 text-center text-sm text-charcoal/45">No reports yet.</p>}
          </div>
        </Panel>
      ) : (
        <Panel title="Pending and published reviews" description="Only approved reviews appear on agent profiles.">
          {reviews.loading && <div className="skeleton h-40 rounded-2xl" />}
          {reviews.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{reviews.error}</p>}
          <div className="space-y-3">
            {(reviews.data || []).map((review) => (
              <article key={review.id} className="rounded-2xl border border-forest-900/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-forest-950">
                      {review.rating}/5 · {review.agent ? fullName(review.agent) : 'Agent'}
                    </p>
                    <p className="mt-1 text-[0.66rem] text-charcoal/45">
                      By{' '}
                      <span data-no-translate={review.author ? '' : undefined}>
                        {review.author ? fullName(review.author) : 'User'}
                      </span>{' '}
                      · {formatDate(review.createdAt)}
                      {review.verifiedInteraction ? ' · Platform interaction on record' : ''}
                    </p>
                  </div>
                  <StatusPill status={review.status} />
                </div>
                {review.title && (
                  <p className="mt-2 text-xs font-semibold text-forest-950" data-no-translate>
                    {review.title}
                  </p>
                )}
                <p className="mt-1 text-xs leading-6 text-charcoal/60" data-no-translate>
                  {review.body}
                </p>
                {review.property && (
                  <p className="mt-1 text-[0.64rem] text-charcoal/40">
                    Listing: <span data-no-translate>{review.property.title}</span>
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => updateReview(review.id, 'approved')} disabled={review.status === 'approved'} className="btn-primary btn-sm">
                    <ShieldCheck className="h-4 w-4" /> Approve
                  </button>
                  <button type="button" onClick={() => updateReview(review.id, 'rejected')} disabled={review.status === 'rejected'} className="btn-outline btn-sm text-red-700">
                    Reject
                  </button>
                </div>
              </article>
            ))}
            {!reviews.loading && !reviews.data?.length && <p className="py-8 text-center text-sm text-charcoal/45">No reviews yet.</p>}
          </div>
        </Panel>
      )}
    </div>
  );
}
