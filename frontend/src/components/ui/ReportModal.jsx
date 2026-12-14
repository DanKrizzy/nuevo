import { useState } from 'react';
import { Flag } from 'lucide-react';
import Modal from './Modal.jsx';
import { reportsApi } from '../../services/index.js';
import { getApiError } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';

const REASONS = [
  'Inaccurate listing details',
  'Suspected fraud or scam',
  'Property no longer available',
  'Offensive or misleading content',
  'Duplicate listing',
  'Other concern',
];

export default function ReportModal({ open, onClose, targetType, targetId, title }) {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      const response = await reportsApi.create({ targetType, targetId, reason, details });
      toast(response?.message || 'Report received.', 'success');
      setDetails('');
      onClose();
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title || t('property.report')} size="sm">
      <form onSubmit={submit} className="space-y-4">
        <label className="text-xs font-semibold text-charcoal/65">
          What is wrong?
          <select value={reason} onChange={(event) => setReason(event.target.value)} className="field mt-1.5">
            {REASONS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-semibold text-charcoal/65">
          Details (optional)
          <textarea
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            className="field mt-1.5 min-h-[100px]"
            placeholder="Add context that helps moderation."
          />
        </label>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <p className="text-[0.64rem] leading-5 text-charcoal/40">
          Reports are reviewed by Urugo moderators. False or abusive reports may be disregarded.
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">
            {t('common.cancel')}
          </button>
          <button type="submit" disabled={sending} className="btn-primary">
            <Flag className="h-4 w-4" /> {sending ? 'Sending…' : 'Send report'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
