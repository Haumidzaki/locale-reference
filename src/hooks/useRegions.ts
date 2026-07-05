import { useState, useEffect } from 'react';
import { fetchRegions } from '../utils/api';

interface UseRegionsResult {
  regions: string[];
  loading: boolean;
  error: string | null;
}

export function useRegions(): UseRegionsResult {
  const [regions, setRegions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const abortController = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchRegions(abortController.signal);
        setRegions(data);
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
  }, []);

  return { regions, loading, error };
}
