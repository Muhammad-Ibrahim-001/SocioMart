// app/routes.tsx
import { createBrowserRouter } from 'react-router';
import { LandingPage }        from './pages/LandingPage';
import { LoginPage }          from './pages/LoginPage';
import { SignupPage }         from './pages/SignupPage';
import { VendorSignupPage }   from './pages/VendorSignupPage';
import { AuthCallback }       from './pages/AuthCallback';
import { UnauthorizedPage }   from './pages/UnauthorizedPage';
import { ResidentDashboard }  from './pages/ResidentDashboard';
import { ShopPage }           from './pages/ShopPage';
import { CartPage }           from './pages/CartPage';
import { OrderTracking }      from './pages/OrderTracking';
import { VendorDashboard }    from './pages/VendorDashboard';
import { AdminDashboard }     from './pages/AdminDashboard';
import { ProtectedRoute }     from './components/ProtectedRoute';

export const router = createBrowserRouter([
  // ── Public ───────────────────────────────────────────────
  { path: '/',               Component: LandingPage },
  { path: '/login',          Component: LoginPage },
  { path: '/signup',         Component: SignupPage },
  { path: '/vendor-signup',  Component: VendorSignupPage },
  { path: '/auth/callback',  Component: AuthCallback },
  { path: '/unauthorized',   Component: UnauthorizedPage },

  // ── Resident only ─────────────────────────────────────────
  {
    path: '/dashboard',
    element: <ProtectedRoute allowedRoles={['resident']}><ResidentDashboard /></ProtectedRoute>,
  },
  {
    path: '/shop/:shopId',
    element: <ProtectedRoute allowedRoles={['resident']}><ShopPage /></ProtectedRoute>,
  },
  {
    path: '/cart',
    element: <ProtectedRoute allowedRoles={['resident']}><CartPage /></ProtectedRoute>,
  },
  {
    path: '/order-tracking',
    element: <ProtectedRoute allowedRoles={['resident']}><OrderTracking /></ProtectedRoute>,
  },

  // ── Vendor only ───────────────────────────────────────────
  {
    path: '/vendor',
    element: <ProtectedRoute allowedRoles={['vendor']}><VendorDashboard /></ProtectedRoute>,
  },

  // ── Admin only ────────────────────────────────────────────
  {
    path: '/admin',
    element: <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>,
  },
]);