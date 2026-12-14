import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Eye,
  FileCheck2,
  MessageSquare,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import {
  appointmentsApi,
  inquiriesApi,
  propertiesApi,
  verificationApi,
} from '../../../services/index.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  Panel,
  StatusPill,
  StatCard,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import { formatDate, formatPrice, formatNumber, humanize } from '../../../lib/utils.js';

const safe = (promise, fallback = []) => promise.catch(() => fallback);

export default function SellerDashboard() {
  usePageTitle('Seller dashboard');
  const { user, canList } = useAuth();
  const { data, loading } = useApiData(
    () =>
      Promise.all([
        safe(propertiesApi.mine({ limit: 50 })),
        safe(inquiriesApi.received()),
        safe(appointmentsApi.received()),
        safe(verificationApi.mine()),
      ]).then(([propertiesResult, inquiries, appointments, verifications]) => ({
        properties: propertiesResult?.data || [],
        inquiries,
        appointments,
        verifications,
      })),
    []
  );

  const properties = data?.properties || [];
  const published = properties.filter((property) => property.status === 'published');
  const pending = properties.filter((property) => property.status === 'pending_review');
  const drafts = properties.filter((property) => property.status === 'draft');
  const newInquiries = (data?.inquiries || []).filter((inquiry) => inquiry.status === 'new');
  const pendingViewings = (data?.appointments || []).filter((request) => request.status === 'pending');
  const verified = properties.filter((property) => property.verificationStatus === 'verified');
  const totalViews = properties.reduce((sum, property) => sum + (property.viewCount || 0), 0);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Seller studio"
        title={`Your listings, ${user?.firstName || 'in one place'}.`}
        description="Publish thoughtfully, keep document status current, and respond to the people who reach out."
      >
        <Link to="/dashboard/agent/properties/new" className="btn-gold btn-sm">
          <PlusCircle className="h-3.5 w-3.5" /> Add a listing
        </Link>
      </DashboardPageHeader>

      {user?.role === 'agent' && user?.agentStatus !== 'approved' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          Your agent account is <strong>{user.agentStatus}</strong>. Listing creation is disabled until an
          administrator approves the profile.
        </div>
      )}

      {loading ? (
        <DashboardLoading />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Building2} label="Total listings" value={properties.length} hint={`${published.length} published`} />
            <StatCard
              icon={MessageSquare}
              label="New inquiries"
              value={newInquiries.length}
              hint={`${data?.inquiries.length || 0} received in total`}
              tone={newInquiries.length ? 'gold' : 'default'}
            />
            <StatCard
              icon={CalendarDays}
              label="Viewing requests"
              value={pendingViewings.length}
              hint="Awaiting your confirmation"
              tone="amber"
            />
            <StatCard
              icon={Eye}
              label="Listing views"
              value={formatNumber(totalViews)}
              hint="Cumulative demo views"
              tone="green"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Panel
              title="Listing health"
              description="A quick read on status and verification coverage."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: 'Published', value: published.length, tone: 'published', to: '/dashboard/agent/properties' },
                  { label: 'Awaiting review', value: pending.length, tone: 'pending_review', to: '/dashboard/agent/properties' },
                  { label: 'Drafts', value: drafts.length, tone: 'draft', to: '/dashboard/agent/properties' },
                  { label: 'Document-verified', value: verified.length, tone: 'verified', to: '/dashboard/agent/verification' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="flex items-center justify-between rounded-2xl border border-forest-900/10 bg-white p-4 transition hover:border-forest-900/25"
                  >
                    <div>
                      <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-charcoal/40">
                        {item.label}
                      </p>
                      <p className="mt-1 font-display text-2xl text-forest-950">{item.value}</p>
                    </div>
                    <StatusPill status={item.tone} />
                  </Link>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-forest-900/10 bg-forest-50/60 p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  <p className="text-xs font-semibold text-forest-950">Verification is a document workflow</p>
                </div>
                <p className="mt-1 text-[0.68rem] leading-5 text-charcoal/50">
                  Submit private ownership or identity documents for admin review. The public badge
                  describes that review only — not a title search or government guarantee.
                </p>
                <Link
                  to="/dashboard/agent/verification"
                  className="mt-3 inline-flex items-center gap-1 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-gold-dark"
                >
                  Manage verification <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </Panel>

            <Panel title="Recent inquiries" description="People who have asked about your listings.">
              {data?.inquiries.length ? (
                <div className="space-y-2">
                  {data.inquiries.slice(0, 4).map((inquiry) => (
                    <div key={inquiry.id} className="rounded-2xl border border-forest-900/10 bg-white p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-forest-950">
                            {inquiry.name} · {inquiry.property?.title || humanize(inquiry.type)}
                          </p>
                          <p className="mt-0.5 truncate text-[0.65rem] text-charcoal/40">
                            {inquiry.email} · {formatDate(inquiry.createdAt)}
                          </p>
                        </div>
                        <StatusPill status={inquiry.status} />
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-charcoal/55">
                        {inquiry.message}
                      </p>
                    </div>
                  ))}
                  <Link
                    to="/dashboard/agent/inquiries"
                    className="inline-flex items-center gap-1 pt-1 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-gold-dark"
                  >
                    Open inbox <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <EmptyState
                  icon={MessageSquare}
                  title="No inquiries yet"
                  description="Publish a listing to start receiving questions."
                  actionLabel="Add a listing"
                  actionTo="/dashboard/agent/properties/new"
                  className="py-10"
                />
              )}
            </Panel>
          </div>

          <Panel
            title="Your listings"
            description="Recently updated properties in your workspace."
            action={
              <Link
                to="/dashboard/agent/properties"
                className="inline-flex items-center gap-1 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-gold-dark"
              >
                Manage all <ArrowRight className="h-3 w-3" />
              </Link>
            }
          >
            {properties.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-forest-900/10 text-[0.6rem] uppercase tracking-[0.14em] text-charcoal/40">
                      <th className="pb-2 pr-3 font-semibold">Property</th>
                      <th className="pb-2 pr-3 font-semibold">Price</th>
                      <th className="pb-2 pr-3 font-semibold">Status</th>
                      <th className="pb-2 pr-3 font-semibold">Views</th>
                      <th className="pb-2 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.slice(0, 6).map((property) => (
                      <tr key={property.id} className="border-b border-forest-900/5 last:border-0">
                        <td className="py-3 pr-3">
                          <p className="max-w-64 truncate font-semibold text-forest-950" data-no-translate>
                            {property.title}
                          </p>
                          <p className="text-[0.65rem] text-charcoal/40" data-no-translate>
                            {property.location?.name}
                          </p>
                        </td>
                        <td className="py-3 pr-3 text-xs text-charcoal/60">
                          {formatPrice(property.price, property.pricePeriod)}
                        </td>
                        <td className="py-3 pr-3">
                          <StatusPill status={property.status} />
                        </td>
                        <td className="py-3 pr-3 text-xs text-charcoal/50">{formatNumber(property.viewCount)}</td>
                        <td className="py-3 text-right">
                          <Link
                            to={`/dashboard/agent/properties/${property.id}/edit`}
                            className="text-[0.64rem] font-bold uppercase tracking-[0.1em] text-forest-800 hover:text-gold-dark"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={Building2}
                title="No listings yet"
                description={
                  canList
                    ? 'Create a draft, add photos and details, then submit it for review.'
                    : 'Listing access is not enabled for this account.'
                }
                actionLabel={canList ? 'Create a listing' : undefined}
                actionTo={canList ? '/dashboard/agent/properties/new' : undefined}
                className="py-10"
              />
            )}
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Viewing requests" description="People planning to visit your properties.">
              {data?.appointments.length ? (
                <div className="space-y-2">
                  {data.appointments.slice(0, 4).map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-900/10 bg-white p-3"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900/5 text-forest-800">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-forest-950">
                          {appointment.name} · {appointment.property?.title || 'Property'}
                        </p>
                        <p className="text-[0.62rem] text-charcoal/40">
                          {formatDate(appointment.preferredDate)} · {appointment.preferredTime || 'Flexible'}
                        </p>
                      </div>
                      <StatusPill status={appointment.status} />
                    </div>
                  ))}
                  <Link
                    to="/dashboard/agent/appointments"
                    className="inline-flex items-center gap-1 pt-1 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-gold-dark"
                  >
                    Manage viewings <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <p className="rounded-xl bg-sand/50 px-4 py-6 text-center text-xs text-charcoal/45">
                  No viewing requests yet.
                </p>
              )}
            </Panel>

            <Panel title="Verification activity" description="Latest document review requests.">
              {data?.verifications.length ? (
                <div className="space-y-2">
                  {data.verifications.slice(0, 4).map((request) => (
                    <div key={request.id} className="rounded-2xl border border-forest-900/10 bg-white p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-forest-950">
                          {request.property?.title || 'Listing'}
                        </p>
                        <StatusPill status={request.status} />
                      </div>
                      <p className="mt-1 text-[0.62rem] text-charcoal/40">{formatDate(request.createdAt)}</p>
                    </div>
                  ))}
                  <Link
                    to="/dashboard/agent/verification"
                    className="inline-flex items-center gap-1 pt-1 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-gold-dark"
                  >
                    Open verification <FileCheck2 className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <p className="rounded-xl bg-sand/50 px-4 py-6 text-center text-xs text-charcoal/45">
                  No verification requests submitted yet.
                </p>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}
