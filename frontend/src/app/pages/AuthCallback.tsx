// app/pages/AuthCallback.tsx
// Google OAuth redirects here after login: /auth/callback?token=xxx
import { useEffect } from 'react';
import { useNavigate } from 'react-router';

export function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token  = params.get('token');
    const error  = params.get('error');

    if (error) {
      navigate(`/login?error=${error}`);
      return;
    }

    if (token) {
      // Decode JWT payload to get user info (no verification needed, backend already verified)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify({
          user_id:   payload.user_id,
          email:     payload.email,
          role_name: payload.role,
        }));
        navigate('/dashboard');
      } catch {
        navigate('/login?error=invalid_token');
      }
    } else {
      navigate('/login?error=google_failed');
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 to-white">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Signing you in...</p>
      </div>
    </div>
  );
}