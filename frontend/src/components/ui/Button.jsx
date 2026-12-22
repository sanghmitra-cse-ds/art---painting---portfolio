const VARIANT_CLASSES = {
  primary:
    'bg-[var(--accent)] text-[#FFFEFB] border border-[var(--accent)] hover:bg-[var(--accent-hover)] hover:border-[var(--accent-hover)]',
  secondary:
    'bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink)]',
  ghost:
    'bg-transparent text-[var(--ink)] border border-transparent hover:bg-[var(--surface-muted)]',
  danger:
    'bg-[var(--danger)] text-[#FFFEFB] border border-[var(--danger)] hover:opacity-90',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-[var(--radius-sm)] transition-quiet cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
