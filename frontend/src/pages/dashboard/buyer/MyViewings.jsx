import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock3, Search } from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { appointmentsApi } from '../../../services/index.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import { cn, formatDate, humanize } from '../../../lib/utils.js';

const TABS = ['upcoming', 'pending', 'confirmed', 'completed', 'all'];

export default function MyViewings() {
  usePageTitle('My viewings');
  const { data: appointments, loading, error, reload } = useApiData(() => appointmentsApi.mine(), []);
  const [tab, setTab] = useState('upcoming');

  const filtered = useMemo(() => {
    const list = appointments || [];
    if (tab === 'all') return list;
    if (tab === 'upcoming') {
      return list.filter((item) => !['cancelled', 'declined', 'completed'].includes(item.status));
    }
    return list.filter((item) => item.status === tab);
  }, [appointments, tab]);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Viewings"
        title="My viewing requests"
        description="Track the times you have suggested and the status of each request."
      >
        <Link to="/properties" className="btn-outline btn-sm">
          <Search className="h-3.5 w-3.5" /> Find a property
        </Link>
      </DashboardPageHeader>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((item) => (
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
            {humanize(item)}
          </button>
        ))}
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No viewing requests here"
          description="Open a property and choose “Request a viewing” to propose a date and time."
          actionLabel="Browse properties"
          actionTo="/properties"
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((appointment) => (
            <div
              key={appointment.id}
              className="rounded-3xl border border-forest-900/10 bg-white/65 p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900/5 text-forest-800">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <StatusPill status={appointment.status} />
              </div>
              <h2 className="mt-3 text-lg text-forest-950">
                {appointment.property ? (
                  <Link
                    to={`/properties/${appointment.property.slug}`}
                    className="hover:text-forest-700"
                    data-no-translate
                  >
                    {appointment.property.title}
                  </Link>
                ) : (
                  'Property viewing'
                )}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal/55">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-gold-dark" />
                  {formatDate(appointment.preferredDate, { weekday: 'short' })}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5 text-gold-dark" />
                  {appointment.preferredTime || 'Flexible'}
                </span>
              </div>
              {appointment.notes && (
                <p className="mt-3 rounded-xl bg-sand/40 px-3 py-2 text-xs leading-5 text-charcoal/55">
                  {appointment.notes}
                </p>
              )}
              <p className="mt-3 text-[0.62rem] text-charcoal/35">
                Requested {formatDate(appointment.createdAt)} · the listing contact will confirm
                availability.
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
