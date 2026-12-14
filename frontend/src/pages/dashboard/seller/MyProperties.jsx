import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Eye,
  FileCheck2,
  PencilLine,
  PlusCircle,
  Search,
  Send,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { propertiesApi } from '../../../services/index.js';
import { IMAGES } from '../../../lib/images.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import { cn, formatDate, formatNumber, formatPrice, humanize } from '../../../lib/utils.js';

const TABS = ['all', 'draft', 'pending_review', 'published', 'archived'];

export default function MyProperties() {
  usePageTitle('My listings');
  const { user } = useAuth();
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useApiData(
    () => propertiesApi.mine({ limit: 48, sort: 'newest' }),
    []
  );
  const [tab, setTab] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const properties = data?.data || [];
  const counts = useMemo(
    () => ({
      all: properties.length,
      draft: properties.filter((property) => property.status === 'draft').length,
      pending_review: properties.filter((property) => property.status === 'pending_review').length,
      published: properties.filter((property) => property.status === 'published').length,
      archived: properties.filter((property) => property.status === 'archived').length,
    }),
    [properties]
  );

  const filtered = useMemo(
    () =>
      properties.filter((property) => {
        if (tab !== 'all' && property.status !== tab) return false;
        if (keyword.trim()) {
          const term = keyword.trim().toLowerCase();
          return (
            property.title.toLowerCase().includes(term) ||
            (property.location?.name || '').toLowerCase().includes(term) ||
            (property.neighborhood || '').toLowerCase().includes(term)
          );
        }
        return true;
      }),
    [properties, tab, keyword]
  );

  const updateLocal = (property) => {
    setData((current) =>
      current
        ? {
            ...current,
            data: current.data.map((item) => (item.id === property.id ? { ...item, ...property } : item)),
          }
        : current
    );
  };

  const submitForReview = async (property) => {
    setBusyId(property.id);
    try {
      const updated = await propertiesApi.update(property.id, { status: 'pending_review' });
      updateLocal(updated);
      toast('Listing submitted for review.', 'success');
    } catch (err) {
      toast(err?.response?.data?.message || 'Could not submit this listing.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const confirmArchive = async () => {
    if (!archiveTarget) return;
    setBusyId(archiveTarget.id);
    try {
      await propertiesApi.archive(archiveTarget.id);
      updateLocal({ id: archiveTarget.id, status: 'archived' });
      toast('Listing archived. Contact an administrator to restore it.', 'info');
      setArchiveTarget(null);
    } catch (err) {
      toast(err?.response?.data?.message || 'Could not archive this listing.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Listings"
        title="My properties"
        description="Create, update and submit listings. Document review is managed separately."
      >
        <Link to="/dashboard/agent/verification" className="btn-outline btn-sm">
          <FileCheck2 className="h-3.5 w-3.5" /> Verification
        </Link>
        <Link to="/dashboard/agent/properties/new" className="btn-gold btn-sm">
          <PlusCircle className="h-3.5 w-3.5" /> Add listing
        </Link>
      </DashboardPageHeader>

      {user?.role === 'agent' && user?.agentStatus !== 'approved' && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">
          Listing creation unlocks after administrator approval of your agent profile.
        </div>
      )}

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
            placeholder="Search your listings"
            className="field py-2 pl-9 text-xs"
            aria-label="Search your listings"
          />
        </div>
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={HomeIcon}
          title={properties.length ? 'No listings in this view' : 'No listings yet'}
          description={
            properties.length
              ? 'Try a different status tab or clear your search.'
              : 'Create a draft, add photos and details, then submit it for review.'
          }
          actionLabel={properties.length ? undefined : 'Create a listing'}
          actionTo={properties.length ? undefined : '/dashboard/agent/properties/new'}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((property) => (
            <div
              key={property.id}
              className="rounded-3xl border border-forest-900/10 bg-white/65 p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                <Link
                  to={`/properties/${property.slug}`}
                  className="group flex min-w-0 flex-1 items-center gap-3"
                >
                  <img
                    src={property.coverImage || IMAGES.fallback}
                    alt=""
                    className="h-20 w-24 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusPill status={property.status} />
                      <StatusPill status={property.verificationStatus} />
                      {property.isDemo && (
                        <span className="rounded-full bg-sand px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-charcoal/55">
                          Demo
                        </span>
                      )}
                    </div>
                    <h2
                      className="mt-2 truncate text-lg text-forest-950 group-hover:text-forest-700"
                      data-no-translate
                    >
                      {property.title}
                    </h2>
                    <p className="mt-0.5 flex flex-wrap gap-x-3 text-[0.68rem] text-charcoal/45">
                      <span data-no-translate>{property.location?.name || 'Rwanda'}</span>
                      <span>{property.category?.name}</span>
                      <span>{formatPrice(property.price, property.pricePeriod)}</span>
                    </p>
                  </div>
                </Link>

                <div className="flex flex-wrap items-center gap-4 border-t border-forest-900/10 pt-3 lg:border-0 lg:pt-0">
                  <div className="text-center">
                    <p className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-charcoal/35">Views</p>
                    <p className="mt-0.5 text-sm font-semibold text-forest-950">
                      {formatNumber(property.viewCount)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-charcoal/35">Updated</p>
                    <p className="mt-0.5 text-xs text-charcoal/55">{formatDate(property.updatedAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Link
                      to={`/properties/${property.slug}`}
                      className="btn-outline btn-sm"
                      title="View listing"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to={`/dashboard/agent/properties/${property.id}/edit`}
                      className="btn-outline btn-sm"
                    >
                      <PencilLine className="h-3.5 w-3.5" /> Edit
                    </Link>
                    {(property.status === 'draft' || property.verificationStatus === 'additional_documents') && (
                      <button
                        type="button"
                        onClick={() => submitForReview(property)}
                        disabled={busyId === property.id}
                        className="btn-primary btn-sm"
                      >
                        <Send className="h-3.5 w-3.5" /> Submit
                      </button>
                    )}
                    {property.status !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => setArchiveTarget(property)}
                        disabled={busyId === property.id}
                        className="btn-ghost btn-sm text-red-700"
                      >
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        title="Archive this listing?"
        description={archiveTarget ? `“${archiveTarget.title}” will be removed from public view.` : ''}
        size="sm"
      >
        <p className="text-xs leading-6 text-charcoal/55">
          Archived listings can only be restored by an administrator. Inquiries and viewing records are
          retained.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setArchiveTarget(null)} className="btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmArchive}
            disabled={busyId === archiveTarget?.id}
            className="btn bg-red-700 text-white hover:bg-red-800"
          >
            {busyId === archiveTarget?.id ? 'Archiving…' : 'Archive listing'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function HomeIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}
