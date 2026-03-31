// app/pages/AdminDashboard.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  LayoutDashboard, Users, Store, ShoppingBag,
  CheckCircle, XCircle, LogOut, ShieldAlert
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge }  from '../components/ui/badge';

type Tab = 'dashboard' | 'users' | 'vendors' | 'approvals';

// ── API helper ────────────────────────────────────────────────
async function api(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  const res   = await fetch(`http://localhost:5000/api/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...((options.headers as object) || {}),
    },
  });
  return res.json();
}

export function AdminDashboard() {
  const navigate    = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  // Data state
  const [stats,          setStats]          = useState<any>(null);
  const [users,          setUsers]          = useState<any[]>([]);
  const [vendors,        setVendors]        = useState<any[]>([]);
  const [pendingVendors, setPendingVendors] = useState<any[]>([]);
  const [loading,        setLoading]        = useState(false);
  const [message,        setMessage]        = useState('');

  // Load data when tab changes
  useEffect(() => {
    if (activeTab === 'dashboard') loadStats();
    if (activeTab === 'users')     loadUsers();
    if (activeTab === 'vendors')   loadVendors();
    if (activeTab === 'approvals') loadPendingVendors();
  }, [activeTab]);

  async function loadStats() {
    setLoading(true);
    const data = await api('/stats');
    if (data.success) setStats(data.stats);
    setLoading(false);
  }

  async function loadUsers() {
    setLoading(true);
    const data = await api('/users');
    if (data.success) setUsers(data.users);
    setLoading(false);
  }

  async function loadVendors() {
    setLoading(true);
    const data = await api('/vendors');
    if (data.success) setVendors(data.vendors);
    setLoading(false);
  }

  async function loadPendingVendors() {
    setLoading(true);
    const data = await api('/vendors/pending');
    if (data.success) setPendingVendors(data.vendors);
    setLoading(false);
  }

  async function handleBlockUser(user_id: number, block: boolean) {
    const data = await api(`/users/${user_id}/block`, {
      method: 'PATCH',
      body: JSON.stringify({ block }),
    });
    setMessage(data.message);
    loadUsers();
    setTimeout(() => setMessage(''), 3000);
  }

  async function handleVendorAction(vendor_id: number, action: 'approve' | 'reject') {
    const data = await api(`/vendors/${vendor_id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
    setMessage(data.message);
    loadPendingVendors();
    loadStats();
    setTimeout(() => setMessage(''), 3000);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
        <div className="p-6 flex-1">
          <div className="flex items-center space-x-2 mb-8">
            <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">SocioMart</h1>
              <p className="text-xs text-gray-500">Admin Portal</p>
            </div>
          </div>

          <nav className="space-y-1">
            {([
              { id: 'dashboard', label: 'Dashboard',   icon: LayoutDashboard },
              { id: 'users',     label: 'Users',       icon: Users },
              { id: 'vendors',   label: 'Vendors',     icon: Store },
              { id: 'approvals', label: 'Approvals',   icon: CheckCircle },
            ] as { id: Tab; label: string; icon: any }[]).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === id ? 'bg-teal-50 text-teal-600' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
                {id === 'approvals' && pendingVendors.length > 0 && (
                  <Badge className="ml-auto bg-red-500 text-white text-xs">
                    {pendingVendors.length}
                  </Badge>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Logout */}
        <div className="p-6 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">

        {/* Toast message */}
        {message && (
          <div className="mb-4 p-3 bg-teal-50 border border-teal-200 text-teal-700 rounded-lg text-sm">
            {message}
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center h-32">
            <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* ── Dashboard Tab ── */}
        {!loading && activeTab === 'dashboard' && stats && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard label="Total Residents"   value={stats.totalResidents}   icon={<Users className="w-8 h-8 text-blue-500" />}   />
              <StatCard label="Active Vendors"    value={stats.totalVendors}     icon={<Store className="w-8 h-8 text-teal-500" />}   />
              <StatCard label="Total Orders"      value={stats.totalOrders}      icon={<ShoppingBag className="w-8 h-8 text-purple-500" />} />
              <StatCard label="Pending Approvals" value={stats.pendingApprovals} icon={<CheckCircle className="w-8 h-8 text-orange-500" />} />
            </div>
          </div>
        )}

        {/* ── Users Tab ── */}
        {!loading && activeTab === 'users' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">User Management</h1>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Flat</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.user_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{user.full_name}</td>
                      <td className="px-6 py-4 text-gray-600">{user.email}</td>
                      <td className="px-6 py-4 text-gray-600">{user.flat_number || '—'}</td>
                      <td className="px-6 py-4">
                        <Badge className={
                          user.is_blocked ? 'bg-red-100 text-red-700' :
                          user.is_active  ? 'bg-green-100 text-green-700' :
                          'bg-yellow-100 text-yellow-700'
                        }>
                          {user.is_blocked ? 'Blocked' : user.is_active ? 'Active' : 'Unverified'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {user.is_blocked ? (
                          <Button size="sm" onClick={() => handleBlockUser(user.user_id, false)}
                            className="bg-green-500 hover:bg-green-600 text-white">
                            Unblock
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => handleBlockUser(user.user_id, true)}
                            className="text-red-600 hover:bg-red-50">
                            <ShieldAlert className="w-4 h-4 mr-1" /> Block
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Vendors Tab ── */}
        {!loading && activeTab === 'vendors' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Vendor Management</h1>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Shop</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Owner</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {vendors.map((v) => (
                    <tr key={v.vendor_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{v.shop_name}</td>
                      <td className="px-6 py-4 text-gray-600">{v.owner_name}</td>
                      <td className="px-6 py-4"><Badge className="bg-gray-100 text-gray-700">{v.shop_category}</Badge></td>
                      <td className="px-6 py-4">
                        <Badge className={
                          v.approval_status === 'approved' ? 'bg-green-100 text-green-700' :
                          v.approval_status === 'pending'  ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }>
                          {v.approval_status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                  {vendors.length === 0 && (
                    <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-400">No vendors found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Approvals Tab ── */}
        {!loading && activeTab === 'approvals' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Vendor Approvals</h1>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Shop Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Owner</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Applied</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {pendingVendors.map((v) => (
                    <tr key={v.vendor_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{v.shop_name}</td>
                      <td className="px-6 py-4 text-gray-600">{v.owner_name}</td>
                      <td className="px-6 py-4"><Badge className="bg-gray-100 text-gray-700">{v.shop_category}</Badge></td>
                      <td className="px-6 py-4 text-gray-600">
                        {new Date(v.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <Button size="sm" onClick={() => handleVendorAction(v.vendor_id, 'approve')}
                            className="bg-green-500 hover:bg-green-600 text-white">
                            <CheckCircle className="w-4 h-4 mr-1" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleVendorAction(v.vendor_id, 'reject')}
                            className="text-red-600 hover:bg-red-50">
                            <XCircle className="w-4 h-4 mr-1" /> Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {pendingVendors.length === 0 && (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No pending applications.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ── Stat Card component ───────────────────────────────────────
function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-600">{label}</h3>
        {icon}
      </div>
      <p className="text-3xl font-bold text-gray-900">{value ?? '—'}</p>
    </div>
  );
}