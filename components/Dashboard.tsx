'use client';

import React, { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Bell, 
  Calendar as CalendarIcon,
  Mail,
  CheckCircle2,
  FileText,
  MoreVertical,
  Menu
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { cn } from '@/lib/utils';

const forecastData = [
  { name: 'Jan', value: 300 },
  { name: 'Feb', value: 320 },
  { name: 'Mar', value: 350 },
  { name: 'Apr', value: 400 },
  { name: 'May', value: 420 },
  { name: 'Jun', value: 450 },
];

const leadSourceData = [
  { name: 'Website', value: 45, color: '#003380' },
  { name: 'Referrals', value: 25, color: '#60A5FA' },
  { name: 'Events', value: 15, color: '#34D399' },
  { name: 'Social Media', value: 10, color: '#FBBF24' },
  { name: 'Other', value: 5, color: '#94A3B8' },
];

const activities = [
  { id: '1', type: 'meeting', title: 'Meeting with John Doe', time: '2 hours ago', icon: CalendarIcon, color: 'bg-blue-100 text-blue-600' },
  { id: '2', type: 'email', title: 'Email sent to Acme Corp', time: '3 hours ago', icon: Mail, color: 'bg-indigo-100 text-indigo-600' },
  { id: '3', type: 'status', title: 'Lead status updated for Sarah Smith', time: '5 hours ago', icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-600' },
  { id: '4', type: 'contract', title: 'New contract signed with TechSolutions', time: 'yesterday', icon: FileText, color: 'bg-amber-100 text-amber-600' },
];

import { useLanguage } from '@/lib/LanguageContext';
import { useToast } from '@/lib/ToastContext';

const StatCard = ({ title, value, change, isPositive }: { title: string, value: string, change: string, isPositive: boolean }) => {
  const { language } = useLanguage();
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-2 group hover:shadow-md transition-all duration-300">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
      <div className={cn(
        "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full w-fit",
        isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {change}
        <span className="text-gray-400 font-normal ml-1">{language === 'en' ? 'from last month' : 'desde o mês passado'}</span>
      </div>
    </div>
  );
};

export function Dashboard() {
  const user = auth.currentUser;
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    revenue: 0,
    deals: 0,
    leads: 0,
    conversion: 0
  });
  const [recentActivities, setRecentActivities] = useState(activities);

  useEffect(() => {
    if (!user) return;

    // Fetch Deals for Revenue, Deal Count and Conversion
    const dealsQuery = query(collection(db, 'deals'), where('ownerId', '==', user.uid));
    const unsubscribeDeals = onSnapshot(dealsQuery, (snapshot) => {
      const deals = snapshot.docs.map(doc => doc.data());
      const totalRevenue = deals
        .filter(d => d.stage === 'closed')
        .reduce((sum, d) => sum + (Number(d.value) || 0), 0);
      
      const closedDeals = deals.filter(d => d.stage === 'closed').length;
      const conversionRate = deals.length > 0 ? Math.round((closedDeals / deals.length) * 100) : 0;
      
      setStats(prev => ({
        ...prev,
        revenue: totalRevenue,
        deals: deals.length,
        conversion: conversionRate
      }));

      // Update recent activities based on deals
      const dealActivities = snapshot.docs.slice(0, 3).map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          type: 'contract',
          title: `Deal updated: ${data.title} (${data.stage})`,
          time: 'Recently',
          icon: FileText,
          color: 'bg-amber-100 text-amber-600'
        };
      });
      if (dealActivities.length > 0) {
        setRecentActivities(prev => [...dealActivities, ...activities.slice(0, 2)]);
      }
    });

    // Fetch Contacts for Lead Count
    const contactsQuery = query(collection(db, 'contacts'), where('ownerId', '==', user.uid));
    const unsubscribeContacts = onSnapshot(contactsQuery, (snapshot) => {
      setStats(prev => ({
        ...prev,
        leads: snapshot.size
      }));
    });

    return () => {
      unsubscribeDeals();
      unsubscribeContacts();
    };
  }, [user]);

  const filteredActivities = recentActivities.filter(activity => 
    activity.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-8">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('dashboard.title')}</h2>
          <p className="text-gray-500 text-sm">{t('dashboard.welcome')}, {user?.displayName || 'User'}. Here&apos;s what&apos;s happening today.</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => showToast("Menu options coming soon", "info")}
            className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-gray-500"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              placeholder={t('common.search')} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all w-64"
            />
          </div>
          <button 
            onClick={() => showToast("More options coming soon", "info")}
            className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-gray-500"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          <button 
            onClick={() => showToast("No new notifications", "info")}
            className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors relative"
          >
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title={t('dashboard.revenue')} value={`${stats.revenue.toLocaleString()}`} change="+12%" isPositive={true} />
        <StatCard title={t('dashboard.deals')} value={stats.deals.toString()} change="-5%" isPositive={false} />
        <StatCard title={t('dashboard.conversion')} value={`${stats.conversion}%`} change="+4%" isPositive={true} />
        <StatCard title={t('dashboard.leads')} value={stats.leads.toString()} change="+18%" isPositive={true} />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Forecast */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Sales Forecast - Next 6 Months</h3>
            <button 
              onClick={() => showToast("More options coming soon", "info")}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <MoreVertical className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#003380" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#003380" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  tickFormatter={(value) => `$${value}K`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: '#003380', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#003380" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Source */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-6">Lead Source</h3>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={leadSourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {leadSourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {leadSourceData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-600">{item.name}</span>
                </div>
                <span className="font-bold text-gray-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-3">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Recent Activities</h3>
            <button 
              onClick={() => showToast("View all activities coming soon", "info")}
              className="text-blue-600 text-sm font-semibold hover:underline"
            >
              View All
            </button>
          </div>
          <div className="space-y-6">
            {filteredActivities.map((activity) => {
              const Icon = activity.icon;
              return (
                <div key={activity.id} className="flex items-center gap-4 group cursor-pointer">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", activity.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{activity.title}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                  <button 
                    onClick={() => showToast("Activity options coming soon", "info")}
                    className="p-2 hover:bg-gray-100 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <MoreVertical className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
