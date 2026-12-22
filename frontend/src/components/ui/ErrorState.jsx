import { Button } from './Button';

export function ErrorState({
  title = 'Unable to load this section',
  message = 'Please try again in a moment.',
  onRetry,
}) {
  return (
    <div
      className="py-10 px-6 text-center border border-[var(--danger)]/30 rounded-[var(--radius-md)] bg-[var(--danger-soft)]"
      role="alert"
    >
      <h3 className="text-lg font-editorial text-[var(--ink)] mb-1.5">{title}</h3>
      <p className="text-sm text-[var(--ink)]/80 max-w-lg mx-auto mb-4">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
