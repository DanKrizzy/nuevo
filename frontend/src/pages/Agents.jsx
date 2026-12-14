import { Link } from 'react-router-dom';
import { BadgeCheck, Building2, Star } from 'lucide-react';
import Page from '../components/motion/Page.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useApiData } from '../hooks/useApiData.js';
import { useSeo } from '../hooks/useSeo.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { agentsApi } from '../services/index.js';
import { formatNumber, fullName, initials, siteUrl } from '../lib/utils.js';

function Avatar({ agent }) {
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-forest-800 text-sm font-bold text-cream">
      {agent.avatarUrl ? <img src={agent.avatarUrl} alt="" className="h-full w-full object-cover" /> : initials(agent.firstName, agent.lastName)}
    </span>
  );
}

export default function Agents() {
  const { t } = useLanguage();
  const { data, loading, error } = useApiData(() => agentsApi.list({ limit: 24 }), []);

  useSeo({
    title: `${t('agents.title')} | Urugo`,
    description: t('agents.subtitle'),
    canonical: `${siteUrl()}/agents`,
  });

  const agents = data?.agents || [];

  return (
    <Page className="page-shell">
      <div className="container-page">
        <span className="eyebrow">{t('agents.eyebrow')}</span>
        <h1 className="mt-3 max-w-3xl text-3xl leading-[1.08] text-forest-950 sm:text-4xl lg:text-5xl">
          {t('agents.title')}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-charcoal/55 sm:text-base">{t('agents.subtitle')}</p>

        {error && <p className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="skeleton h-56 rounded-3xl" />
            ))}
          </div>
        ) : agents.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((agent) => (
              <Link
                key={agent.id}
                to={`/agents/${agent.id}`}
                className="group flex flex-col rounded-3xl border border-forest-900/10 bg-white/70 p-5 transition hover:-translate-y-1 hover:border-gold/40 hover:shadow-card"
              >
                <div className="flex items-start gap-3">
                  <Avatar agent={agent} />
                  <div className="min-w-0">
                    <p
                      className="truncate font-display text-xl text-forest-950 group-hover:text-forest-700"
                      data-no-translate
                    >
                      {fullName(agent)}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 truncate text-[0.68rem] uppercase tracking-[0.1em] text-charcoal/45">
                      <Building2 className="h-3 w-3" />{' '}
                      <span data-no-translate={agent.company ? '' : undefined}>
                        {agent.company || 'Independent agent'}
                      </span>
                    </p>
                    {agent.licenseNumber && (
                      <p className="mt-1 inline-flex items-center gap-1 text-[0.62rem] text-charcoal/35">
                        <BadgeCheck className="h-3 w-3 text-emerald-600" /> Licence {agent.licenseNumber}
                      </p>
                    )}
                  </div>
                </div>
                {agent.bio && <p className="mt-4 line-clamp-3 text-xs leading-6 text-charcoal/55">{agent.bio}</p>}
                <div className="mt-auto grid grid-cols-3 gap-2 border-t border-forest-900/10 pt-4 text-center">
                  <div>
                    <p className="text-sm font-semibold text-forest-950">{formatNumber(agent.publishedListings)}</p>
                    <p className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-charcoal/35">
                      {t('agents.listings')}
                    </p>
                  </div>
                  <div>
                    <p className="inline-flex items-center justify-center gap-1 text-sm font-semibold text-forest-950">
                      <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                      {agent.reviewStats.averageRating ?? '—'}
                    </p>
                    <p className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-charcoal/35">
                      {t('agents.reviews')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-forest-950">{agent.reviewStats.verifiedInteractions}</p>
                    <p className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-charcoal/35">Via Urugo</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            className="mt-8"
            title="No agent profiles yet"
            description="Approved agent profiles will appear here as the marketplace grows."
            actionLabel="Browse properties"
            actionTo="/properties"
          />
        )}

        <p className="mt-6 max-w-3xl text-[0.68rem] leading-5 text-charcoal/40">
          {data?.note || 'Urugo does not endorse agents. Verify licences and references independently.'}
        </p>
      </div>
    </Page>
  );
}
