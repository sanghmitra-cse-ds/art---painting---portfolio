import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LoadingState } from '../components/ui/LoadingState';
import { ArtworkDetailPage } from '../features/artworks/ArtworkDetailPage';
import { EditArtworkPage } from '../features/artworks/EditArtworkPage';
import { GalleryPage } from '../features/artworks/GalleryPage';
import { HomePage } from '../features/artworks/HomePage';
import { UploadArtworkPage } from '../features/artworks/UploadArtworkPage';
import { useAuth } from '../features/auth/AuthContext';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { ProfilePage } from '../features/profile/ProfilePage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="editorial-container py-12">
        <LoadingState message="Checking session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function NotFoundView() {
  return (
    <section className="editorial-container py-20 text-center">
      <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)] mb-2">
        Page not found
      </p>
      <h1 className="font-editorial text-4xl mb-4">This gallery room is empty</h1>
      <p className="text-sm text-[var(--muted)] max-w-md mx-auto mb-6">
        The page you requested does not exist or has been moved.
      </p>
      <Link
        to="/gallery"
        className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
      >
        Return to gallery
      </Link>
    </section>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/artworks/:id" element={<ArtworkDetailPage />} />
      <Route path="/artists/:id" element={<ProfilePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/upload"
        element={
          <ProtectedRoute>
            <UploadArtworkPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/artworks/:id/edit"
        element={
          <ProtectedRoute>
            <EditArtworkPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundView />} />
    </Routes>
  );
}
