// app/pages/AdminDashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, Store, ShoppingBag,
  CheckCircle, XCircle, ShieldAlert
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge }  from '../../components/ui/badge';
import { apiClient } from '../../utils/apiClient';

type Tab = 'dashboard' | 'users' | 'vendors' | 'approvals';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  // Data state
  const [stats,          setStats]          = useState<any>(null);
  const [users,          setUsers]          = useState<any[]>([]);
  const [vendors,        setVendors]        = useState<any[]>([]);
  const [pendingVendors, setPendingVendors] = useState<any[]>([]);
  const [loading,        setLoading]        = useState(false);
  const [message,        setMessage]        = useState('');

  useEffect(() => {
    if (activeTab === 'dashboard') loadStats();
    if (activeTab === 'users')     loadUsers();
    if (activeTab === 'vendors')   loadVendors();
    if (activeTab === 'approvals') loadPendingVendors();
  }, [activeTab]);

  async function loadStats() {
    setLoading(true);
    const data = await apiClient<{ stats: any }>('/admin/stats');
    if (data.success) setStats(data.stats);
    setLoading(false);
  }

  async function loadUsers() {
    setLoading(true);
    const data = await apiClient<{ users: any[] }>('/admin/users');
    if (data.success) setUsers(data.users);
    setLoading(false);
  }

  async function loadVendors() {
    setLoading(true);
    const data = await apiClient<{ vendors: any[] }>('/admin/vendors');
    if (data.success) setVendors(data.vendors);
    setLoading(false);
  }

  async function loadPendingVendors() {
    setLoading(true);
    const data = await apiClient<{ vendors: any[] }>('/admin/vendors/pending');
    if (data.success) setPendingVendors(data.vendors);
    setLoading(false);
  }

  async function handleBlockUser(user_id: number, block: boolean) {
    const data = await apiClient(`/admin/users/${user_id}/block`, {
      method: 'PATCH',
      body: JSON.stringify({ block }),
    });
    setMessage(data.message || 'Action completed');
    loadUsers();
    setTimeout(() => setMessage(''), 3000);
  }

  async function handleVendorAction(vendor_id: number, action: 'approve' | 'reject') {
    const data = await apiClient(`/admin/vendors/${vendor_id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
    setMessage(data.message || 'Action completed');
    loadPendingVendors();
    loadStats();
    setTimeout(() => setMessage(''), 3000);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 min-h-screen flex flex-col sticky top-16 h-[calc(100vh-64px)]">
        <div className="p-6 flex-1">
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
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === id ? 'bg-teal-500 text-white shadow-lg shadow-teal-100' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                <Icon className={`w-5 h-5 ${activeTab === id ? 'text-white' : 'text-gray-400'}`} />
                <span className="font-bold">{label}</span>
                {id === 'approvals' && pendingVendors.length > 0 && (
                  <Badge className={`ml-auto border-none ${activeTab === id ? 'bg-white text-teal-500' : 'bg-red-500 text-white'}`}>
                    {pendingVendors.length}
                  </Badge>
                )}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {message && (
          <div className="mb-6 p-4 bg-teal-50 border border-teal-100 text-teal-700 rounded-2xl text-sm font-bold animate-in fade-in slide-in-from-top-2">
            {message}
          </div>
        )}

        {loading && !stats && users.length === 0 && (
          <div className="flex justify-center items-center h-64">
            <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* ── Dashboard Tab ── */}
        {activeTab === 'dashboard' && stats && (
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">Admin Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard label="Total Residents"   value={stats.totalResidents}   icon={<Users className="w-8 h-8 text-blue-500" />}   />
              <StatCard label="Active Vendors"    value={stats.totalVendors}     icon={<Store className="w-8 h-8 text-teal-500" />}   />
              <StatCard label="Total Orders"      value={stats.totalOrders}      icon={<ShoppingBag className="w-8 h-8 text-purple-500" />} />
              <StatCard label="Pending Approvals" value={stats.pendingApprovals} icon={<CheckCircle className="w-8 h-8 text-orange-500" />} />
            </div>
          </div>
        )}

        {/* ── Users Tab ── */}
        {activeTab === 'users' && (
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">User Management</h1>
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Flat</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map((u) => (
                    <tr key={u.user_id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">{u.full_name}</td>
                      <td className="px-6 py-4 text-gray-500 font-medium">{u.email}</td>
                      <td className="px-6 py-4 text-gray-500 font-medium">{u.flat_number || '—'}</td>
                      <td className="px-6 py-4">
                        <Badge className={`border-none ${
                          u.is_blocked ? 'bg-red-100 text-red-700' :
                          u.is_active  ? 'bg-green-100 text-green-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {u.is_blocked ? 'Blocked' : u.is_active ? 'Active' : 'Unverified'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {u.is_blocked ? (
                          <Button size="sm" onClick={() => handleBlockUser(u.user_id, false)}
                            className="bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold">
                            Unblock
                          </Button>
                        ) : (
                          <Button size="sm" variant="ghost" onClick={() => handleBlockUser(u.user_id, true)}
                            className="text-red-500 hover:bg-red-50 rounded-xl font-bold">
                            <ShieldAlert className="w-4 h-4 mr-2" /> Block
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Vendors Tab ── */}
        {activeTab === 'vendors' && (
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">Active Vendors</h1>
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Shop Name</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Owner</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Category</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Products</th>
                    <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {vendors.map((v) => (
                    <tr key={v.vendor_id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">{v.shop_name}</td>
                      <td className="px-6 py-4 text-gray-500 font-medium">{v.full_name}</td>
                      <td className="px-6 py-4">
                        <Badge className="bg-teal-50 text-teal-700 border-none font-bold">{v.shop_category}</Badge>
                      </td>
                      <td className="px-6 py-4 text-gray-500 font-black">{v.product_count}</td>
                      <td className="px-6 py-4">
                        <Badge className="bg-green-100 text-green-700 border-none">Approved</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Approvals Tab ── */}
        {activeTab === 'approvals' && (
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">Pending Approvals</h1>
            {pendingVendors.length === 0 ? (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-20 text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-gray-200" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">All caught up!</h2>
                <p className="text-gray-500">There are no pending vendor applications to review.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {pendingVendors.map((v) => (
                  <div key={v.vendor_id} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 hover:shadow-lg transition-all">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-black text-gray-900 mb-1">{v.shop_name}</h3>
                        <p className="text-sm text-gray-500 font-medium">{v.full_name} · {v.email}</p>
                      </div>
                      <Badge className="bg-orange-50 text-orange-600 border-none font-bold">Pending Review</Badge>
                    </div>
                    <div className="space-y-4 mb-8">
                      <div className="flex gap-4">
                        <span className="text-xs font-black uppercase tracking-widest text-gray-400">Category:</span>
                        <span className="text-xs font-bold text-gray-900">{v.shop_category}</span>
                      </div>
                      <div className="flex gap-4">
                        <span className="text-xs font-black uppercase tracking-widest text-gray-400">Description:</span>
                        <p className="text-xs text-gray-600 leading-relaxed italic">"{v.description || 'No description provided'}"</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Button onClick={() => handleVendorAction(v.vendor_id, 'reject')} variant="ghost"
                        className="rounded-xl font-bold text-red-500 hover:bg-red-50 py-6">
                        Reject
                      </Button>
                      <Button onClick={() => handleVendorAction(v.vendor_id, 'approve')}
                        className="bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-bold py-6 shadow-lg shadow-teal-100">
                        Approve Shop
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-3xl shadow-sm p-8 border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">{label}</h3>
        <div className="p-3 bg-gray-50 rounded-2xl">{icon}</div>
      </div>
      <p className="text-4xl font-black text-gray-900 tracking-tight">{value ?? '—'}</p>
    </div>
  );
}