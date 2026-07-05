import { useEffect } from 'react';
import { useTheme } from './hooks/useTheme';
import { useFilters } from './hooks/useFilters';
import { useLocales } from './hooks/useLocales';
import { useRegions } from './hooks/useRegions';
import { Header } from './components/Header/Header';
import { SearchBar } from './components/SearchBar/SearchBar';
import { FilterBar } from './components/FilterBar/FilterBar';
import { LocaleTable } from './components/LocaleTable/LocaleTable';
import styles from './App.module.css';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    rawSearch,
    search,
    region,
    activeFilterCount,
    setSearch,
    clearFilters,
    handleSearchChange,
    handleSearchClear,
    handleRegionChange,
  } = useFilters();

  const {
    locales,
    loading: localesLoading,
    error: localesError,
    retry,
  } = useLocales({ search: search || undefined, region: region || undefined });

  const { regions } = useRegions();

  // Debounce search: 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      if (rawSearch !== search) {
        setSearch(rawSearch);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [rawSearch, search, setSearch]);

  return (
    <div className={styles.app}>
      <div className={styles.container}>
        <Header theme={theme} onToggleTheme={toggleTheme} />

        <section className={styles.toolbar}>
          <SearchBar
            value={rawSearch}
            onChange={handleSearchChange}
            onClear={handleSearchClear}
          />
          <FilterBar
            regions={regions}
            selectedRegion={region}
            onRegionChange={handleRegionChange}
            activeFilterCount={activeFilterCount}
            onClearFilters={clearFilters}
          />
        </section>

        <main>
          <LocaleTable
            locales={locales}
            loading={localesLoading}
            error={localesError}
            onRetry={retry}
            onClearFilters={clearFilters}
            searchTerm={search || undefined}
            selectedRegion={region || undefined}
          />
        </main>

        <footer className={styles.footer}>
          <p>Locale Reference &copy; {new Date().getFullYear()}</p>
        </footer>
      </div>
    </div>
  );
}
