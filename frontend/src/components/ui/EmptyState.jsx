export function EmptyState({ title, description, action = null }) {
  return (
    <div className="py-14 px-6 text-center border border-[var(--line)] rounded-[var(--radius-md)] bg-[var(--surface)]">
      <h3 className="text-xl font-editorial mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--muted)] max-w-md mx-auto mb-5">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
