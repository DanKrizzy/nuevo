import { useEffect } from 'react';

const BASE = 'Urugo — Rwanda real estate';

export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : BASE;
    return () => {
      document.title = BASE;
    };
  }, [title]);
};
