import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';

export function SiteHeader() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm whitespace-nowrap transition-quiet ${
      isActive
        ? 'text-[var(--ink)] font-medium underline underline-offset-4 decoration-[var(--accent)]'
        : 'text-[var(--muted)] hover:text-[var(--ink)]'
    }`;

  return (
    <header className="border-b border-[var(--line)] bg-[var(--surface)]">
      <div className="editorial-container flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="font-editorial text-lg sm:text-xl tracking-tight text-[var(--ink)] whitespace-nowrap"
        >
          Art &amp; Painting Portfolio
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7"
        >
          <NavLink to="/gallery" className={navLinkClass}>
            Gallery
          </NavLink>
          <Link
            to="/gallery#categories"
            className="text-sm whitespace-nowrap text-[var(--muted)] hover:text-[var(--ink)] transition-quiet"
          >
            Categories
          </Link>

          <span className="h-4 w-px bg-[var(--line)]" aria-hidden="true" />

          {isAuthenticated ? (
            <div className="flex items-center gap-5">
              <NavLink
                to="/upload"
                className={({ isActive }) =>
                  `text-sm whitespace-nowrap px-3.5 py-1.5 rounded-[var(--radius-sm)] border transition-quiet ${
                    isActive
                      ? 'bg-[var(--accent)] text-[#FFFEFB] border-[var(--accent)]'
                      : 'border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-soft)]'
                  }`
                }
              >
                Upload artwork
              </NavLink>
              <NavLink
                to={`/artists/${user._id}`}
                className={({ isActive }) =>
                  `${navLinkClass({ isActive })} max-w-[150px] truncate`
                }
              >
                {user.name}
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm whitespace-nowrap text-[var(--muted)] hover:text-[var(--ink)] transition-quiet cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="text-sm whitespace-nowrap px-3.5 py-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
              >
                Create account
              </NavLink>
            </div>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center p-2 rounded-[var(--radius-sm)] border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--page)] cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--line)] bg-[var(--surface)] px-5 py-4 flex flex-col gap-3"
        >
          <NavLink to="/gallery" className="py-1.5 text-sm text-[var(--ink)]">
            Gallery
          </NavLink>
          <Link to="/gallery#categories" className="py-1.5 text-sm text-[var(--ink)]">
            Categories
          </Link>
          <div className="h-px bg-[var(--line)] my-1" />
          {isAuthenticated ? (
            <>
              <NavLink
                to="/upload"
                className="py-1.5 text-sm font-medium text-[var(--accent)]"
              >
                Upload artwork
              </NavLink>
              <NavLink
                to={`/artists/${user._id}`}
                className="py-1.5 text-sm text-[var(--ink)]"
              >
                Profile ({user.name})
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="py-1.5 text-left text-sm text-[var(--muted)] cursor-pointer"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="py-1.5 text-sm text-[var(--ink)]">
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className="py-2 text-center text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB]"
              >
                Create account
              </NavLink>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
