import styles from './FilterBar.module.css';

interface FilterBarProps {
  regions: string[];
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  activeFilterCount: number;
  onClearFilters: () => void;
}

export function FilterBar({
  regions,
  selectedRegion,
  onRegionChange,
  activeFilterCount,
  onClearFilters,
}: FilterBarProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.controls}>
        <select
          className={styles.select}
          value={selectedRegion}
          onChange={(e) => onRegionChange(e.target.value)}
          aria-label="Filter by region"
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {activeFilterCount > 0 && (
          <button
            className={styles.clearButton}
            onClick={onClearFilters}
            type="button"
          >
            Clear filters
            <span className={styles.badge}>{activeFilterCount}</span>
          </button>
        )}
      </div>
    </div>
  );
}
