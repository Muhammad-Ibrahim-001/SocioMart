// app/components/MainLayout.tsx
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { ShoppingBag, ShoppingCart, LogOut, Search, Store, X } from 'lucide-react';
import { useAuth, logout } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import { getAssetUrl } from '../utils/apiClient';

export function MainLayout() {
  const { user, role } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const isResident = role === 'resident';
  const isDashboard = location.pathname === '/dashboard';
  const isShop = location.pathname.startsWith('/shop/');
  const showSearch = isResident && isDashboard && !isShop; // Only show global search on dashboard

  /**
   * Production-ready dashboard route resolver
   * Handles role-based navigation and fallback for guests/loading states
   */
  const getDashboardRoute = () => {
    if (!role) return '/';
    
    const dashboardMap: Record<string, string> = {
      resident: '/dashboard',
      vendor: '/vendor',
      admin: '/admin'
    };

    return dashboardMap[role.toLowerCase()] || '/';
  };

  const getInitials = (name: string) => {
    if (!name) return '??';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleSearchChange = (val: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set('search', val);
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
    window.dispatchEvent(new Event('popstate'));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar Container */}
      <div className="sticky top-0 z-50">
        <header className="h-16 bg-white border-b border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className="flex items-center justify-between h-full gap-4">
              
              {/* 1. BRANDING */}
              <Link to={getDashboardRoute()} className="flex flex-col flex-shrink-0 group">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-teal-500 rounded-lg group-hover:bg-teal-600 transition-colors">
                    <Store className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xl font-extrabold tracking-tight text-gray-900">
                    <span className="text-teal-500">Socio</span>Mart
                  </span>
                </div>
                <span className="hidden lg:block text-[10px] text-gray-400 font-medium ml-10 -mt-1 uppercase tracking-widest">
                  Your Society, Your Market
                </span>
              </Link>

              {/* 2. SEARCH BAR (Desktop) */}
              <div className="flex-1 max-w-xl hidden md:block">
                {showSearch && (
                  <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                    <input 
                      type="text"
                      placeholder="Search for shops or products..." 
                      className="w-full pl-11 pr-4 py-2.5 bg-gray-100 border-none rounded-full text-sm focus:ring-2 focus:ring-teal-500/20 focus:bg-white transition-all outline-none text-gray-700"
                      onChange={(e) => handleSearchChange(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* 3. RIGHT SIDE ACTIONS */}
              <div className="flex items-center gap-2 sm:gap-4">
                
                {/* Mobile Search Toggle */}
                {showSearch && (
                  <button 
                    onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                    className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                  >
                    {isMobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                  </button>
                )}

                {isResident && (
                  <>
                    <Link to="/order-tracking" className="hidden sm:block text-sm font-semibold text-gray-600 hover:text-teal-500 transition-colors">
                      My Orders
                    </Link>
                    
                    <Link to="/cart" className="relative group p-2 text-gray-500 hover:bg-teal-50 rounded-full transition-all">
                      <ShoppingCart className="w-6 h-6 group-hover:text-teal-500" />
                      {totalItems > 0 && (
                        <span className="absolute top-1 right-1 w-5 h-5 bg-teal-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm animate-in zoom-in">
                          {totalItems}
                        </span>
                      )}
                    </Link>
                  </>
                )}

                <div className="h-8 w-px bg-gray-100 hidden sm:block mx-1" />

                <div className="flex items-center gap-3">
                  <div className="hidden lg:flex flex-col items-end">
                    <span className="text-sm font-bold text-gray-800 leading-tight">
                      Hi, {user?.full_name?.split(' ')[0] || 'Guest'}
                    </span>
                    <span className="text-[9px] uppercase tracking-tighter text-teal-600 font-black">
                      {role}
                    </span>
                  </div>
                  
                  <Link to="/profile" className="flex-shrink-0 focus:outline-none">
                    <div className="w-9 h-9 bg-teal-500 text-white rounded-full flex items-center justify-center text-xs font-black shadow-inner ring-2 ring-white hover:ring-teal-100 transition-all cursor-pointer overflow-hidden">
                      {user?.profile_picture ? (
                        <img 
                          src={getAssetUrl(user.profile_picture)} 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getInitials(user?.full_name || '??')
                      )}
                    </div>
                  </Link>

                  <button 
                    onClick={logout}
                    title="Logout"
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all group relative"
                  >
                    <LogOut className="w-5 h-5" />
                    {/* Simple Tooltip on Hover */}
                    <span className="absolute top-full right-0 mt-2 px-2 py-1 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                      Logout
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* 4. MOBILE SEARCH DROPDOWN */}
        {showSearch && isMobileSearchOpen && (
          <div className="md:hidden bg-white border-b border-gray-100 p-4 animate-in slide-in-from-top duration-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text"
                autoFocus
                placeholder="Search..." 
                className="w-full pl-10 pr-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-teal-500/20 outline-none"
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
