export function LoadingState({ message = 'Loading gallery...' }) {
  return (
    <div
      className="py-16 text-center text-sm text-[var(--muted)] border border-dashed border-[var(--line)] rounded-[var(--radius-md)] bg-[var(--surface)]"
      role="status"
      aria-live="polite"
    >
      <div className="inline-block h-5 w-5 rounded-full border-2 border-[var(--line)] border-t-[var(--accent)] animate-spin mb-3" />
      <p>{message}</p>
    </div>
  );
}
