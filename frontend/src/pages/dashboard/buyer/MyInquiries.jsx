import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Search } from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { inquiriesApi } from '../../../services/index.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import { cn, formatDate, humanize, timeAgo } from '../../../lib/utils.js';

const TABS = ['all', 'new', 'read', 'responded', 'closed'];

export default function MyInquiries() {
  usePageTitle('My inquiries');
  const { data: inquiries, loading, error, reload } = useApiData(() => inquiriesApi.mine(), []);
  const [tab, setTab] = useState('all');

  const filtered = useMemo(
    () => (inquiries || []).filter((inquiry) => tab === 'all' || inquiry.status === tab),
    [inquiries, tab]
  );

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Conversations"
        title="My inquiries"
        description="Messages you have sent to listing contacts, with their current status."
      >
        <Link to="/properties" className="btn-outline btn-sm">
          <Search className="h-3.5 w-3.5" /> Ask about a property
        </Link>
      </DashboardPageHeader>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((item) => {
          const count = item === 'all' ? inquiries?.length || 0 : (inquiries || []).filter((i) => i.status === item).length;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] transition',
                tab === item
                  ? 'border-forest-900 bg-forest-900 text-cream'
                  : 'border-forest-900/15 bg-white/60 text-charcoal/55 hover:border-forest-900/30'
              )}
            >
              {humanize(item)} {count > 0 && <span className="opacity-60">· {count}</span>}
            </button>
          );
        })}
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={tab === 'all' ? 'No inquiries yet' : `No ${tab} inquiries`}
          description="Open a property and use the inquiry form to ask the listing contact a specific question."
          actionLabel="Browse properties"
          actionTo="/properties"
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((inquiry) => (
            <div key={inquiry.id} className="rounded-3xl border border-forest-900/10 bg-white/65 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-gold-dark">
                    {humanize(inquiry.type)} · {timeAgo(inquiry.createdAt)}
                  </p>
                  <h2 className="mt-1 text-lg text-forest-950">
                    {inquiry.property ? (
                      <Link
                        to={`/properties/${inquiry.property.slug}`}
                        className="hover:text-forest-700"
                        data-no-translate
                      >
                        {inquiry.property.title}
                      </Link>
                    ) : (
                      'General inquiry'
                    )}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={inquiry.status} />
                  <span className="text-[0.62rem] text-charcoal/35">{formatDate(inquiry.createdAt)}</span>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line rounded-2xl bg-sand/40 px-4 py-3 text-sm leading-6 text-charcoal/65">
                {inquiry.message}
              </p>
              <p className="mt-2 text-[0.65rem] text-charcoal/40">
                Replies are sent to {inquiry.email}. You can also contact the listing directly from the
                property page.
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
