// app/components/ProtectedRoute.tsx
import { Navigate } from 'react-router';

interface Props {
  children: React.ReactNode;
  allowedRoles?: string[];   // e.g. ['resident'] or ['vendor', 'admin']
}

export function ProtectedRoute({ children, allowedRoles }: Props) {
  const token = localStorage.getItem('token');
  const userRaw = localStorage.getItem('user');

  // 1. Not logged in at all → go to login
  if (!token || !userRaw) {
    return <Navigate to="/login" replace />;
  }

  // 2. Check token expiry (decode JWT payload without a library)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const isExpired = payload.exp * 1000 < Date.now();
    if (isExpired) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return <Navigate to="/login" replace />;
    }
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  // 3. Role check
  if (allowedRoles && allowedRoles.length > 0) {
    const user = JSON.parse(userRaw);
    const role = user.role_name || user.role;
    if (!allowedRoles.includes(role)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
}