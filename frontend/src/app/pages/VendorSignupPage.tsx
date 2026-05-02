// app/pages/VendorSignupPage.tsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Store, Mail, Lock, User, Tag, FileText, CheckCircle2, AlertCircle, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input }  from '../components/ui/input';
import { apiClient } from '../utils/apiClient';

const CATEGORIES = [
  'Groceries', 'Bakery', 'Dairy', 'Pharmacy', 'General Store',
  'Stationery', 'Fruits & Vegetables', 'Meat & Poultry',
  'Beverages', 'Snacks', 'Other',
];

export function VendorSignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name:        '',
    email:            '',
    password:         '',
    confirm_password: '',
    shop_name:        '',
    shop_category:    '',
    description:      '',
  });

  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient('/auth/vendor-signup', {
        method:  'POST',
        body:    JSON.stringify(formData),
      });

      if (!response.success) {
        const msg = response.errors ? response.errors.join(' ') : response.message;
        setError(msg || 'Signup failed');
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/login?message=pending_approval');
      }, 5000);

    } catch (err) {
      setError('Could not connect to server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 text-center border border-teal-50 animate-in zoom-in duration-500">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-teal-500" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Application Received!</h1>
          <p className="text-gray-500 font-medium mb-8 leading-relaxed">
            Your vendor application has been submitted successfully. Our admin team will review it shortly. You'll be able to log in once approved.
          </p>
          <Link to="/login">
            <Button variant="ghost" className="text-teal-600 font-black hover:bg-teal-50 rounded-xl">
              Return to Login
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center space-x-2 mb-8 group">
          <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center group-hover:bg-teal-600 transition-colors shadow-lg shadow-teal-100">
            <Store className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-black text-gray-900 tracking-tight">SocioMart</span>
        </Link>

        <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
          <div className="mb-10">
            <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Register Your Shop</h1>
            <p className="text-gray-500 font-medium">Start selling to your society residents today</p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-semibold flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <form className="space-y-8" onSubmit={handleSubmit}>
            
            {/* Personal Section */}
            <div className="space-y-5">
              <h2 className="text-xs font-black uppercase tracking-widest text-teal-600 border-b border-teal-50 pb-2">Business Owner Info</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                    <Input type="text" name="full_name" placeholder="Owner Name"
                      className="pl-11 h-12 rounded-xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                      value={formData.full_name} onChange={handleChange} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                    <Input type="email" name="email" placeholder="owner@email.com"
                      className="pl-11 h-12 rounded-xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                      value={formData.email} onChange={handleChange} required />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                    <Input type="password" name="password" placeholder="••••••••"
                      className="pl-11 h-12 rounded-xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                      value={formData.password} onChange={handleChange} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Confirm Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                    <Input type="password" name="confirm_password" placeholder="••••••••"
                      className="pl-11 h-12 rounded-xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                      value={formData.confirm_password} onChange={handleChange} required />
                  </div>
                </div>
              </div>
            </div>

            {/* Shop Section */}
            <div className="space-y-5">
              <h2 className="text-xs font-black uppercase tracking-widest text-teal-600 border-b border-teal-50 pb-2">Shop Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Shop Name</label>
                  <div className="relative group">
                    <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                    <Input type="text" name="shop_name" placeholder="e.g. Society Greens"
                      className="pl-11 h-12 rounded-xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                      value={formData.shop_name} onChange={handleChange} required />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Category</label>
                  <div className="relative group">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors pointer-events-none" />
                    <select
                      name="shop_category"
                      value={formData.shop_category}
                      onChange={handleChange}
                      required
                      className="w-full pl-11 pr-4 py-2 h-12 rounded-xl bg-gray-50 border-gray-100 text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:bg-white transition-all font-medium appearance-none"
                    >
                      <option value="">Select category</option>
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Business Description</label>
                <div className="relative group">
                  <FileText className="absolute left-4 top-4 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                  <textarea
                    name="description"
                    placeholder="Briefly describe what you sell to society residents..."
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-2 focus:ring-teal-500/20 transition-all font-medium outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-start bg-gray-50 p-4 rounded-2xl">
              <input type="checkbox" required
                className="mt-1 w-4 h-4 rounded border-gray-300 text-teal-500 focus:ring-teal-500/20" />
              <span className="ml-3 text-xs font-bold text-gray-500 leading-relaxed">
                I agree to the <span className="text-teal-600">Merchant Terms</span> and confirm that my business operates within the local society guidelines.
              </span>
            </div>

            <Button type="submit" disabled={loading}
              className="w-full h-16 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl shadow-xl shadow-teal-100 hover:shadow-teal-200 transition-all font-black text-lg flex items-center justify-center gap-2">
              {loading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Submit Application <ChevronRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-10 pt-8 border-t border-gray-50 text-center space-y-4">
            <p className="text-gray-500 font-medium">
              Already have an account?{' '}
              <Link to="/login" className="text-teal-600 hover:text-teal-700 font-bold decoration-2 underline-offset-4 hover:underline transition-all">
                Sign in
              </Link>
            </p>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
              Are you a resident? <Link to="/signup" className="text-teal-500 hover:underline">Resident Signup</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}