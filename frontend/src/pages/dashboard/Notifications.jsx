import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, MessageSquare, ShieldCheck, CalendarDays, Info } from 'lucide-react';
import { useApiData } from '../../hooks/useApiData.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../context/ToastContext.jsx';
import { notificationsApi } from '../../services/index.js';
import { DashboardLoading, DashboardPageHeader } from '../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import { cn, timeAgo } from '../../lib/utils.js';

const ICONS = {
  inquiry: MessageSquare,
  viewing: CalendarDays,
  verification: ShieldCheck,
  system: Info,
};

export default function Notifications() {
  usePageTitle('Notifications');
  const { toast } = useToast();
  const navigate = useNavigate();
  const { data, loading, error, reload, setData } = useApiData(() => notificationsApi.list(), []);
  const [marking, setMarking] = useState(false);

  const notifications = data?.notifications || [];
  const unread = data?.unread || 0;

  const openNotification = async (notification) => {
    if (!notification.isRead) {
      setData((current) => ({
        unread: Math.max(0, (current?.unread || 0) - 1),
        notifications: (current?.notifications || []).map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item
        ),
      }));
      notificationsApi.markRead(notification.id).catch(() => {});
    }
    if (notification.link) navigate(notification.link);
  };

  const markAll = async () => {
    setMarking(true);
    try {
      await notificationsApi.markAllRead();
      setData((current) => ({
        unread: 0,
        notifications: (current?.notifications || []).map((item) => ({ ...item, isRead: true })),
      }));
      toast('All notifications marked as read.', 'success');
    } catch {
      toast('Could not update notifications.', 'error');
    } finally {
      setMarking(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Listing updates, verification decisions, inquiries and viewing requests."
      >
        {unread > 0 && (
          <button type="button" onClick={markAll} disabled={marking} className="btn-outline btn-sm">
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        )}
      </DashboardPageHeader>

      {loading ? (
        <DashboardLoading rows={3} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Updates about your inquiries, listings and verification will appear here."
          actionLabel="Back to dashboard"
          actionTo="/dashboard"
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => {
            const Icon = ICONS[notification.type] || Bell;
            return (
              <button
                key={notification.id}
                type="button"
                onClick={() => openNotification(notification)}
                className={cn(
                  'flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition',
                  notification.isRead
                    ? 'border-forest-900/10 bg-white/55 hover:bg-white'
                    : 'border-gold/35 bg-gold/5 hover:bg-gold/10'
                )}
              >
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    notification.isRead ? 'bg-forest-900/5 text-forest-700' : 'bg-forest-900 text-gold-light'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-forest-950">{notification.title}</p>
                    <span className="text-[0.62rem] text-charcoal/35">
                      {timeAgo(notification.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-6 text-charcoal/55">{notification.body}</p>
                  {notification.link && (
                    <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-gold-dark">
                      Open →
                    </p>
                  )}
                </div>
                {!notification.isRead && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
