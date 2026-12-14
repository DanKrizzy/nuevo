import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { discoveryApi } from '../services/index.js';

const RecentlyViewedContext = createContext(null);

export function RecentlyViewedProvider({ children }) {
  const { user } = useAuth();
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const recorded = useRef(new Set());

  const refresh = useCallback(async () => {
    try {
      const data = await discoveryApi.recentlyViewed({ limit: 8 });
      setRecent(data || []);
    } catch {
      setRecent([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    discoveryApi
      .recentlyViewed({ limit: 8 })
      .then((data) => {
        if (active) setRecent(data || []);
      })
      .catch(() => {
        if (active) setRecent([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const recordView = useCallback(
    async (propertyId) => {
      const id = Number(propertyId);
      if (!id || recorded.current.has(id)) return;
      recorded.current.add(id);
      try {
        await discoveryApi.recordView(id);
        await refresh();
      } catch {
        // A history write must never block browsing.
      }
    },
    [refresh]
  );

  const value = useMemo(
    () => ({ recent, loading, refresh, recordView }),
    [recent, loading, refresh, recordView]
  );

  return <RecentlyViewedContext.Provider value={value}>{children}</RecentlyViewedContext.Provider>;
}

export const useRecentlyViewed = () => {
  const context = useContext(RecentlyViewedContext);
  if (!context) throw new Error('useRecentlyViewed must be used within RecentlyViewedProvider');
  return context;
};
