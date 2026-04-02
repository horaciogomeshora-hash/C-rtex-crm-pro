'use client';

import React from 'react';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { 
  LayoutDashboard, 
  Users, 
  Kanban, 
  Calendar, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronRight,
  User as UserIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const user = auth.currentUser;
  const { t } = useLanguage();
  const { showToast } = useToast();

  const menuItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: 'contacts', label: t('nav.contacts'), icon: Users },
    { id: 'pipeline', label: t('nav.pipeline'), icon: Kanban },
    { id: 'calendar', label: t('nav.calendar'), icon: Calendar },
    { id: 'reports', label: t('nav.reports'), icon: BarChart3 },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
      showToast("Logged out successfully", "info");
    } catch (error) {
      console.error("Logout error:", error);
      showToast("Error logging out", "error");
    }
  };

  return (
    <aside className="w-64 bg-[#003380] text-white flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
          <div className="w-4 h-4 bg-white rounded-sm rotate-45" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Vortex CRM Pro</h1>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-white/15 text-white shadow-lg" 
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-white/60 group-hover:text-white")} />
              <span className="font-medium">{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.8)]" />}
            </button>
          );
        })}
      </nav>

      <div className="p-4 mt-auto space-y-1 border-t border-white/10">
        <button 
          onClick={() => setActiveTab('settings')}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
            activeTab === 'settings' 
              ? "bg-white/15 text-white shadow-lg" 
              : "text-white/70 hover:bg-white/10 hover:text-white"
          )}
        >
          <Settings className={cn("w-5 h-5", activeTab === 'settings' ? "text-white" : "text-white/60 group-hover:text-white")} />
          <span className="font-medium">Settings</span>
        </button>
        <div className="pt-4 px-4 flex items-center gap-3 group/profile cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border border-white/10 relative">
            {user?.photoURL ? (
              <Image 
                src={user.photoURL} 
                alt={user.displayName || 'User'} 
                fill
                className="object-cover" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <UserIcon className="w-6 h-6 text-white/80" />
            )}
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#003380] rounded-full shadow-sm" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.displayName || 'User'}</p>
            <p className="text-[10px] text-white/40 uppercase tracking-wider font-bold">Online • Pro Plan</p>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
