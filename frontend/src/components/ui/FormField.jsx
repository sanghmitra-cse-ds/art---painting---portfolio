export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-[var(--ink)] flex items-center gap-1"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[var(--accent)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="text-xs text-[var(--muted)]">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-[var(--danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputBaseClass =
  'w-full rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] transition-quiet focus:border-[var(--ink)] focus:outline-none disabled:opacity-60';
