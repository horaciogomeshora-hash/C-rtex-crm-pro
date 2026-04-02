'use client';

import React, { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Sidebar } from '@/components/Sidebar';
import { Dashboard } from '@/components/Dashboard';
import { Pipeline } from '@/components/Pipeline';
import { Contacts } from '@/components/Contacts';
import { LoginPage } from '@/components/LoginPage';
import { Settings } from '@/components/Settings';
import { Calendar } from '@/components/Calendar';
import { Reports } from '@/components/Reports';
import { LanguageProvider } from '@/lib/LanguageContext';
import { ToastProvider } from '@/lib/ToastContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Ensure user document exists in Firestore
        const userRef = doc(db, 'users', user.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              role: 'user',
              createdAt: new Date().toISOString()
            });
          }
        } catch (error) {
          console.error("Error ensuring user document:", error);
        }
      }
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#003380] flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(255,255,255,0.3)]" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Vortex CRM Pro</h2>
          <p className="text-white/40 text-sm mt-2">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <LanguageProvider>
      <ToastProvider>
        <main className="flex h-screen bg-white overflow-hidden">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          
          <div className="flex-1 flex flex-col min-w-0">
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'contacts' && <Contacts />}
            {activeTab === 'pipeline' && <Pipeline />}
            {activeTab === 'calendar' && <Calendar />}
            {activeTab === 'reports' && <Reports />}
            {activeTab === 'settings' && <Settings />}
          </div>
        </main>
      </ToastProvider>
    </LanguageProvider>
  );
}
