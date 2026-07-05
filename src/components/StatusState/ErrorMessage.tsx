import styles from './StatusState.module.css';

interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className={styles.stateContainer} role="alert">
      <p className={styles.errorIcon}>⚠️</p>
      <p className={styles.errorText}>{message}</p>
      <button className={styles.retryButton} onClick={onRetry} type="button">
        Retry
      </button>
    </div>
  );
}
