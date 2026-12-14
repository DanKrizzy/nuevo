import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import {
  propertiesApi,
  uploadsApi,
  verificationApi,
} from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import { IMAGES } from '../../../lib/images.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  Panel,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import { cn, formatDate, humanize } from '../../../lib/utils.js';

const DOCUMENT_TYPES = [
  { value: 'land_title', label: 'Land title' },
  { value: 'ownership', label: 'Proof of ownership' },
  { value: 'agent_id', label: 'Agent / owner ID' },
  { value: 'other', label: 'Other supporting document' },
];

const formatBytes = (bytes) => {
  const size = Number(bytes) || 0;
  if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  if (size >= 1024) return `${Math.round(size / 1024)} KB`;
  return `${size} B`;
};

export default function VerificationCenter() {
  usePageTitle('Verification center');
  const { toast } = useToast();
  const {
    data,
    loading,
    error,
    reload,
  } = useApiData(
    () =>
      Promise.all([
        propertiesApi.mine({ limit: 48, sort: 'newest' }),
        verificationApi.mine(),
      ]).then(([propertiesResult, requests]) => ({
        properties: propertiesResult?.data || [],
        requests,
      })),
    []
  );

  const [selectedId, setSelectedId] = useState('');
  const [documentType, setDocumentType] = useState('land_title');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const properties = data?.properties || [];
  const requests = data?.requests || [];
  const selected = properties.find((property) => String(property.id) === String(selectedId));

  const {
    data: documents,
    loading: documentsLoading,
    reload: reloadDocuments,
    setData: setDocuments,
  } = useApiData(
    () => (selectedId ? verificationApi.propertyDocuments(selectedId) : Promise.resolve([])),
    [selectedId],
    { immediate: Boolean(selectedId) }
  );

  useEffect(() => {
    if (!selectedId && properties.length) {
      const first = properties.find((property) => property.status !== 'archived') || properties[0];
      setSelectedId(String(first.id));
    }
  }, [properties, selectedId]);

  const propertyRequests = requests.filter(
    (request) => String(request.propertyId || request.property?.id) === String(selectedId)
  );
  const openRequest = propertyRequests.find((request) =>
    ['pending', 'additional_documents'].includes(request.status)
  );
  const latestRequest = propertyRequests[0];

  const uploadDocuments = async (event) => {
    const files = event.target.files;
    if (!files?.length || !selectedId) return;
    setUploading(true);
    setRequestError('');
    try {
      await uploadsApi.documents(files, Number(selectedId), documentType);
      await reloadDocuments();
      toast('Documents uploaded privately.', 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const removeDocument = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await uploadsApi.deleteDocument(deleteTarget.id);
      setDocuments((current) => (current || []).filter((document) => document.id !== deleteTarget.id));
      toast('Document removed.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const download = async (document) => {
    try {
      const response = await verificationApi.downloadDocument(document.id);
      const disposition = response.headers?.['content-disposition'] || '';
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const filename = match?.[1] || `${document.title || 'document'}-${document.id}`;
      const url = URL.createObjectURL(response.data);
      const anchor = window.document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    }
  };

  const submitForReview = async () => {
    if (!selectedId) return;
    if (!documents?.length) {
      setRequestError('Upload at least one document before requesting verification.');
      return;
    }
    setSubmitting(true);
    setRequestError('');
    try {
      await verificationApi.submit(Number(selectedId), notes.trim());
      setNotes('');
      toast('Verification request submitted for administrator review.', 'success');
      await Promise.all([reload(), reloadDocuments()]);
    } catch (err) {
      const parsed = getApiError(err);
      setRequestError(parsed.message);
      toast(parsed.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <DashboardLoading rows={3} />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Trust & documents"
        title="Verification center"
        description="Submit ownership or identity documents for a private, administrator-reviewed badge on your listing."
      >
        {selected && (
          <Link to={`/properties/${selected.slug}`} className="btn-outline btn-sm">
            <ExternalLink className="h-3.5 w-3.5" /> View listing
          </Link>
        )}
      </DashboardPageHeader>

      <div className="flex items-start gap-3 rounded-2xl border border-forest-900/10 bg-forest-50/60 px-4 py-3 text-xs leading-6 text-charcoal/60">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-800" />
        <p>
          The verification badge indicates that Urugo administrators reviewed the documents you uploaded. It is
          <strong> not a title search, valuation or government guarantee</strong>. Always confirm land titles and
          ownership through official channels before any transaction.
        </p>
      </div>

      {properties.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No listings to verify"
          description="Create a listing first, then upload supporting documents here."
          actionLabel="Create a listing"
          actionTo="/dashboard/agent/properties/new"
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-4">
            <Panel title="Choose a listing" description="Documents are attached to a specific property.">
              <div className="space-y-2">
                {properties.map((property) => {
                  const active = String(property.id) === String(selectedId);
                  return (
                    <button
                      key={property.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(String(property.id));
                        setRequestError('');
                        setNotes('');
                      }}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition',
                        active
                          ? 'border-forest-900/35 bg-white shadow-soft'
                          : 'border-forest-900/10 bg-white/50 hover:bg-white'
                      )}
                    >
                      <img
                        src={property.coverImage || IMAGES.fallback}
                        alt=""
                        className="h-12 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-forest-950" data-no-translate>
                          {property.title}
                        </p>
                        <p className="mt-0.5 truncate text-[0.62rem] text-charcoal/40">
                          <span data-no-translate>{property.location?.name}</span> ·{' '}
                          {humanize(property.status)}
                        </p>
                      </div>
                      <StatusPill status={property.verificationStatus} />
                    </button>
                  );
                })}
              </div>
            </Panel>

            {latestRequest && (
              <Panel title="Latest review" description="What the administrator decided.">
                <div className="flex items-center justify-between gap-2">
                  <StatusPill status={latestRequest.status} />
                  <span className="text-[0.62rem] text-charcoal/35">
                    {formatDate(latestRequest.createdAt)}
                  </span>
                </div>
                {latestRequest.notes && (
                  <p className="mt-3 rounded-xl bg-sand/50 px-3 py-2 text-xs leading-6 text-charcoal/60">
                    {latestRequest.notes}
                  </p>
                )}
                {latestRequest.reviewedAt && (
                  <p className="mt-2 text-[0.62rem] text-charcoal/35">
                    Reviewed {formatDate(latestRequest.reviewedAt)}
                  </p>
                )}
              </Panel>
            )}
          </div>

          <div className="space-y-6">
            <Panel
              title={selected ? selected.title : 'Select a listing'}
              description="Private documents are only visible to you and Urugo administrators."
              action={openRequest ? <StatusPill status={openRequest.status} /> : null}
            >
              <div className="flex flex-wrap gap-2">
                <label className="label sr-only" htmlFor="document-type">
                  Document type
                </label>
                <select
                  id="document-type"
                  value={documentType}
                  onChange={(event) => setDocumentType(event.target.value)}
                  className="field w-full py-2 text-xs sm:w-56"
                >
                  {DOCUMENT_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <label
                  className={cn(
                    'btn-outline btn-sm cursor-pointer',
                    (uploading || !selectedId) && 'pointer-events-none opacity-50'
                  )}
                >
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="h-3.5 w-3.5" />
                  )}
                  {uploading ? 'Uploading…' : 'Upload documents'}
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,image/jpeg,image/png,image/webp"
                    onChange={uploadDocuments}
                    className="hidden"
                    disabled={uploading || !selectedId}
                  />
                </label>
              </div>
              <p className="mt-2 text-[0.62rem] leading-5 text-charcoal/40">
                PDF, Word or image files. Up to 6 files per upload, each under 10 MB. Files are stored privately
                and are never served from the public image folder.
              </p>

              <div className="mt-4 space-y-2">
                {documentsLoading ? (
                  <div className="skeleton h-16 rounded-2xl" />
                ) : documents?.length ? (
                  documents.map((document) => (
                    <div
                      key={document.id}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-900/10 bg-white p-3"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900/5 text-forest-800">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-forest-950">{document.title}</p>
                        <p className="mt-0.5 text-[0.6rem] text-charcoal/40">
                          {humanize(document.type)} · {formatBytes(document.sizeBytes)} ·{' '}
                          {formatDate(document.createdAt)}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => download(document)}
                          className="rounded-lg p-2 text-charcoal/45 hover:bg-sand hover:text-forest-900"
                          aria-label={`Download ${document.title}`}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(document)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          aria-label={`Remove ${document.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-forest-900/20 bg-sand/30 px-5 py-8 text-center">
                    <FileText className="mx-auto h-5 w-5 text-charcoal/30" />
                    <p className="mt-2 text-xs text-charcoal/45">
                      No documents uploaded for this listing yet.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-forest-900/10 pt-4">
                <label className="label" htmlFor="verification-notes">
                  Note for the reviewer (optional)
                </label>
                <textarea
                  id="verification-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="field min-h-[80px] text-xs"
                  placeholder="Explain anything the reviewer should know, e.g. which document is the land title."
                />
                {requestError && (
                  <p className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-[0.68rem] text-red-700">
                    {requestError}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[0.62rem] text-charcoal/40">
                    {openRequest
                      ? 'A request is already open. You can add more documents while it is under review.'
                      : 'At least one document is required before submitting.'}
                  </p>
                  <button
                    type="button"
                    onClick={submitForReview}
                    disabled={submitting || Boolean(openRequest) || !selectedId}
                    className="btn-primary btn-sm"
                  >
                    {submitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    )}
                    {submitting ? 'Submitting…' : 'Request verification'}
                  </button>
                </div>
              </div>
            </Panel>

            <Panel title="Request history" description="All verification requests across your listings.">
              {requests.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-forest-900/10 text-[0.58rem] uppercase tracking-[0.12em] text-charcoal/40">
                        <th className="pb-2 pr-3 font-semibold">Listing</th>
                        <th className="pb-2 pr-3 font-semibold">Status</th>
                        <th className="pb-2 pr-3 font-semibold">Submitted</th>
                        <th className="pb-2 font-semibold">Reviewer note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((request) => (
                        <tr key={request.id} className="border-b border-forest-900/5 last:border-0">
                          <td className="py-2.5 pr-3">
                            {request.property ? (
                              <Link
                                to={`/properties/${request.property.slug}`}
                                className="font-semibold text-forest-950 hover:text-forest-700"
                                data-no-translate
                              >
                                {request.property.title}
                              </Link>
                            ) : (
                              'Property'
                            )}
                          </td>
                          <td className="py-2.5 pr-3">
                            <StatusPill status={request.status} />
                          </td>
                          <td className="py-2.5 pr-3 text-charcoal/45">{formatDate(request.createdAt)}</td>
                          <td className="max-w-56 py-2.5 text-charcoal/50">
                            <span className="line-clamp-2">{request.notes || '—'}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-xl bg-sand/50 px-4 py-6 text-center text-xs text-charcoal/45">
                  No verification requests submitted yet.
                </p>
              )}
            </Panel>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove this document?"
        description={deleteTarget ? deleteTarget.title : ''}
        size="sm"
      >
        <p className="text-xs leading-6 text-charcoal/55">
          The file will be deleted from private storage. If a verification request is under review, removing a
          document may cause the reviewer to ask for it again.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={removeDocument}
            disabled={deleting}
            className="btn bg-red-700 text-white hover:bg-red-800"
          >
            {deleting ? 'Removing…' : 'Remove document'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
