import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCheck,
  Mail,
  MessageSquare,
  Phone,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { inquiriesApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import { cn, formatDate, humanize, timeAgo } from '../../../lib/utils.js';

const TABS = ['all', 'new', 'read', 'responded', 'closed'];

export default function ReceivedInquiries() {
  usePageTitle('Received inquiries');
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useApiData(() => inquiriesApi.received(), []);
  const [tab, setTab] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [busyId, setBusyId] = useState(null);

  const inquiries = data || [];

  const filtered = useMemo(
    () =>
      inquiries.filter((inquiry) => {
        if (tab !== 'all' && inquiry.status !== tab) return false;
        if (!keyword.trim()) return true;
        const term = keyword.trim().toLowerCase();
        return [inquiry.name, inquiry.email, inquiry.message, inquiry.property?.title]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term));
      }),
    [inquiries, tab, keyword]
  );

  const counts = useMemo(() => {
    const base = Object.fromEntries(TABS.map((status) => [status, 0]));
    base.all = inquiries.length;
    inquiries.forEach((inquiry) => {
      base[inquiry.status] = (base[inquiry.status] || 0) + 1;
    });
    return base;
  }, [inquiries]);

  const changeStatus = async (inquiry, status) => {
    setBusyId(inquiry.id);
    try {
      const updated = await inquiriesApi.updateStatus(inquiry.id, status);
      setData((current) =>
        (current || []).map((item) => (item.id === inquiry.id ? { ...item, ...updated } : item))
      );
      toast(`Marked as ${humanize(status).toLowerCase()}.`, 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const replyHref = (inquiry) =>
    `mailto:${inquiry.email}?subject=${encodeURIComponent(
      inquiry.property ? `Re: ${inquiry.property.title}` : 'Re: Your Urugo inquiry'
    )}`;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Inbox"
        title="Received inquiries"
        description="Every message people sent about your listings, with the contact details they shared."
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-forest-900/10 bg-white/60 p-3 sm:flex-row sm:items-center sm:justify-between">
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
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal/35" />
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Search name, email, listing"
            className="field py-2 pl-9 text-xs"
            aria-label="Search inquiries"
          />
        </div>
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={inquiries.length ? 'No inquiries in this view' : 'No inquiries yet'}
          description={
            inquiries.length
              ? 'Try another status tab or clear your search.'
              : 'When someone sends a message about one of your listings, it will appear here.'
          }
          actionLabel={inquiries.length ? undefined : 'View my listings'}
          actionTo={inquiries.length ? undefined : '/dashboard/agent/properties'}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((inquiry) => (
            <article
              key={inquiry.id}
              className={cn(
                'rounded-3xl border bg-white/65 p-4 sm:p-5',
                inquiry.status === 'new' ? 'border-gold/35' : 'border-forest-900/10'
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={inquiry.status} />
                    <span className="rounded-full bg-sand px-2 py-0.5 text-[0.56rem] font-bold uppercase tracking-[0.1em] text-charcoal/50">
                      {humanize(inquiry.type)}
                    </span>
                    <span className="text-[0.62rem] text-charcoal/35">{timeAgo(inquiry.createdAt)}</span>
                  </div>
                  <h2 className="mt-2 font-display text-xl text-forest-950">
                    {inquiry.name}
                    {inquiry.user && (
                      <span className="ml-2 align-middle text-[0.6rem] font-sans font-bold uppercase tracking-[0.12em] text-emerald-700">
                        Registered
                      </span>
                    )}
                  </h2>
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[0.68rem] text-charcoal/45">
                    <a href={`mailto:${inquiry.email}`} className="inline-flex items-center gap-1 hover:text-forest-800">
                      <Mail className="h-3 w-3" /> {inquiry.email}
                    </a>
                    {inquiry.phone && (
                      <a
                        href={`tel:${inquiry.phone}`}
                        className="inline-flex items-center gap-1 hover:text-forest-800"
                      >
                        <Phone className="h-3 w-3" /> {inquiry.phone}
                      </a>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  {inquiry.property ? (
                    <Link
                      to={`/properties/${inquiry.property.slug}`}
                      className="text-xs font-semibold text-forest-900 hover:text-gold-dark"
                      data-no-translate
                    >
                      {inquiry.property.title}
                    </Link>
                  ) : (
                    <span className="text-xs text-charcoal/40">General message</span>
                  )}
                  <p className="mt-1 text-[0.62rem] text-charcoal/35">{formatDate(inquiry.createdAt)}</p>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line rounded-2xl bg-sand/40 px-4 py-3 text-sm leading-6 text-charcoal/65">
                {inquiry.message}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.62rem] text-charcoal/35">
                  Reply directly by email or phone — Urugo does not send replies on your behalf.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {inquiry.status === 'new' && (
                    <button
                      type="button"
                      onClick={() => changeStatus(inquiry, 'read')}
                      disabled={busyId === inquiry.id}
                      className="btn-outline btn-sm"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Mark read
                    </button>
                  )}
                  {inquiry.status !== 'responded' && inquiry.status !== 'closed' && (
                    <button
                      type="button"
                      onClick={() => changeStatus(inquiry, 'responded')}
                      disabled={busyId === inquiry.id}
                      className="btn-primary btn-sm"
                    >
                      <Check className="h-3.5 w-3.5" /> Mark responded
                    </button>
                  )}
                  {inquiry.status !== 'closed' ? (
                    <button
                      type="button"
                      onClick={() => changeStatus(inquiry, 'closed')}
                      disabled={busyId === inquiry.id}
                      className="btn-ghost btn-sm text-charcoal/50"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Close
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => changeStatus(inquiry, 'read')}
                      disabled={busyId === inquiry.id}
                      className="btn-ghost btn-sm text-charcoal/50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reopen
                    </button>
                  )}
                  <a href={replyHref(inquiry)} className="btn-gold btn-sm">
                    <Mail className="h-3.5 w-3.5" /> Reply
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
