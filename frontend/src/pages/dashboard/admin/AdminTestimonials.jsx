import { useState } from 'react';
import {
  Check,
  Loader2,
  MessageSquareQuote,
  PencilLine,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { adminApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import {
  DashboardLoading,
  DashboardPageHeader,
  StatusPill,
} from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import { cn, formatDate } from '../../../lib/utils.js';

const EMPTY_FORM = { name: '', role: '', quote: '', isApproved: false };

export default function AdminTestimonials() {
  usePageTitle('Testimonials');
  const { toast } = useToast();
  const { data: testimonials, loading, error, reload, setData } = useApiData(
    () => adminApi.testimonials(),
    []
  );
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const list = testimonials || [];

  const openCreate = () => {
    setEditing('new');
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const openEdit = (testimonial) => {
    setEditing(testimonial);
    setForm({
      name: testimonial.name || '',
      role: testimonial.role || '',
      quote: testimonial.quote || '',
      isApproved: Boolean(testimonial.isApproved),
    });
    setFormError('');
  };

  const closeModal = () => {
    setEditing(null);
    setFormError('');
  };

  const save = async () => {
    if (form.name.trim().length < 2) {
      setFormError('Enter the person’s name.');
      return;
    }
    if (form.quote.trim().length < 20) {
      setFormError('The testimonial must be at least 20 characters.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: form.name.trim(),
        role: form.role.trim() || null,
        quote: form.quote.trim(),
        isApproved: form.isApproved,
      };
      if (editing === 'new') {
        const created = await adminApi.createTestimonial(payload);
        setData((current) => [created, ...(current || [])]);
        toast('Testimonial added.', 'success');
      } else {
        const updated = await adminApi.updateTestimonial(editing.id, payload);
        setData((current) =>
          (current || []).map((item) => (item.id === editing.id ? { ...item, ...updated } : item))
        );
        toast('Testimonial updated.', 'success');
      }
      closeModal();
    } catch (err) {
      setFormError(getApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  const toggleApproved = async (testimonial) => {
    setTogglingId(testimonial.id);
    try {
      const updated = await adminApi.updateTestimonial(testimonial.id, {
        isApproved: !testimonial.isApproved,
      });
      setData((current) =>
        (current || []).map((item) => (item.id === testimonial.id ? { ...item, ...updated } : item))
      );
      toast(updated.isApproved ? 'Testimonial published.' : 'Testimonial hidden from the site.', 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteTestimonial(deleteTarget.id);
      setData((current) => (current || []).filter((item) => item.id !== deleteTarget.id));
      toast('Testimonial removed.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const approvedCount = list.filter((item) => item.isApproved).length;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Social proof"
        title="Testimonials"
        description="Add quotes only with the person’s permission. Nothing here should be invented or paraphrased into something they did not say."
      >
        <button type="button" onClick={openCreate} className="btn-gold btn-sm">
          <Plus className="h-3.5 w-3.5" /> Add testimonial
        </button>
      </DashboardPageHeader>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-forest-900/10 bg-white/60 px-4 py-3">
        <span className="inline-flex items-center gap-2 text-xs text-charcoal/55">
          <Star className="h-4 w-4 text-gold-dark" /> {approvedCount} published
        </span>
        <span className="h-4 w-px bg-forest-900/10" />
        <span className="text-xs text-charcoal/55">{list.length - approvedCount} hidden</span>
        <span className="ml-auto text-[0.62rem] text-charcoal/35">
          Only approved testimonials appear on the public site.
        </span>
      </div>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={MessageSquareQuote}
          title="No testimonials yet"
          description="Urugo does not fabricate social proof. Add a real, permission-based quote when you have one."
          actionLabel="Add testimonial"
          onAction={openCreate}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {list.map((testimonial) => (
            <article
              key={testimonial.id}
              className={cn(
                'flex flex-col rounded-3xl border bg-white/65 p-5',
                testimonial.isApproved ? 'border-emerald-200/70' : 'border-forest-900/10'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-forest-950">{testimonial.name}</p>
                  {testimonial.role && <p className="text-[0.65rem] text-charcoal/45">{testimonial.role}</p>}
                </div>
                <StatusPill status={testimonial.isApproved ? 'published' : 'draft'} />
              </div>

              <blockquote className="mt-3 flex-1 rounded-2xl bg-sand/40 px-4 py-3 text-sm leading-7 text-charcoal/65">
                “{testimonial.quote}”
              </blockquote>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-forest-900/10 pt-3">
                <p className="text-[0.6rem] text-charcoal/35">Added {formatDate(testimonial.createdAt)}</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleApproved(testimonial)}
                    disabled={togglingId === testimonial.id}
                    className={cn('btn-sm', testimonial.isApproved ? 'btn-ghost' : 'btn-primary')}
                  >
                    {togglingId === testimonial.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    {testimonial.isApproved ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" onClick={() => openEdit(testimonial)} className="btn-outline btn-sm">
                    <PencilLine className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(testimonial)}
                    className="btn-ghost btn-sm text-red-700"
                    aria-label={`Delete testimonial from ${testimonial.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={closeModal}
        title={editing === 'new' ? 'Add testimonial' : 'Edit testimonial'}
        description="Use the exact words the person agreed to share."
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="testimonial-name">
                Name *
              </label>
              <input
                id="testimonial-name"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="field"
                placeholder="e.g. Claudine U."
              />
            </div>
            <div>
              <label className="label" htmlFor="testimonial-role">
                Role / context
              </label>
              <input
                id="testimonial-role"
                value={form.role}
                onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                className="field"
                placeholder="e.g. First-time buyer, Kigali"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="testimonial-quote">
              Quote *
            </label>
            <textarea
              id="testimonial-quote"
              value={form.quote}
              onChange={(event) => setForm((current) => ({ ...current, quote: event.target.value }))}
              className="field min-h-[120px] text-sm"
              placeholder="What did they say, and what context should readers have?"
              maxLength={2000}
            />
            <p className="mt-1 text-right text-[0.62rem] text-charcoal/35">{form.quote.length}/2000</p>
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-forest-900/10 bg-white px-4 py-3">
            <span>
              <span className="block text-xs font-semibold text-forest-950">Publish on the site</span>
              <span className="block text-[0.62rem] text-charcoal/40">
                Only enable this once you have permission to share the quote.
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.isApproved}
              onChange={(event) =>
                setForm((current) => ({ ...current, isApproved: event.target.checked }))
              }
              className="h-4 w-4 accent-forest-800"
            />
          </label>
          {formError && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-[0.68rem] text-red-700">{formError}</p>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={closeModal} className="btn-ghost">
              Cancel
            </button>
            <button type="button" onClick={save} disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {saving ? 'Saving…' : editing === 'new' ? 'Add testimonial' : 'Save changes'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this testimonial?"
        description={deleteTarget ? `${deleteTarget.name} — “${deleteTarget.quote.slice(0, 80)}…”` : ''}
        size="sm"
      >
        <p className="text-xs leading-6 text-charcoal/55">
          This permanently removes the quote. To hide it temporarily instead, unpublish it.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={deleting}
            className="btn bg-red-700 text-white hover:bg-red-800"
          >
            {deleting ? 'Deleting…' : 'Delete testimonial'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
