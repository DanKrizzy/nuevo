import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  CalendarDays,
  Check,
  Clock3,
  Mail,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { appointmentsApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import { cn, formatDate, humanize, timeAgo } from '../../../lib/utils.js';

const TABS = ['upcoming', 'pending', 'confirmed', 'completed', 'declined', 'cancelled', 'all'];

const today = () => new Date().toISOString().slice(0, 10);

export default function ReceivedAppointments() {
  usePageTitle('Viewing requests');
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useApiData(
    () => appointmentsApi.received(),
    []
  );
  const [tab, setTab] = useState('upcoming');
  const [keyword, setKeyword] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const appointments = data || [];

  const filtered = useMemo(() => {
    const list = appointments.filter((appointment) => {
      if (tab === 'upcoming') {
        return (
          !['declined', 'cancelled', 'completed'].includes(appointment.status) &&
          appointment.preferredDate >= today()
        );
      }
      if (tab !== 'all' && appointment.status !== tab) return false;
      return true;
    });
    if (!keyword.trim()) return list;
    const term = keyword.trim().toLowerCase();
    return list.filter((appointment) =>
      [appointment.name, appointment.email, appointment.property?.title]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [appointments, tab, keyword]);

  const counts = useMemo(() => {
    const base = { all: appointments.length, upcoming: 0 };
    TABS.forEach((status) => {
      if (status !== 'all' && status !== 'upcoming') base[status] = 0;
    });
    appointments.forEach((appointment) => {
      base[appointment.status] = (base[appointment.status] || 0) + 1;
      if (
        !['declined', 'cancelled', 'completed'].includes(appointment.status) &&
        appointment.preferredDate >= today()
      ) {
        base.upcoming += 1;
      }
    });
    return base;
  }, [appointments]);

  const updateStatus = async (appointment, status) => {
    setBusyId(appointment.id);
    try {
      const updated = await appointmentsApi.updateStatus(appointment.id, status);
      setData((current) =>
        (current || []).map((item) => (item.id === appointment.id ? { ...item, ...updated } : item))
      );
      toast(`Viewing request ${humanize(status).toLowerCase()}.`, 'success');
      setConfirmTarget(null);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const askToChange = (appointment, status) => {
    setConfirmTarget({ appointment, status });
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Viewings"
        title="Viewing requests"
        description="Confirm, reschedule by phone, or decline visits requested for your listings."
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
            placeholder="Search name or listing"
            className="field py-2 pl-9 text-xs"
            aria-label="Search viewing requests"
          />
        </div>
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={appointments.length ? 'No requests in this view' : 'No viewing requests yet'}
          description={
            appointments.length
              ? 'Try another tab or clear your search.'
              : 'When someone requests to visit a listing, it will appear here for you to confirm.'
          }
          actionLabel={appointments.length ? undefined : 'View my listings'}
          actionTo={appointments.length ? undefined : '/dashboard/agent/properties'}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((appointment) => (
            <article
              key={appointment.id}
              className={cn(
                'flex flex-col rounded-3xl border bg-white/65 p-5',
                appointment.status === 'pending' ? 'border-gold/35' : 'border-forest-900/10'
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900/5 text-forest-800">
                    <CalendarDays className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-forest-950">{appointment.name}</p>
                    <p className="text-[0.62rem] text-charcoal/40">Requested {timeAgo(appointment.createdAt)}</p>
                  </div>
                </div>
                <StatusPill status={appointment.status} />
              </div>

              <div className="mt-4 rounded-2xl bg-sand/40 p-3">
                <p className="font-display text-lg leading-tight text-forest-950">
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
                </p>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal/55">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-gold-dark" />
                    {formatDate(appointment.preferredDate, { weekday: 'short' })}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-3.5 w-3.5 text-gold-dark" />
                    {appointment.preferredTime || 'Flexible'}
                  </span>
                </div>
              </div>

              {appointment.notes && (
                <p className="mt-3 whitespace-pre-line text-xs leading-6 text-charcoal/55">
                  “{appointment.notes}”
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.68rem] text-charcoal/45">
                <a href={`mailto:${appointment.email}`} className="inline-flex items-center gap-1 hover:text-forest-800">
                  <Mail className="h-3 w-3" /> {appointment.email}
                </a>
                {appointment.phone && (
                  <a href={`tel:${appointment.phone}`} className="inline-flex items-center gap-1 hover:text-forest-800">
                    <Phone className="h-3 w-3" /> {appointment.phone}
                  </a>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-forest-900/10 pt-3">
                {appointment.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateStatus(appointment, 'confirmed')}
                      disabled={busyId === appointment.id}
                      className="btn-primary btn-sm"
                    >
                      <Check className="h-3.5 w-3.5" /> Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => askToChange(appointment, 'declined')}
                      disabled={busyId === appointment.id}
                      className="btn-outline btn-sm text-red-700"
                    >
                      <X className="h-3.5 w-3.5" /> Decline
                    </button>
                  </>
                )}
                {appointment.status === 'confirmed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateStatus(appointment, 'completed')}
                      disabled={busyId === appointment.id}
                      className="btn-primary btn-sm"
                    >
                      <CalendarCheck2 className="h-3.5 w-3.5" /> Mark completed
                    </button>
                    <button
                      type="button"
                      onClick={() => askToChange(appointment, 'cancelled')}
                      disabled={busyId === appointment.id}
                      className="btn-ghost btn-sm text-charcoal/50"
                    >
                      Cancel viewing
                    </button>
                  </>
                )}
                {['declined', 'cancelled'].includes(appointment.status) && (
                  <button
                    type="button"
                    onClick={() => updateStatus(appointment, 'pending')}
                    disabled={busyId === appointment.id}
                    className="btn-outline btn-sm"
                  >
                    Move back to pending
                  </button>
                )}
                <a href={`tel:${appointment.phone || ''}`} className="btn-ghost btn-sm ml-auto text-charcoal/50">
                  Contact to reschedule
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="text-[0.64rem] leading-6 text-charcoal/40">
        Urugo does not sync with external calendars. Confirming here changes the request status only — contact
        the person directly if the time needs to change.
      </p>

      <Modal
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        title={confirmTarget?.status === 'declined' ? 'Decline this viewing?' : 'Cancel this viewing?'}
        description={confirmTarget?.appointment?.property?.title || ''}
        size="sm"
      >
        <p className="text-xs leading-6 text-charcoal/55">
          The person who requested the viewing will receive a notification with the updated status. Consider
          messaging or calling them with an alternative time.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setConfirmTarget(null)} className="btn-ghost">
            Keep as is
          </button>
          <button
            type="button"
            onClick={() => updateStatus(confirmTarget.appointment, confirmTarget.status)}
            disabled={busyId === confirmTarget?.appointment?.id}
            className="btn bg-red-700 text-white hover:bg-red-800"
          >
            {confirmTarget?.status === 'declined' ? 'Decline request' : 'Cancel viewing'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
