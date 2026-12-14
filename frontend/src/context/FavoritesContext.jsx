import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { favoritesApi } from '../services/index.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [ids, setIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) {
      setIds(new Set());
      return () => {
        active = false;
      };
    }
    setLoading(true);
    favoritesApi
      .ids()
      .then((propertyIds) => {
        if (active) setIds(new Set(propertyIds));
      })
      .catch(() => {
        if (active) setIds(new Set());
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const isFavorite = useCallback((propertyId) => ids.has(Number(propertyId)), [ids]);

  const toggle = useCallback(
    async (propertyId) => {
      const id = Number(propertyId);
      if (!user) {
        toast('Sign in to save properties to your shortlist.', 'info');
        navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
        return false;
      }

      const wasFavorite = ids.has(id);
      setIds((current) => {
        const next = new Set(current);
        if (wasFavorite) next.delete(id);
        else next.add(id);
        return next;
      });

      try {
        const result = await favoritesApi.toggle(id);
        setIds((current) => {
          const next = new Set(current);
          if (result.favorited) next.add(id);
          else next.delete(id);
          return next;
        });
        if (result.favorited) toast('Saved to your shortlist.', 'success');
        return result.favorited;
      } catch (error) {
        setIds((current) => {
          const next = new Set(current);
          if (wasFavorite) next.add(id);
          else next.delete(id);
          return next;
        });
        toast(error?.response?.data?.message || 'Could not update your saved property.', 'error');
        return wasFavorite;
      }
    },
    [user, ids, toast, navigate, location.pathname, location.search]
  );

  const value = useMemo(
    () => ({ ids, count: ids.size, loading, isFavorite, toggle }),
    [ids, loading, isFavorite, toggle]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used within FavoritesProvider');
  return context;
};
