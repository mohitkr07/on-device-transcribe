interface ErrorBannerProps {
  message: string;
  /** 'fatal' blocks the whole app (unsupported browser); 'error' is scoped to one action. */
  variant?: 'fatal' | 'error';
}

export function ErrorBanner({ message, variant = 'error' }: ErrorBannerProps) {
  return (
    <div className={`error-banner error-banner--${variant}`} role="alert">
      <span aria-hidden="true">{variant === 'fatal' ? '⛔' : '⚠️'}</span>
      <span>{message}</span>
    </div>
  );
}
