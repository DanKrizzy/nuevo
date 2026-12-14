import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CompareContext = createContext(null);
const STORAGE_KEY = 'urugo_compare';
const MAX_COMPARE = 4;

const read = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(Number).slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
};

export function CompareProvider({ children }) {
  const [ids, setIds] = useState(read);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage restrictions.
    }
  }, [ids]);

  const add = useCallback((propertyId) => {
    const id = Number(propertyId);
    if (!id) return false;
    let added = false;
    setIds((current) => {
      if (current.includes(id) || current.length >= MAX_COMPARE) return current;
      added = true;
      return [...current, id];
    });
    return added;
  }, []);

  const remove = useCallback((propertyId) => {
    const id = Number(propertyId);
    setIds((current) => current.filter((value) => value !== id));
  }, []);

  const toggle = useCallback((propertyId) => {
    const id = Number(propertyId);
    if (!id) return;
    setIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : current.length >= MAX_COMPARE
          ? current
          : [...current, id]
    );
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({
      ids,
      count: ids.length,
      max: MAX_COMPARE,
      has: (id) => ids.includes(Number(id)),
      add,
      remove,
      toggle,
      clear,
    }),
    [ids, add, remove, toggle, clear]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (!context) throw new Error('useCompare must be used within CompareProvider');
  return context;
};
