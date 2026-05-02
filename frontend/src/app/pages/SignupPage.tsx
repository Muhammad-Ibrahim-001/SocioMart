// app/pages/SignupPage.tsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Store, Mail, Lock, User, Home, CheckCircle2, AlertCircle, Phone } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { apiClient } from '../utils/apiClient';
import { COUNTRY_CODES } from '../data/countryCodes';

export function SignupPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    full_name:        '',
    email:            '',
    country_code:     '+92',
    phone_number:     '',
    flat_number:      '',
    password:         '',
    confirm_password: '',
  });

  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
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
      const { country_code, ...rest } = formData;
      const submissionData = {
        ...rest,
        phone_number: `${country_code}${formData.phone_number}`
      };

      const response = await apiClient('/auth/signup', {
        method:  'POST',
        body:    JSON.stringify(submissionData),
      });

      if (!response.success) {
        const msg = response.errors ? response.errors.join(' ') : response.message;
        setError(msg || 'Signup failed');
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/login?message=check-email');
      }, 5000); // 5 seconds to let them read the verification info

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
              <Mail className="w-12 h-12 text-teal-500" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Check Your Email!</h1>
          <p className="text-gray-500 font-medium mb-8 leading-relaxed">
            We've sent a verification link to <span className="text-teal-600 font-bold">{formData.email}</span>. 
            Please verify your account to start shopping.
          </p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-teal-500 h-full animate-progress duration-[5000ms]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md my-8">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center space-x-2 mb-8 group">
          <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center group-hover:bg-teal-600 transition-colors shadow-lg shadow-teal-100">
            <Store className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-black text-gray-900 tracking-tight">SocioMart</span>
        </Link>

        <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
          <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Create Account</h1>
          <p className="text-gray-500 font-medium mb-8">Join your housing society marketplace</p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-semibold flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <Input type="text" name="full_name" placeholder="John Doe"
                  className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                  value={formData.full_name} onChange={handleChange} required />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <Input type="email" name="email" placeholder="you@example.com"
                  className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                  value={formData.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Flat / House Number</label>
              <div className="relative group">
                <Home className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <Input type="text" name="flat_number" placeholder="Flat 301, Tower A"
                  className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                  value={formData.flat_number} onChange={handleChange} required />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
              <div className="flex gap-3">
                <div className="relative w-32 flex-shrink-0">
                  <select 
                    name="country_code"
                    value={formData.country_code}
                    onChange={handleChange}
                    className="w-full h-14 pl-4 pr-8 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-bold text-gray-700 outline-none border appearance-none cursor-pointer"
                  >
                    {COUNTRY_CODES.map(c => (
                      <option key={`${c.code}-${c.name}`} value={c.code}>
                        {c.flag} {c.code}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                  </div>
                </div>
                <div className="relative flex-1 group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                  <Input type="tel" name="phone_number" placeholder="300 1234567"
                    className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                    value={formData.phone_number} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                  <Input type="password" name="password" placeholder="••••••••"
                    className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                    value={formData.password} onChange={handleChange} required />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Confirm</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                  <Input type="password" name="confirm_password" placeholder="••••••••"
                    className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium" 
                    value={formData.confirm_password} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider text-center pt-2">
              Requires 8+ characters · Uppercase · Special char
            </p>

            <Button type="submit" disabled={loading}
              className="w-full h-14 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl shadow-xl shadow-teal-100 hover:shadow-teal-200 transition-all font-black text-lg mt-4">
              {loading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : 'Create Account'}
            </Button>
          </form>

          <div className="mt-10 pt-8 border-t border-gray-50 text-center">
            <p className="text-gray-500 font-medium">
              Already have an account?{' '}
              <Link to="/login" className="text-teal-600 hover:text-teal-700 font-bold decoration-2 underline-offset-4 hover:underline transition-all">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}