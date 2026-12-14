import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Check,
  Eye,
  Loader2,
  PencilLine,
  Search,
  Settings2,
  Star,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { adminApi } from '../../../services/index.js';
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
import Pagination from '../../../components/ui/Pagination.jsx';
import { cn, formatDate, formatNumber, formatPrice, humanize } from '../../../lib/utils.js';
import { IMAGES } from '../../../lib/images.js';

const STATUSES = ['draft', 'pending_review', 'published', 'archived'];
const VERIFICATION_STATUSES = ['pending', 'verified', 'rejected', 'additional_documents'];

export default function AdminProperties() {
  usePageTitle('Manage listings');
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('');
  const [manage, setManage] = useState(null);
  const [manageForm, setManageForm] = useState({
    status: 'draft',
    isFeatured: false,
    isLuxury: false,
    isAffordable: false,
    isNewDevelopment: false,
  });
  const [saving, setSaving] = useState(false);
  const [quickId, setQuickId] = useState(null);

  const { data, loading, error, reload, setData } = useApiData(
    () =>
      adminApi.properties({
        page,
        limit: 12,
        ...(query ? { q: query } : {}),
        ...(status ? { status } : {}),
        ...(verificationStatus ? { verificationStatus } : {}),
      }),
    [page, query, status, verificationStatus]
  );

  const properties = data?.data?.properties || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const updateLocal = (updated) => {
    setData((current) =>
      current
        ? {
            ...current,
            data: {
              ...current.data,
              properties: current.data.properties.map((item) =>
                item.id === updated.id ? { ...item, ...updated } : item
              ),
            },
          }
        : current
    );
  };

  const applyFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  const openManage = (property) => {
    setManage(property);
    setManageForm({
      status: property.status,
      isFeatured: Boolean(property.isFeatured),
      isLuxury: Boolean(property.isLuxury),
      isAffordable: Boolean(property.isAffordable),
      isNewDevelopment: Boolean(property.isNewDevelopment),
    });
  };

  const saveManage = async () => {
    if (!manage) return;
    setSaving(true);
    try {
      const updated = await adminApi.updateProperty(manage.id, manageForm);
      updateLocal(updated);
      toast('Listing updated.', 'success');
      setManage(null);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const quickUpdate = async (property, payload, message) => {
    setQuickId(property.id);
    try {
      const updated = await adminApi.updateProperty(property.id, payload);
      updateLocal(updated);
      toast(message, 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setQuickId(null);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Catalogue"
        title="Manage listings"
        description="Publish approved listings, feature selected properties and archive anything that should not be public."
      >
        <div className="rounded-xl border border-forest-900/10 bg-white/70 px-3 py-2 text-center">
          <p className="text-[0.56rem] font-bold uppercase tracking-[0.12em] text-charcoal/40">Listings</p>
          <p className="font-display text-lg leading-tight text-forest-950">{meta.total}</p>
        </div>
      </DashboardPageHeader>

      <div className="space-y-3 rounded-2xl border border-forest-900/10 bg-white/60 p-3">
        <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal/35" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title or address"
              className="field py-2 pl-9 text-xs"
              aria-label="Search listings"
            />
          </div>
          <button type="submit" className="btn-primary btn-sm">
            Search
          </button>
          <div className="flex gap-2">
            <select
              value={status}
              onChange={(event) => applyFilter(setStatus, event.target.value)}
              className="field py-2 text-xs"
              aria-label="Filter by listing status"
            >
              <option value="">Any status</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                </option>
              ))}
            </select>
            <select
              value={verificationStatus}
              onChange={(event) => applyFilter(setVerificationStatus, event.target.value)}
              className="field py-2 text-xs"
              aria-label="Filter by verification status"
            >
              <option value="">Any verification</option>
              {VERIFICATION_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Archive}
          title="No listings match"
          description="Try a different search term, status or verification filter."
        />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left text-sm">
              <thead>
                <tr className="border-b border-forest-900/10 text-[0.58rem] uppercase tracking-[0.12em] text-charcoal/40">
                  <th className="pb-2 pr-3 font-semibold">Listing</th>
                  <th className="pb-2 pr-3 font-semibold">Owner / agent</th>
                  <th className="pb-2 pr-3 font-semibold">Price</th>
                  <th className="pb-2 pr-3 font-semibold">Status</th>
                  <th className="pb-2 pr-3 font-semibold">Verification</th>
                  <th className="pb-2 pr-3 font-semibold">Views</th>
                  <th className="pb-2 pr-3 font-semibold">Created</th>
                  <th className="pb-2 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((property) => (
                  <tr key={property.id} className="border-b border-forest-900/5 last:border-0">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={property.coverImage || IMAGES.fallback}
                          alt=""
                          className="h-11 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/properties/${property.slug}`}
                            className="line-clamp-1 max-w-56 font-semibold text-forest-950 hover:text-forest-700"
                            data-no-translate
                          >
                            {property.title}
                          </Link>
                          <p className="text-[0.62rem] text-charcoal/40">
                            <span data-no-translate>{property.location?.name}</span> ·{' '}
                            {property.category?.name}
                            {property.isDemo && ' · Demo'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-xs text-charcoal/55">
                      {property.owner
                        ? `${property.owner.firstName} ${property.owner.lastName}`
                        : property.agent
                          ? `${property.agent.firstName} ${property.agent.lastName}`
                          : '—'}
                    </td>
                    <td className="py-3 pr-3 text-xs text-charcoal/55">
                      {formatPrice(property.price, property.pricePeriod)}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap items-center gap-1">
                        <StatusPill status={property.status} />
                        {property.isFeatured && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-gold/15 px-1.5 py-0.5 text-[0.54rem] font-bold uppercase tracking-[0.06em] text-gold-dark">
                            <Star className="h-2.5 w-2.5" /> Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <StatusPill status={property.verificationStatus} />
                    </td>
                    <td className="py-3 pr-3 text-xs text-charcoal/50">
                      {formatNumber(property.viewCount)}
                    </td>
                    <td className="py-3 pr-3 text-[0.65rem] text-charcoal/40">
                      {formatDate(property.createdAt)}
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {property.status === 'pending_review' && (
                          <button
                            type="button"
                            onClick={() =>
                              quickUpdate(property, { status: 'published' }, 'Listing published.')
                            }
                            disabled={quickId === property.id}
                            className="btn-primary btn-sm"
                          >
                            {quickId === property.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Check className="h-3 w-3" />
                            )}
                            Publish
                          </button>
                        )}
                        <Link
                          to={`/properties/${property.slug}`}
                          className="btn-ghost btn-sm"
                          title="View public page"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          to={`/dashboard/agent/properties/${property.id}/edit`}
                          className="btn-ghost btn-sm"
                          title="Edit listing"
                        >
                          <PencilLine className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => openManage(property)}
                          className="btn-outline btn-sm"
                        >
                          <Settings2 className="h-3.5 w-3.5" /> Manage
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[0.64rem] text-charcoal/40">
              Page {meta.page} of {meta.totalPages} · {meta.total} listing{meta.total === 1 ? '' : 's'}
            </p>
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          </div>
        </Panel>
      )}

      <Modal
        open={Boolean(manage)}
        onClose={() => setManage(null)}
        title="Manage listing"
        description={manage?.title}
      >
        {manage && (
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="manage-status">
                Publication status
              </label>
              <select
                id="manage-status"
                value={manageForm.status}
                onChange={(event) => setManageForm((current) => ({ ...current, status: event.target.value }))}
                className="field"
              >
                {STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {humanize(item)}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[0.62rem] text-charcoal/40">
                Publishing a listing makes it visible in search immediately.
              </p>
            </div>

            <div>
              <p className="label">Catalogue flags</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  ['isFeatured', 'Featured'],
                  ['isLuxury', 'Luxury'],
                  ['isAffordable', 'Affordable'],
                  ['isNewDevelopment', 'New development'],
                ].map(([field, label]) => (
                  <label
                    key={field}
                    className={cn(
                      'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition',
                      manageForm[field]
                        ? 'border-gold/40 bg-gold/10 text-forest-900'
                        : 'border-forest-900/10 bg-white text-charcoal/55'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={manageForm[field]}
                      onChange={(event) =>
                        setManageForm((current) => ({ ...current, [field]: event.target.checked }))
                      }
                      className="h-3.5 w-3.5 accent-forest-800"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-sand/40 px-4 py-3 text-[0.66rem] leading-5 text-charcoal/50">
              Document verification is reviewed in the <strong>Verification queue</strong>, not here. The
              badge reflects a document review only.
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-1">
              <Link
                to={`/dashboard/agent/properties/${manage.id}/edit`}
                className="btn-ghost"
                onClick={() => setManage(null)}
              >
                Open full editor
              </Link>
              <div className="flex gap-2">
                <button type="button" onClick={() => setManage(null)} className="btn-ghost">
                  Cancel
                </button>
                <button type="button" onClick={saveManage} disabled={saving} className="btn-primary">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
