// app/pages/LoginPage.tsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Store, Mail, Lock } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input }  from '../components/ui/input';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../utils/apiClient';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error,    setError]    = useState('');
  const [info,     setInfo]     = useState('');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    const params  = new URLSearchParams(window.location.search);
    const message = params.get('message');
    const errParam = params.get('error');
    const token = params.get('token');
    const userStr = params.get('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));
        login(token, user);
        
        // Redirect based on role
        const role = (user.role_name || user.role || '').toLowerCase();
        if      (role === 'admin')    navigate('/admin');
        else if (role === 'vendor')   navigate('/vendor');
        else                          navigate('/dashboard');
        return;
      } catch (e) {
        console.error('OAuth Parse Error:', e);
        setError('Failed to log in with Google. Please try again.');
      }
    }

    if (message === 'verified') {
      setInfo('✅ Email verified! You can now log in.');
    } else if (message === 'check-email') {
      setInfo('✉️ Please check your email and verify your account before logging in.');
    } else if (message === 'pending_approval') {
      setInfo('⏳ Your vendor application is pending approval. You will be able to log in once an admin approves it.');
    } else if (message === 'already_verified') {
      setInfo('Your email is already verified. Please log in.');
    } else if (errParam === 'token_expired') {
      setError('Your verification link has expired. Please sign up again.');
    } else if (errParam === 'invalid_token') {
      setError('Invalid verification link.');
    } else if (errParam === 'google_failed') {
      setError('Google sign-in failed. Please try again.');
    } else if (errParam === 'not_found') {
      setError('Account not found. Please sign up with this email first.');
    } else if (errParam === 'blocked') {
      setError('Your account has been blocked. Contact admin.');
    }
  }, [navigate, login]);

  function handleGoogleLogin() {
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google`;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      // Use the centralized apiClient for consistency
      const response = await apiClient<{ token: string, user: any }>('/auth/login', {
        method:  'POST',
        body:    JSON.stringify(formData),
      });

      if (!response.success) {
        setError(response.message || 'Login failed.');
        return;
      }

      // Use Context login to update state globally
      login(response.token, response.user);

      // Redirect based on role
      const role = (response.user.role_name || response.user.role || '').toLowerCase();
      if      (role === 'admin')    navigate('/admin');
      else if (role === 'vendor')   navigate('/vendor');
      else                          navigate('/dashboard');

    } catch (err) {
      setError('Could not connect to server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <Link to="/" className="flex items-center justify-center space-x-2 mb-8 group">
          <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center group-hover:bg-teal-600 transition-colors shadow-lg shadow-teal-100">
            <Store className="w-7 h-7 text-white" />
          </div>
          <span className="text-2xl font-black text-gray-900 tracking-tight">SocioMart</span>
        </Link>

        <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
          <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Welcome back</h1>
          <p className="text-gray-500 font-medium mb-8">Sign in to your society portal</p>

          {info && (
            <div className="mb-6 p-4 bg-teal-50 border border-teal-100 text-teal-700 rounded-2xl text-sm font-semibold animate-in fade-in slide-in-from-top-2">
              {info}
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-semibold animate-in fade-in slide-in-from-top-2">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <Input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <Input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  className="pl-12 h-14 rounded-2xl bg-gray-50 border-gray-100 focus:bg-white focus:ring-teal-500/20 transition-all font-medium"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-14 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl shadow-xl shadow-teal-100 hover:shadow-teal-200 transition-all font-black text-lg"
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : 'Sign In'}
            </Button>
          </form>

          <div className="mt-8">
            <div className="relative flex items-center mb-8">
              <div className="flex-grow border-t border-gray-100"></div>
              <span className="flex-shrink mx-4 text-gray-400 text-xs font-black uppercase tracking-widest">Or login with</span>
              <div className="flex-grow border-t border-gray-100"></div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full h-14 bg-white border border-gray-200 rounded-2xl flex items-center justify-center space-x-3 text-gray-700 font-bold hover:bg-gray-50 hover:border-gray-300 hover:shadow-md active:scale-[0.98] transition-all duration-200 group"
            >
              <div className="w-6 h-6 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              </div>
              <span className="text-gray-600 group-hover:text-gray-900 transition-colors">Continue with Google</span>
            </button>
          </div>

          <div className="mt-10 pt-8 border-t border-gray-50 text-center">
            <p className="text-gray-500 font-medium">
              Don't have an account?{' '}
              <Link to="/signup" className="text-teal-600 hover:text-teal-700 font-bold decoration-2 underline-offset-4 hover:underline transition-all">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}