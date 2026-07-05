import styles from './StatusState.module.css';

interface EmptyStateProps {
  searchTerm?: string;
  region?: string;
  onClearFilters: () => void;
}

export function EmptyState({
  searchTerm,
  region,
  onClearFilters,
}: EmptyStateProps) {
  return (
    <div className={styles.stateContainer}>
      <p className={styles.emptyIcon}>🔍</p>
      <p className={styles.emptyTitle}>No locales found</p>
      {(searchTerm || region) && (
        <p className={styles.emptyDescription}>
          {searchTerm && region
            ? `No locales matching "${searchTerm}" in ${region}`
            : searchTerm
              ? `No locales matching "${searchTerm}"`
              : `No locales in ${region}`}
        </p>
      )}
      <button
        className={styles.clearButton}
        onClick={onClearFilters}
        type="button"
      >
        Clear all filters
      </button>
    </div>
  );
}
