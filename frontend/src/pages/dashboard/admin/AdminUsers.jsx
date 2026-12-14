import { useState } from 'react';
import {
  Check,
  Loader2,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useAuth } from '../../../context/AuthContext.jsx';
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
import { cn, formatDate, humanize, initials } from '../../../lib/utils.js';

const ROLES = ['buyer', 'owner', 'agent', 'admin'];
const AGENT_STATUSES = ['pending', 'approved', 'rejected'];

export default function AdminUsers() {
  usePageTitle('Users & agents');
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [agentStatus, setAgentStatus] = useState('');
  const [manage, setManage] = useState(null);
  const [manageForm, setManageForm] = useState({ role: 'buyer', agentStatus: 'pending', isActive: true });
  const [saving, setSaving] = useState(false);
  const [approvingId, setApprovingId] = useState(null);

  const { data, loading, error, reload, setData } = useApiData(
    () =>
      adminApi.users({
        page,
        limit: 12,
        ...(query ? { q: query } : {}),
        ...(role ? { role } : {}),
        ...(agentStatus ? { agentStatus } : {}),
      }),
    [page, query, role, agentStatus]
  );

  const users = data?.data?.users || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const updateLocal = (updated) => {
    setData((current) =>
      current
        ? {
            ...current,
            data: {
              ...current.data,
              users: current.data.users.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
            },
          }
        : current
    );
  };

  const openManage = (account) => {
    setManage(account);
    setManageForm({
      role: account.role,
      agentStatus: account.agentStatus || 'pending',
      isActive: Boolean(account.isActive),
    });
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  const applyFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const saveManage = async () => {
    if (!manage) return;
    setSaving(true);
    try {
      const payload = { role: manageForm.role, isActive: manageForm.isActive };
      if (manageForm.role === 'agent') payload.agentStatus = manageForm.agentStatus;
      const updated = await adminApi.updateUser(manage.id, payload);
      updateLocal(updated);
      toast('User updated.', 'success');
      setManage(null);
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const approveAgent = async (account) => {
    setApprovingId(account.id);
    try {
      const updated = await adminApi.updateUser(account.id, { agentStatus: 'approved' });
      updateLocal(updated);
      toast(`${account.firstName} approved as an agent.`, 'success');
    } catch (err) {
      toast(getApiError(err).message, 'error');
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="People"
        title="Users & agents"
        description="Approve agent profiles, adjust roles and manage account access."
      >
        <div className="rounded-xl border border-forest-900/10 bg-white/70 px-3 py-2 text-center">
          <p className="text-[0.56rem] font-bold uppercase tracking-[0.12em] text-charcoal/40">Accounts</p>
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
              placeholder="Search name or email"
              className="field py-2 pl-9 text-xs"
              aria-label="Search users"
            />
          </div>
          <button type="submit" className="btn-primary btn-sm">
            Search
          </button>
          <div className="flex gap-2">
            <select
              value={role}
              onChange={(event) => applyFilter(setRole, event.target.value)}
              className="field py-2 text-xs"
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              {ROLES.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                </option>
              ))}
            </select>
            <select
              value={agentStatus}
              onChange={(event) => applyFilter(setAgentStatus, event.target.value)}
              className="field py-2 text-xs"
              aria-label="Filter by agent status"
            >
              <option value="">Any agent status</option>
              {AGENT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  Agent: {humanize(item)}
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
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No accounts match"
          description="Try adjusting the search term, role or agent status filters."
        />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-forest-900/10 text-[0.58rem] uppercase tracking-[0.12em] text-charcoal/40">
                  <th className="pb-2 pr-3 font-semibold">Account</th>
                  <th className="pb-2 pr-3 font-semibold">Role</th>
                  <th className="pb-2 pr-3 font-semibold">Agent status</th>
                  <th className="pb-2 pr-3 font-semibold">Access</th>
                  <th className="pb-2 pr-3 font-semibold">Joined</th>
                  <th className="pb-2 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((account) => {
                  const isSelf = account.id === currentUser?.id;
                  return (
                    <tr key={account.id} className="border-b border-forest-900/5 last:border-0">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-forest-800 text-[0.6rem] font-bold text-cream">
                            {account.avatarUrl ? (
                              <img src={account.avatarUrl} alt="" className="h-full w-full object-cover" />
                            ) : (
                              initials(account.firstName, account.lastName)
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-forest-950">
                              {account.firstName} {account.lastName}
                              {isSelf && (
                                <span className="ml-1.5 rounded-full bg-gold/20 px-1.5 py-0.5 text-[0.54rem] font-bold uppercase tracking-[0.08em] text-gold-dark">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[0.65rem] text-charcoal/40">{account.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <StatusPill status={account.role} />
                      </td>
                      <td className="py-3 pr-3">
                        {account.role === 'agent' ? (
                          <StatusPill status={account.agentStatus} />
                        ) : (
                          <span className="text-[0.65rem] text-charcoal/30">—</span>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-[0.08em]',
                            account.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-stone-100 text-stone-500'
                          )}
                        >
                          {account.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-[0.65rem] text-charcoal/40">
                        {formatDate(account.createdAt)}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          {account.role === 'agent' && account.agentStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => approveAgent(account)}
                              disabled={approvingId === account.id}
                              className="btn-primary btn-sm"
                            >
                              {approvingId === account.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Check className="h-3 w-3" />
                              )}
                              Approve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openManage(account)}
                            className="btn-outline btn-sm"
                          >
                            <UserCog className="h-3.5 w-3.5" /> Manage
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[0.64rem] text-charcoal/40">
              Page {meta.page} of {meta.totalPages} · {meta.total} account{meta.total === 1 ? '' : 's'}
            </p>
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          </div>
        </Panel>
      )}

      <Modal
        open={Boolean(manage)}
        onClose={() => setManage(null)}
        title="Manage account"
        description={manage ? `${manage.firstName} ${manage.lastName} · ${manage.email}` : ''}
      >
        {manage && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-sand/40 px-4 py-3 text-[0.68rem] leading-5 text-charcoal/55">
              <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-forest-800" />
              Role changes take effect immediately. Approving an agent unlocks listing creation.
            </div>

            <div>
              <label className="label" htmlFor="manage-role">
                Role
              </label>
              <select
                id="manage-role"
                value={manageForm.role}
                onChange={(event) => setManageForm((current) => ({ ...current, role: event.target.value }))}
                className="field"
                disabled={manage.id === currentUser?.id}
              >
                {ROLES.map((item) => (
                  <option key={item} value={item}>
                    {humanize(item)}
                  </option>
                ))}
              </select>
              {manage.id === currentUser?.id && (
                <p className="mt-1 text-[0.62rem] text-charcoal/40">
                  You cannot change your own administrator role.
                </p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="manage-agent-status">
                Agent status
              </label>
              <select
                id="manage-agent-status"
                value={manageForm.agentStatus}
                onChange={(event) =>
                  setManageForm((current) => ({ ...current, agentStatus: event.target.value }))
                }
                className="field"
                disabled={manageForm.role !== 'agent'}
              >
                {AGENT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {humanize(item)}
                  </option>
                ))}
              </select>
              {manageForm.role !== 'agent' && (
                <p className="mt-1 text-[0.62rem] text-charcoal/40">Only agent accounts use this status.</p>
              )}
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-forest-900/10 bg-white px-4 py-3">
              <span>
                <span className="block text-xs font-semibold text-forest-950">Account active</span>
                <span className="block text-[0.62rem] text-charcoal/40">
                  Inactive accounts cannot sign in.
                </span>
              </span>
              <input
                type="checkbox"
                checked={manageForm.isActive}
                onChange={(event) =>
                  setManageForm((current) => ({ ...current, isActive: event.target.checked }))
                }
                disabled={manage.id === currentUser?.id}
                className="h-4 w-4 accent-forest-800"
              />
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setManage(null)} className="btn-ghost">
                Cancel
              </button>
              <button type="button" onClick={saveManage} disabled={saving} className="btn-primary">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
