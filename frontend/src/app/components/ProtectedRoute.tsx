// app/components/ProtectedRoute.tsx
import { Navigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';

interface Props {
  children: React.ReactNode;
  allowedRoles?: string[];   // e.g. ['resident'] or ['vendor', 'admin']
}

export function ProtectedRoute({ children, allowedRoles }: Props) {
  const { user, token, role, loading, logout } = useAuth();

  // 1. Wait for auth initialization
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // 2. Not logged in at all → go to login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Check token expiry
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const isExpired = payload.exp * 1000 < Date.now();
    if (isExpired) {
      logout(); // This clears state and redirects
      return <Navigate to="/login" replace />;
    }
  } catch {
    logout();
    return <Navigate to="/login" replace />;
  }

  // 4. Role check
  if (allowedRoles && allowedRoles.length > 0) {
    const currentRole = role?.toLowerCase();
    if (!currentRole || !allowedRoles.includes(currentRole)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
}