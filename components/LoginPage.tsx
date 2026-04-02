'use client';

import React, { useState } from 'react';
import { auth } from '@/lib/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  browserPopupRedirectResolver 
} from 'firebase/auth';
import { LogIn, ShieldCheck, Zap, BarChart3 } from 'lucide-react';
import Image from 'next/image';
import { useLanguage } from '@/lib/LanguageContext';

export function LoginPage() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      // Add custom parameters to help with the popup issue
      provider.setCustomParameters({ prompt: 'select_account' });
      
      await signInWithPopup(auth, provider, browserPopupRedirectResolver);
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('The login popup was closed before finishing. Please try again.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        setError('Login was cancelled. Please try again.');
      } else if (err.message?.includes('INTERNAL ASSERTION FAILED')) {
        setError('A temporary connection error occurred. Please refresh the page and try again.');
      } else {
        setError(err.message || 'An unexpected error occurred during login.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#003380] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      </div>

      <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10">
        {/* Left Side - Branding/Features */}
        <div className="bg-[#003380] p-12 text-white md:w-1/2 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <div className="w-5 h-5 bg-white rounded-sm rotate-45" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Vortex CRM Pro</h1>
          </div>

          <div className="space-y-8 py-12">
            <h2 className="text-4xl font-bold leading-tight">Accelerate your sales cycle.</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold">Real-time Pipeline</h3>
                  <p className="text-white/60 text-sm">Track deals across stages with our intuitive Kanban board.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold">Advanced Analytics</h3>
                  <p className="text-white/60 text-sm">Gain insights into your performance with interactive dashboards.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold">Secure & Reliable</h3>
                  <p className="text-white/60 text-sm">Your data is protected with enterprise-grade security.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-white/40 text-xs">© 2026 Vortex CRM Pro. All rights reserved.</p>
        </div>

        {/* Right Side - Login Form */}
        <div className="p-12 md:w-1/2 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
            <LogIn className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{t('login.welcome')}</h2>
          <p className="text-gray-500 mb-10">{t('login.signIn')}</p>

          {error && (
            <div className="w-full p-4 mb-6 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-300">
              {error}
            </div>
          )}

          <button 
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-4 border border-gray-200 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 hover:border-blue-200 transition-all group disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Image 
                  src="https://www.google.com/favicon.ico" 
                  alt="Google" 
                  width={20}
                  height={20}
                  className="grayscale group-hover:grayscale-0 transition-all" 
                />
                {t('login.google')}
              </>
            )}
          </button>

          <div className="mt-10 pt-10 border-t border-gray-100 w-full">
            <p className="text-sm text-gray-500">
              {t('login.newTo')} <span className="text-blue-600 font-bold cursor-pointer hover:underline">{t('login.requestAccess')}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
