import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Heart,
  MessageSquare,
  Search,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { useFavorites } from '../../../context/FavoritesContext.jsx';
import {
  appointmentsApi,
  favoritesApi,
  inquiriesApi,
  savedSearchApi,
} from '../../../services/index.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  Panel,
  StatCard,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import PropertyCard from '../../../components/property/PropertyCard.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import { formatDate, humanize } from '../../../lib/utils.js';

const safe = (promise, fallback = []) => promise.catch(() => fallback);

export default function BuyerDashboard() {
  usePageTitle('Your dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const { count } = useFavorites();
  const { data, loading, reload } = useApiData(
    () =>
      Promise.all([
        safe(favoritesApi.list()),
        safe(inquiriesApi.mine()),
        safe(appointmentsApi.mine()),
        safe(savedSearchApi.list()),
      ]).then(([favorites, inquiries, appointments, searches]) => ({
        favorites,
        inquiries,
        appointments,
        searches,
      })),
    []
  );

  const removeSearch = async (id) => {
    try {
      await savedSearchApi.remove(id);
      toast('Saved search removed.', 'success');
      reload();
    } catch (error) {
      toast(error?.response?.data?.message || 'Could not remove that search.', 'error');
    }
  };

  const upcoming = (data?.appointments || []).filter(
    (appointment) => !['cancelled', 'declined', 'completed'].includes(appointment.status)
  );

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer workspace"
        title={`Good to see you, ${user?.firstName || 'there'}.`}
        description="Your shortlist, conversations and viewing plans in one place."
      >
        <Link to="/properties" className="btn-outline btn-sm">
          <Search className="h-3.5 w-3.5" /> Find a property
        </Link>
      </DashboardPageHeader>

      {loading ? (
        <DashboardLoading />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Heart} label="Saved homes" value={count} hint="Your private shortlist" />
            <StatCard
              icon={MessageSquare}
              label="Inquiries sent"
              value={data?.inquiries.length || 0}
              hint="Conversations you started"
              tone="green"
            />
            <StatCard
              icon={CalendarDays}
              label="Upcoming viewings"
              value={upcoming.length}
              hint="Pending or confirmed"
              tone="gold"
            />
            <StatCard
              icon={Bookmark}
              label="Saved searches"
              value={data?.searches.length || 0}
              hint="Reusable filter sets"
              tone="amber"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <Panel
              title="Your shortlist"
              description="Properties you have saved for a closer look."
              action={
                <Link
                  to="/dashboard/saved"
                  className="inline-flex items-center gap-1 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-gold-dark"
                >
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              }
            >
              {data?.favorites.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.favorites.slice(0, 2).map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Heart}
                  title="Nothing saved yet"
                  description="Tap the heart on any property to keep it here."
                  actionLabel="Browse properties"
                  actionTo="/properties"
                  className="py-10"
                />
              )}
            </Panel>

            <div className="space-y-6">
              <Panel title="Recent inquiries">
                {data?.inquiries.length ? (
                  <div className="space-y-2">
                    {data.inquiries.slice(0, 3).map((inquiry) => (
                      <div key={inquiry.id} className="rounded-2xl border border-forest-900/10 bg-white p-3">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={inquiry.property ? `/properties/${inquiry.property.slug}` : '/dashboard'}
                            className="truncate text-sm font-semibold text-forest-950 hover:text-forest-700"
                          >
                            {inquiry.property?.title || humanize(inquiry.type)}
                          </Link>
                          <StatusPill status={inquiry.status} />
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-charcoal/50">{inquiry.message}</p>
                        <p className="mt-1 text-[0.62rem] text-charcoal/35">{formatDate(inquiry.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl bg-sand/50 px-4 py-5 text-center text-xs text-charcoal/45">
                    No inquiries yet. Open a property to ask the listing contact a question.
                  </p>
                )}
              </Panel>

              <Panel title="Saved searches">
                {data?.searches.length ? (
                  <div className="space-y-2">
                    {data.searches.slice(0, 4).map((search) => (
                      <div
                        key={search.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-forest-900/10 bg-white px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-forest-950">{search.name}</p>
                          <p className="text-[0.6rem] text-charcoal/40">{formatDate(search.createdAt)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSearch(search.id)}
                          className="text-[0.62rem] font-bold uppercase tracking-[0.08em] text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl bg-sand/50 px-4 py-5 text-center text-xs text-charcoal/45">
                    Save a search from the properties page to revisit it later.
                  </p>
                )}
              </Panel>
            </div>
          </div>

          <Panel
            title="Viewing plans"
            description="Requests you have sent to listing contacts."
            action={
              <Link
                to="/dashboard/viewings"
                className="inline-flex items-center gap-1 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-gold-dark"
              >
                All viewings <ArrowRight className="h-3 w-3" />
              </Link>
            }
          >
            {data?.appointments.length ? (
              <div className="space-y-2">
                {data.appointments.slice(0, 4).map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-900/10 bg-white p-3"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900/5 text-forest-800">
                      <CalendarDays className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-forest-950">
                        {appointment.property?.title || 'Property viewing'}
                      </p>
                      <p className="text-[0.66rem] text-charcoal/45">
                        {formatDate(appointment.preferredDate)} · {appointment.preferredTime || 'Time flexible'}
                      </p>
                    </div>
                    <StatusPill status={appointment.status} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-sand/50 px-4 py-5 text-center text-xs text-charcoal/45">
                No viewing requests yet. Use the “Request a viewing” button on a property.
              </p>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
