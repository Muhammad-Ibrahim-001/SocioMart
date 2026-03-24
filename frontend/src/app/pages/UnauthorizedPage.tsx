// app/pages/UnauthorizedPage.tsx
import { Link } from 'react-router';
import { ShieldX } from 'lucide-react';

export function UnauthorizedPage() {
  const userRaw = localStorage.getItem('user');
  const user    = userRaw ? JSON.parse(userRaw) : null;
  const role    = user?.role_name || user?.role;

  // Redirect link based on their actual role
  const homeLink =
    role === 'admin'  ? '/admin'  :
    role === 'vendor' ? '/vendor' :
    '/dashboard';

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
        <div className="flex justify-center mb-4">
          <ShieldX className="w-16 h-16 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
        <p className="text-gray-500 mb-6">
          You don't have permission to view this page.
        </p>
        <Link
          to={homeLink}
          className="inline-block bg-teal-500 hover:bg-teal-600 text-white font-medium px-6 py-3 rounded-lg transition-colors"
        >
          Go to My Dashboard
        </Link>
      </div>
    </div>
  );
}