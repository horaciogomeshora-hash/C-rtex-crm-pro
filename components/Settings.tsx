'use client';

import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  HelpCircle, 
  ShieldCheck, 
  Globe, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  Search,
  User,
  Bell,
  Lock,
  Database,
  Cpu,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';

export function Settings() {
  const { language, setLanguage, t } = useLanguage();
  const { showToast } = useToast();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<null | 'success' | 'error'>(null);
  const [signature, setSignature] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('vortex_email_signature') || '';
    }
    return '';
  });
  const [isSavingSignature, setIsSavingSignature] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveSignature = () => {
    setIsSavingSignature(true);
    localStorage.setItem('vortex_email_signature', signature);
    setTimeout(() => {
      setIsSavingSignature(false);
      setSaveSuccess(true);
      showToast("Email signature saved", "success");
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const runDiagnostics = () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    
    // Simulate system analysis and rectification
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisResult('success');
      showToast("System diagnostics complete", "success");
    }, 3000);
  };

  const content = {
    en: {
      title: t('settings.title'),
      systemHealth: t('settings.systemHealth'),
      analyze: t('settings.analyze'),
      analyzing: t('settings.analyzing'),
      rectified: t('settings.rectified'),
      language: t('settings.language'),
      help: t('settings.help'),
      profile: t('settings.profile'),
      notifications: t('settings.notifications'),
      security: t('settings.security'),
      data: t('settings.data'),
      supportDesc: 'Get help with platform features and troubleshoot issues.',
      diagnosticDesc: 'Scan for inconsistencies, broken links, and performance bottlenecks.'
    },
    pt: {
      title: t('settings.title'),
      systemHealth: t('settings.systemHealth'),
      analyze: t('settings.analyze'),
      analyzing: t('settings.analyzing'),
      rectified: t('settings.rectified'),
      language: t('settings.language'),
      help: t('settings.help'),
      profile: t('settings.profile'),
      notifications: t('settings.notifications'),
      security: t('settings.security'),
      data: t('settings.data'),
      supportDesc: 'Obtenha ajuda com recursos da plataforma e resolva problemas.',
      diagnosticDesc: 'Verifique inconsistências, links quebrados e gargalos de desempenho.'
    }
  }[language];

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-blue-600" />
            {content.title}
          </h1>
          <p className="text-gray-500 mt-2">Manage your workspace preferences and system integrity.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Language Selection */}
          <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <Globe className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">{content.language}</h2>
                <p className="text-xs text-gray-500">Select your preferred interface language.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setLanguage('en')}
                className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${language === 'en' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
              >
                English
              </button>
              <button 
                onClick={() => setLanguage('pt')}
                className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${language === 'pt' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
              >
                Português
              </button>
            </div>
          </section>

          {/* System Health / Rectification */}
          <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">{content.systemHealth}</h2>
                <p className="text-xs text-gray-500">{content.diagnosticDesc}</p>
              </div>
            </div>
            
            <button 
              onClick={runDiagnostics}
              disabled={isAnalyzing}
              className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-800 transition-all disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  {content.analyzing}
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  {content.analyze}
                </>
              )}
            </button>

            <AnimatePresence>
              {analysisResult === 'success' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3 text-emerald-700 text-sm"
                >
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                  {content.rectified}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Help & Support */}
          <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                <HelpCircle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">{content.help}</h2>
                <p className="text-xs text-gray-500">{content.supportDesc}</p>
              </div>
            </div>
            <div className="space-y-2">
              <button 
                onClick={() => showToast("Documentation coming soon", "info")}
                className="w-full p-3 text-left text-sm text-gray-600 hover:bg-gray-50 rounded-xl transition-colors flex items-center justify-between group"
              >
                Documentation
                <span className="text-gray-400 group-hover:translate-x-1 transition-transform">→</span>
              </button>
              <button 
                onClick={() => showToast("Support contact coming soon", "info")}
                className="w-full p-3 text-left text-sm text-gray-600 hover:bg-gray-50 rounded-xl transition-colors flex items-center justify-between group"
              >
                Contact Support
                <span className="text-gray-400 group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>
          </section>

          {/* Profile Config */}
          <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
                <User className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">{content.profile}</h2>
                <p className="text-xs text-gray-500">Update your personal information and status.</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-600">Active Status</span>
                <button 
                  onClick={() => showToast("Status toggle coming soon", "info")}
                  className="w-10 h-5 bg-emerald-500 rounded-full relative"
                >
                  <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
                </button>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm text-gray-600">Public Profile</span>
                <button 
                  onClick={() => showToast("Profile visibility toggle coming soon", "info")}
                  className="w-10 h-5 bg-gray-300 rounded-full relative"
                >
                  <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full" />
                </button>
              </div>
            </div>
          </section>

          {/* Email Signature Section */}
          <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                <Mail className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">{t('settings.emailSignature')}</h2>
                <p className="text-xs text-gray-500">{t('settings.emailSignatureDesc')}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <textarea
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder={t('settings.signaturePlaceholder')}
                className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none font-mono"
              />
              <div className="flex items-center justify-end gap-3">
                <AnimatePresence>
                  {saveSuccess && (
                    <motion.span
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-xs font-bold text-emerald-600 flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Saved!
                    </motion.span>
                  )}
                </AnimatePresence>
                <button
                  onClick={handleSaveSignature}
                  disabled={isSavingSignature}
                  className="px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {isSavingSignature ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Database className="w-4 h-4" />
                  )}
                  {t('settings.saveSignature')}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* System Info */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> v2.4.0-stable</span>
              <span className="flex items-center gap-1"><Database className="w-3 h-3" /> Connected to Firestore</span>
            </div>
            <span>© 2026 Vortex CRM Pro</span>
          </div>
        </div>
      </div>
    </div>
  );
}
