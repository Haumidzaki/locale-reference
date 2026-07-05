import styles from './StatusState.module.css';

interface LoadingSkeletonProps {
  count?: number;
}

export function LoadingSkeleton({ count = 10 }: LoadingSkeletonProps) {
  return (
    <div className={styles.skeletonWrapper}>
      <table className={styles.skeletonTable}>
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
          {Array.from({ length: count }, (_, i) => (
            <tr key={i}>
              <td><div className={`${styles.skelBlock} ${styles.skelFlag}`} /></td>
              <td><div className={`${styles.skelBlock} ${styles.skelLine}`} /></td>
              <td><div className={`${styles.skelBlock} ${styles.skelLine}`} /></td>
              <td><div className={`${styles.skelBlock} ${styles.skelLine}`} /></td>
              <td><div className={`${styles.skelBlock} ${styles.skelLine}`} /></td>
              <td><div className={`${styles.skelBlock} ${styles.skelLine}`} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
