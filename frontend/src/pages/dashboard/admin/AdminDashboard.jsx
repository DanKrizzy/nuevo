import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Clock,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { adminApi } from '../../../services/index.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  Panel,
  StatCard,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import { formatDate, formatNumber, formatPrice, humanize, timeAgo } from '../../../lib/utils.js';

export default function AdminDashboard() {
  usePageTitle('Admin overview');
  const { data, loading, error, reload } = useApiData(() => adminApi.stats(), []);
  const counts = data?.counts || {};

  const queues = [
    {
      label: 'Agent approvals',
      value: counts.agentsPending || 0,
      icon: UserCheck,
      to: '/dashboard/admin/users',
      hint: 'Agent profiles waiting for review',
      tone: counts.agentsPending ? 'gold' : 'default',
    },
    {
      label: 'Listing reviews',
      value: counts.pendingReview || 0,
      icon: Building2,
      to: '/dashboard/admin/properties',
      hint: 'Listings submitted for publication',
      tone: counts.pendingReview ? 'amber' : 'default',
    },
    {
      label: 'Verification queue',
      value: counts.verificationPending || 0,
      icon: ShieldCheck,
      to: '/dashboard/admin/verification',
      hint: 'Document reviews in progress',
      tone: counts.verificationPending ? 'green' : 'default',
    },
    {
      label: 'Viewing requests',
      value: counts.pendingAppointments || 0,
      icon: CalendarDays,
      to: '/dashboard/admin/properties',
      hint: 'Platform-wide pending visits',
      tone: counts.pendingAppointments ? 'gold' : 'default',
    },
  ];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Platform overview"
        description="Review queues, keep listings trustworthy, and manage the demo marketplace."
      >
        <Link to="/dashboard/admin/verification" className="btn-outline btn-sm">
          <ShieldCheck className="h-3.5 w-3.5" /> Verification queue
        </Link>
        <Link to="/dashboard/admin/properties" className="btn-gold btn-sm">
          <Building2 className="h-3.5 w-3.5" /> Review listings
        </Link>
      </DashboardPageHeader>

      {loading ? (
        <DashboardLoading />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              label="Registered users"
              value={formatNumber(counts.users)}
              hint={`${counts.agentsPending || 0} agent(s) pending approval`}
            />
            <StatCard
              icon={Building2}
              label="Listings"
              value={formatNumber(counts.properties)}
              hint={`${formatNumber(counts.published)} published · ${formatNumber(counts.pendingReview)} in review`}
              tone="green"
            />
            <StatCard
              icon={MessageSquare}
              label="Inquiries"
              value={formatNumber(counts.inquiries)}
              hint={`${counts.newInquiries || 0} unread by listing contacts`}
              tone={counts.newInquiries ? 'gold' : 'default'}
            />
            <StatCard
              icon={CalendarDays}
              label="Viewing requests"
              value={formatNumber(counts.appointments)}
              hint={`${counts.pendingAppointments || 0} awaiting confirmation`}
              tone="amber"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {queues.map((queue) => (
              <Link
                key={queue.label}
                to={queue.to}
                className="group flex items-center justify-between rounded-2xl border border-forest-900/10 bg-white/65 p-4 transition hover:border-forest-900/30 hover:bg-white"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900/5 text-forest-800">
                    <queue.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-charcoal/40">
                      {queue.label}
                    </p>
                    <p className="font-display text-2xl leading-tight text-forest-950">{queue.value}</p>
                    <p className="text-[0.6rem] text-charcoal/35">{queue.hint}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-charcoal/25 transition group-hover:translate-x-0.5 group-hover:text-forest-800" />
              </Link>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <Panel
              title="Newest listings"
              description="The latest properties created across all accounts."
              action={
                <Link
                  to="/dashboard/admin/properties"
                  className="inline-flex items-center gap-1 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-gold-dark"
                >
                  Manage <ArrowRight className="h-3 w-3" />
                </Link>
              }
            >
              {data?.recentProperties?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-forest-900/10 text-[0.58rem] uppercase tracking-[0.12em] text-charcoal/40">
                        <th className="pb-2 pr-3 font-semibold">Listing</th>
                        <th className="pb-2 pr-3 font-semibold">Owner</th>
                        <th className="pb-2 pr-3 font-semibold">Price</th>
                        <th className="pb-2 pr-3 font-semibold">Status</th>
                        <th className="pb-2 font-semibold">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentProperties.map((property) => (
                        <tr key={property.id} className="border-b border-forest-900/5 last:border-0">
                          <td className="py-3 pr-3">
                            <Link
                              to={`/properties/${property.slug}`}
                              className="line-clamp-1 max-w-64 font-semibold text-forest-950 hover:text-forest-700"
                              data-no-translate
                            >
                              {property.title}
                            </Link>
                            <p className="text-[0.62rem] text-charcoal/40" data-no-translate>
                              {property.location?.name}
                            </p>
                          </td>
                          <td className="py-3 pr-3 text-xs text-charcoal/55">
                            {property.owner
                              ? `${property.owner.firstName} ${property.owner.lastName}`
                              : '—'}
                          </td>
                          <td className="py-3 pr-3 text-xs text-charcoal/55">
                            {formatPrice(property.price, property.pricePeriod)}
                          </td>
                          <td className="py-3 pr-3">
                            <StatusPill status={property.status} />
                          </td>
                          <td className="py-3 text-[0.65rem] text-charcoal/40">
                            {formatDate(property.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-xl bg-sand/50 px-4 py-6 text-center text-xs text-charcoal/45">
                  No listings yet.
                </p>
              )}
            </Panel>

            <Panel
              title="Latest inquiries"
              description="Messages sent to listing contacts and the platform."
              action={
                <span className="inline-flex items-center gap-1 text-[0.62rem] text-charcoal/35">
                  <Clock className="h-3 w-3" /> Live feed
                </span>
              }
            >
              {data?.recentInquiries?.length ? (
                <div className="space-y-2">
                  {data.recentInquiries.map((inquiry) => (
                    <div key={inquiry.id} className="rounded-2xl border border-forest-900/10 bg-white p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-forest-950">
                            {inquiry.name} · {humanize(inquiry.type)}
                          </p>
                          <p className="mt-0.5 truncate text-[0.62rem] text-charcoal/40">
                            {inquiry.property?.title || 'General message'} · {timeAgo(inquiry.createdAt)}
                          </p>
                        </div>
                        <StatusPill status={inquiry.status} />
                      </div>
                      <p className="mt-1 line-clamp-2 text-[0.68rem] leading-5 text-charcoal/55">
                        {inquiry.message}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-sand/50 px-4 py-6 text-center text-xs text-charcoal/45">
                  No inquiries yet.
                </p>
              )}
            </Panel>
          </div>

          <Panel title="Platform notes" description="Honest operational context for this deployment.">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Demo catalogue', `${formatNumber(counts.properties)} listings seeded across ${counts.locations || 0} locations. Demo imagery is illustrative.`],
                ['Verification', 'Badges reflect an administrator document review only — never a title search or government guarantee.'],
                ['Messaging', 'Inquiries and viewing requests are stored in-platform; replies happen by email or phone.'],
                ['Payments', 'No payment collection, escrow or investment transactions are enabled in this demo.'],
              ].map(([title, body]) => (
                <div key={title} className="rounded-2xl border border-forest-900/10 bg-sand/30 p-4">
                  <p className="text-[0.64rem] font-bold uppercase tracking-[0.12em] text-forest-900">{title}</p>
                  <p className="mt-1 text-[0.68rem] leading-5 text-charcoal/50">{body}</p>
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
