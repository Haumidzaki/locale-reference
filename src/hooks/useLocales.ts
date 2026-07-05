import { useState, useEffect, useRef } from 'react';
import type { Locale, LocaleFilters } from '../types';
import { fetchLocales } from '../utils/api';

interface UseLocalesResult {
  locales: Locale[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useLocales(filters: LocaleFilters): UseLocalesResult {
  const [locales, setLocales] = useState<Locale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const retryRef = useRef(0);

  const retry = () => {
    retryRef.current += 1;
  };

  useEffect(() => {
    const abortController = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchLocales(filters, abortController.signal);
        setLocales(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error ? err.message : 'An unexpected error occurred',
        );
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      abortController.abort();
    };
    // retryRef.current changes force re-fetch
  }, [filters.search, filters.region, retryRef.current]);

  return { locales, loading, error, retry };
}
