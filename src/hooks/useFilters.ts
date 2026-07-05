import { useState, useCallback } from 'react';

export function useFilters() {
  const [rawSearch, setRawSearch] = useState('');
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('');

  const activeFilterCount =
    (search ? 1 : 0) + (region ? 1 : 0);

  const clearFilters = useCallback(() => {
    setRawSearch('');
    setSearch('');
    setRegion('');
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setRawSearch(value);
  }, []);

  const handleSearchClear = useCallback(() => {
    setRawSearch('');
    setSearch('');
  }, []);

  const handleRegionChange = useCallback((newRegion: string) => {
    setRegion(newRegion);
  }, []);

  return {
    rawSearch,
    search,
    region,
    activeFilterCount,
    setSearch,
    clearFilters,
    handleSearchChange,
    handleSearchClear,
    handleRegionChange,
  };
}
