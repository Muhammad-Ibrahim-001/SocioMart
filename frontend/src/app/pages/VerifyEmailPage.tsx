// app/pages/VerifyEmailPage.tsx
import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { apiClient } from '../utils/apiClient';

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your account...');
  const verificationStarted = useRef(false);

  useEffect(() => {
    async function verify() {
      if (!token || verificationStarted.current) return;
      verificationStarted.current = true;

      try {
        const response = await apiClient('/auth/verify-email?token=' + token, {
          method: 'GET'
        });

        if (response.success) {
          setStatus('success');
          setMessage('Email verified successfully! Redirecting to login...');
          setTimeout(() => {
            navigate('/login?message=verified');
          }, 3000);
        } else {
          // If the token is already gone, it might be because a previous 
          // attempt (like React StrictMode) already succeeded.
          setStatus('error');
          setMessage(response.message || 'Verification failed.');
        }
      } catch (err) {
        setStatus('error');
        setMessage('Could not connect to the server.');
      }
    }

    verify();
  }, [token, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 text-center border border-teal-50 animate-in zoom-in duration-500">
        {status === 'loading' && (
          <>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-teal-500 animate-spin" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mb-2">Verifying...</h1>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-12 h-12 text-teal-500" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mb-2">Success!</h1>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center">
                <AlertCircle className="w-12 h-12 text-red-500" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mb-2">Oops!</h1>
          </>
        )}

        <p className="text-gray-500 font-medium leading-relaxed">
          {message}
        </p>

        {status === 'error' && (
          <button 
            onClick={() => navigate('/login')}
            className="mt-8 text-teal-600 font-bold hover:underline"
          >
            Go to Login
          </button>
        )}
      </div>
    </div>
  );
}
