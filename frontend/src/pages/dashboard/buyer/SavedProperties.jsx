import { Link } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import { useApiData } from '../../../hooks/useApiData.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { favoritesApi } from '../../../services/index.js';
import { DashboardLoading, DashboardPageHeader } from '../../../components/dashboard/DashboardBits.jsx';
import PropertyCard from '../../../components/property/PropertyCard.jsx';
import EmptyState from '../../../components/ui/EmptyState.jsx';
import ErrorState from '../../../components/ui/ErrorState.jsx';

export default function SavedProperties() {
  usePageTitle('Saved homes');
  const { toast } = useToast();
  const { data: properties, loading, error, reload, setData } = useApiData(() => favoritesApi.list(), []);

  const remove = async (property) => {
    setData((current) => (current || []).filter((item) => item.id !== property.id));
    try {
      const result = await favoritesApi.toggle(property.id);
      if (!result.favorited) toast('Removed from your shortlist.', 'info');
    } catch {
      toast('Could not update your shortlist.', 'error');
      reload();
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Shortlist"
        title="Saved homes"
        description="A private list of properties you want to compare, revisit or discuss."
      >
        <Link to="/properties" className="btn-outline btn-sm">
          <Search className="h-3.5 w-3.5" /> Find more
        </Link>
      </DashboardPageHeader>

      {loading ? (
        <DashboardLoading rows={2} />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : properties?.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => (
            <div key={property.id} className="group relative">
              <PropertyCard property={property} />
              <button
                type="button"
                onClick={() => remove(property)}
                className="absolute bottom-4 left-4 z-10 rounded-full bg-white/90 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-red-700 opacity-0 shadow-soft backdrop-blur transition group-hover:opacity-100 focus:opacity-100"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="Your shortlist is waiting"
          description="Save properties with the heart icon and they will appear here for easy comparison."
          actionLabel="Browse properties"
          actionTo="/properties"
        />
      )}
    </div>
  );
}
