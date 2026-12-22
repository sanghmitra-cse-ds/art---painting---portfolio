import { Link } from 'react-router-dom';

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)] mt-16">
      <div className="editorial-container py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm text-[var(--muted)]">
        <div>
          <p className="font-editorial text-[var(--ink)] text-base">
            Art &amp; Painting Portfolio
          </p>
          <p className="text-xs mt-0.5">
            An independent digital gallery for artists and painting enthusiasts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Link to="/gallery" className="hover:text-[var(--ink)] transition-quiet">
            Gallery
          </Link>
          <Link to="/upload" className="hover:text-[var(--ink)] transition-quiet">
            Share a painting
          </Link>
          <Link to="/register" className="hover:text-[var(--ink)] transition-quiet">
            Artist registration
          </Link>
        </div>
      </div>
    </footer>
  );
}
