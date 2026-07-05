import type { Locale } from '../../types';
import { LoadingSkeleton } from '../StatusState/LoadingSkeleton';
import { ErrorMessage } from '../StatusState/ErrorMessage';
import { EmptyState } from '../StatusState/EmptyState';
import styles from './LocaleTable.module.css';

interface LocaleTableProps {
  locales: Locale[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClearFilters: () => void;
  searchTerm?: string;
  selectedRegion?: string;
}

export function LocaleTable({
  locales,
  loading,
  error,
  onRetry,
  onClearFilters,
  searchTerm,
  selectedRegion,
}: LocaleTableProps) {
  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (locales.length === 0) {
    return (
      <EmptyState
        searchTerm={searchTerm}
        region={selectedRegion}
        onClearFilters={onClearFilters}
      />
    );
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Flag</th>
            <th>Code</th>
            <th>Language</th>
            <th>Country</th>
            <th>Currency</th>
            <th>TLD</th>
          </tr>
        </thead>
        <tbody>
          {locales.map((locale) => (
            <tr key={locale.code}>
              <td>
                <span
                  className={`fi fi-${locale.countryCode.toLowerCase()} ${styles.flag}`}
                />
              </td>
              <td className={styles.code}>{locale.code}</td>
              <td>{locale.language}</td>
              <td>{locale.country}</td>
              <td>{locale.currency}</td>
              <td>{locale.tld}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
