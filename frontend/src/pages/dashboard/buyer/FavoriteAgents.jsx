import { Link } from 'react-router-dom';
import { Building2, Star, X } from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { agentsApi } from '../../../services/index.js';
import { getApiError } from '../../../services/api.js';
import { DashboardPageHeader, Panel } from '../../../components/dashboard/DashboardBits.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import { fullName, initials } from '../../../lib/utils.js';

export default function FavoriteAgents() {
  usePageTitle('Favourite agents');
  const { toast } = useToast();
  const { data, loading, error, reload } = useApiData(() => agentsApi.favorites(), []);

  const remove = async (agentId) => {
    try {
      await agentsApi.toggleFavorite(agentId);
      toast('Agent removed.', 'success');
      reload();
    } catch (err) {
      toast(getApiError(err).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Buyer"
        title="Favourite agents"
        description="Keep the agents you may want to contact again."
      />
      <Panel>
        {loading && <div className="skeleton h-40 rounded-2xl" />}
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {!loading && !data?.length && (
          <EmptyState
            title="No favourite agents yet"
            description="Open an agent profile and save it to keep their listings close."
            actionLabel="Browse agents"
            actionTo="/agents"
          />
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {(data || []).map((row) => {
            const agent = row.agent;
            return (
              <div key={row.id} className="flex items-start gap-3 rounded-2xl border border-forest-900/10 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-forest-800 text-xs font-bold text-cream">
                  {agent.avatarUrl ? <img src={agent.avatarUrl} alt="" className="h-full w-full object-cover" /> : initials(agent.firstName, agent.lastName)}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/agents/${agent.id}`}
                    className="truncate font-semibold text-forest-950 hover:text-forest-700"
                    data-no-translate
                  >
                    {fullName(agent)}
                  </Link>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[0.68rem] text-charcoal/45">
                    <Building2 className="h-3 w-3" />{' '}
                    <span data-no-translate={agent.company ? '' : undefined}>
                      {agent.company || 'Independent agent'}
                    </span>
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[0.62rem] text-charcoal/35">
                    <Star className="h-3 w-3 text-gold" /> Public profile and listings
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(agent.id)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-forest-900/10 text-charcoal/45 hover:text-red-700"
                  aria-label={`Remove ${fullName(agent)}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
