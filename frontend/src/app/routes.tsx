// app/routes.tsx  — Iteration 1: Auth & Vendor Approval
import { createBrowserRouter } from 'react-router';
import { LandingPage }       from './pages/LandingPage';
import { LoginPage }         from './pages/LoginPage';
import { SignupPage }        from './pages/SignupPage';
import { VendorSignupPage }  from './pages/VendorSignupPage';
import { AuthCallback }      from './pages/AuthCallback';
import { UnauthorizedPage }  from './pages/UnauthorizedPage';
import { AdminDashboard }    from './pages/AdminDashboard';
import { ProtectedRoute }    from './components/ProtectedRoute';

// ── Iteration 1 Placeholder dashboards ──────────────────────
function ResidentHome() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return (
    <div className="min-h-screen bg-teal-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-10 text-center max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome, {user.full_name}! 🎉</h1>
        <p className="text-gray-600 mb-4">You are logged in as a <strong>Resident</strong>.</p>
        <p className="text-sm text-teal-600">Shop browsing &amp; ordering coming in Iteration 2.</p>
        <button
          onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
          className="mt-6 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
        >Logout</button>
      </div>
    </div>
  );
}

function VendorHome() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return (
    <div className="min-h-screen bg-teal-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-10 text-center max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome, {user.full_name}! 🏪</h1>
        <p className="text-gray-600 mb-4">Your shop has been <strong>approved</strong> and you are logged in as a <strong>Vendor</strong>.</p>
        <p className="text-sm text-teal-600">Product management &amp; order dashboard coming in Iteration 2.</p>
        <button
          onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
          className="mt-6 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
        >Logout</button>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  // ── Public ──────────────────────────────────────────────
  { path: '/',              Component: LandingPage },
  { path: '/login',         Component: LoginPage },
  { path: '/signup',        Component: SignupPage },
  { path: '/vendor-signup', Component: VendorSignupPage },
  { path: '/auth/callback', Component: AuthCallback },
  { path: '/unauthorized',  Component: UnauthorizedPage },

  // ── Resident (Iteration 1: placeholder) ─────────────────
  {
    path: '/dashboard',
    element: <ProtectedRoute allowedRoles={['resident']}><ResidentHome /></ProtectedRoute>,
  },

  // ── Vendor (Iteration 1: placeholder) ───────────────────
  {
    path: '/vendor',
    element: <ProtectedRoute allowedRoles={['vendor']}><VendorHome /></ProtectedRoute>,
  },

  // ── Admin (Iteration 1: full vendor approval) ────────────
  {
    path: '/admin',
    element: <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>,
  },
]);
