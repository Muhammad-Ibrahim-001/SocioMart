// app/pages/VendorSignupPage.tsx
import { useState } from 'react';
import { Link } from 'react-router';
import { Store, Mail, Lock, User, Tag, FileText, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input }  from '../components/ui/input';

const CATEGORIES = [
  'Groceries',
  'Bakery',
  'Dairy',
  'Pharmacy',
  'General Store',
  'Stationery',
  'Fruits & Vegetables',
  'Meat & Poultry',
  'Beverages',
  'Snacks',
  'Other',
];

export function VendorSignupPage() {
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
    setLoading(true);

    try {
      const res  = await fetch('http://localhost:5000/api/auth/vendor-signup', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data.errors ? data.errors.join(' ') : data.message;
        setError(msg);
        return;
      }

      setSuccess(true);

    } catch {
      setError('Could not connect to server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  // ── Success screen ───────────────────────────────────────
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle className="w-16 h-16 text-teal-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h1>
          <p className="text-gray-600 mb-2">
            We sent a verification link to <strong>{formData.email}</strong>
          </p>
          <p className="text-gray-500 text-sm mb-2">
            1. Click the link in your email to verify your account.
          </p>
          <p className="text-gray-500 text-sm mb-6">
            2. After verification, your application will be reviewed by the admin. You'll be able to log in once approved.
          </p>
          <Link to="/login" className="text-teal-600 hover:text-teal-700 font-medium text-sm">
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  // ── Signup form ──────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center space-x-2 mb-8">
          <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center">
            <Store className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-semibold text-gray-900">SocioMart</span>
        </Link>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Register Your Shop</h1>
          <p className="text-gray-600 mb-8">Join SocioMart as a vendor</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>

            {/* ── Personal Info ── */}
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Personal Info</p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input type="text" name="full_name" placeholder="John Doe"
                  className="pl-10" value={formData.full_name} onChange={handleChange} required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input type="email" name="email" placeholder="you@example.com"
                  className="pl-10" value={formData.email} onChange={handleChange} required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input type="password" name="password" placeholder="••••••••"
                  className="pl-10" value={formData.password} onChange={handleChange} required />
              </div>
              <p className="text-xs text-gray-400 mt-1">Min 8 chars · uppercase · lowercase · number · special character</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input type="password" name="confirm_password" placeholder="••••••••"
                  className="pl-10" value={formData.confirm_password} onChange={handleChange} required />
              </div>
            </div>

            {/* ── Shop Info ── */}
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide pt-2">Shop Info</p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Shop Name</label>
              <div className="relative">
                <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input type="text" name="shop_name" placeholder="e.g. Green Grocery Store"
                  className="pl-10" value={formData.shop_name} onChange={handleChange} required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                <select
                  name="shop_category"
                  value={formData.shop_category}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 appearance-none"
                >
                  <option value="">Select a category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <textarea
                  name="description"
                  placeholder="Tell residents about your shop..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                />
              </div>
            </div>

            <div className="flex items-start">
              <input type="checkbox" required
                className="mt-1 rounded border-gray-300 text-teal-500 focus:ring-teal-500" />
              <span className="ml-2 text-sm text-gray-600">
                I agree to the Terms of Service and confirm I operate within the society
              </span>
            </div>

            <Button type="submit" disabled={loading}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white py-6">
              {loading ? 'Submitting Application...' : 'Submit Application'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-teal-600 hover:text-teal-700 font-medium">
                Sign in
              </Link>
            </p>
            <p className="text-gray-600 mt-2">
              Signing up as a resident?{' '}
              <Link to="/signup" className="text-teal-600 hover:text-teal-700 font-medium">
                Resident signup
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}