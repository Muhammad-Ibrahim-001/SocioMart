// app/routes.tsx
import { createBrowserRouter, Navigate } from 'react-router';
import { LandingPage }        from './pages/LandingPage';
import { LoginPage }          from './pages/LoginPage';
import { SignupPage }         from './pages/SignupPage';
import { VendorSignupPage }   from './pages/VendorSignupPage';
import { UnauthorizedPage }   from './pages/UnauthorizedPage';
import { ResidentDashboard }  from './pages/resident-dashboard/ResidentDashboard';
import { ShopPage }           from './pages/shop/ShopPage';
import { CartPage }           from './pages/CartPage';
import { OrderTracking }      from './pages/OrderTracking';
import { VendorDashboard }    from './pages/vendor-dashboard/VendorDashboard';
import { AdminDashboard }     from './pages/admin-dashboard/AdminDashboard';
import { ProfilePage }        from './pages/ProfilePage';
import { VerifyEmailPage }     from './pages/VerifyEmailPage';
import { ProtectedRoute }     from './components/ProtectedRoute';
import { MainLayout }         from './components/MainLayout';



export const router = createBrowserRouter([
  // ── Public (Outside Layout) ────────────────────────────────
  { path: '/',               Component: LandingPage },
  { path: '/login',          Component: LoginPage },
  { path: '/signup',         Component: SignupPage },
  { path: '/vendor-signup',  Component: VendorSignupPage },
  { path: '/verify-email',   Component: VerifyEmailPage },
  { path: '/unauthorized',   Component: UnauthorizedPage },

  // ── Protected (Inside Layout) ──────────────────────────────
  {
    element: <MainLayout />,
    children: [
      // Resident only
      {
        path: '/dashboard',
        element: <ProtectedRoute allowedRoles={['resident']}><ResidentDashboard /></ProtectedRoute>,
      },
      {
        path: '/shop',
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: '/shop/',
        element: <Navigate to="/dashboard" replace />,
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
      {
        path: '/profile',
        element: <ProtectedRoute allowedRoles={['resident']}><ProfilePage /></ProtectedRoute>,
      },

      // Vendor only
      {
        path: '/vendor',
        element: <ProtectedRoute allowedRoles={['vendor']}><VendorDashboard /></ProtectedRoute>,
      },

      // Admin only
      {
        path: '/admin',
        element: <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>,
      },
    ]
  },
]);