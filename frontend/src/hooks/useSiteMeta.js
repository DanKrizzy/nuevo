import { useEffect, useState } from 'react';
import { contentApi } from '../services/index.js';

export const FALLBACK_META = {
  locations: [
    { id: 1, name: 'Kigali', slug: 'kigali', district: 'Kigali City' },
    { id: 2, name: 'Gasabo', slug: 'gasabo', district: 'Gasabo' },
    { id: 3, name: 'Kicukiro', slug: 'kicukiro', district: 'Kicukiro' },
    { id: 4, name: 'Nyarugenge', slug: 'nyarugenge', district: 'Nyarugenge' },
    { id: 5, name: 'Musanze', slug: 'musanze', district: 'Musanze' },
    { id: 6, name: 'Rubavu', slug: 'rubavu', district: 'Rubavu' },
    { id: 7, name: 'Huye', slug: 'huye', district: 'Huye' },
    { id: 8, name: 'Rwamagana', slug: 'rwamagana', district: 'Rwamagana' },
  ],
  categories: [
    { id: 1, name: 'House', slug: 'house' },
    { id: 2, name: 'Apartment', slug: 'apartment' },
    { id: 3, name: 'Villa', slug: 'villa' },
    { id: 4, name: 'Townhouse', slug: 'townhouse' },
    { id: 5, name: 'Land', slug: 'land' },
    { id: 6, name: 'Commercial', slug: 'commercial' },
    { id: 7, name: 'Office', slug: 'office' },
    { id: 8, name: 'New Development', slug: 'new-development' },
  ],
  amenities: [],
};

let cache = null;
let pending = null;

const load = () => {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = contentApi
      .meta()
      .then((data) => {
        cache = {
          locations: data.locations?.length ? data.locations : FALLBACK_META.locations,
          categories: data.categories?.length ? data.categories : FALLBACK_META.categories,
          amenities: data.amenities || [],
        };
        return cache;
      })
      .catch(() => {
        cache = FALLBACK_META;
        return cache;
      })
      .finally(() => {
        pending = null;
      });
  }
  return pending;
};

export const useSiteMeta = () => {
  const [meta, setMeta] = useState(cache || FALLBACK_META);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    let active = true;
    load().then((data) => {
      if (active) {
        setMeta(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { ...meta, loading };
};
