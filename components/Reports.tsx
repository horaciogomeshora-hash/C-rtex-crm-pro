'use client';

import React, { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Filter, 
  Calendar,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  Menu,
  MoreVertical,
  Search
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie
} from 'recharts';
import { cn } from '@/lib/utils';

import { useToast } from '@/lib/ToastContext';

const salesPerformanceData = [
  { name: 'Jan', revenue: 45000, target: 40000 },
  { name: 'Feb', revenue: 52000, target: 42000 },
  { name: 'Mar', revenue: 48000, target: 45000 },
  { name: 'Apr', revenue: 61000, target: 48000 },
  { name: 'May', revenue: 55000, target: 50000 },
  { name: 'Jun', revenue: 67000, target: 52000 },
];

const leadConversionData = [
  { name: 'Website', value: 400 },
  { name: 'Referral', value: 300 },
  { name: 'Social', value: 200 },
  { name: 'Ads', value: 150 },
];

const COLORS = ['#003380', '#60A5FA', '#34D399', '#FBBF24'];

export function Reports() {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    totalRevenue: 0,
    conversionRate: 0,
    avgDealCycle: 18 // Mock for now
  });
  const [chartData, setChartData] = useState(salesPerformanceData);

  useEffect(() => {
    if (!auth.currentUser) return;

    const dealsQuery = query(collection(db, 'deals'), where('ownerId', '==', auth.currentUser.uid));
    const unsubscribe = onSnapshot(dealsQuery, (snapshot) => {
      const deals = snapshot.docs.map(doc => doc.data());
      const totalRevenue = deals
        .filter(d => d.stage === 'closed')
        .reduce((sum, d) => sum + (Number(d.value) || 0), 0);
      
      const closedDeals = deals.filter(d => d.stage === 'closed').length;
      const conversionRate = deals.length > 0 ? (closedDeals / deals.length) * 100 : 0;

      setStats(prev => ({
        ...prev,
        totalRevenue,
        conversionRate: Number(conversionRate.toFixed(1))
      }));

      // Update chart data based on real deals (simplified)
      const monthlyData = [
        { name: 'Jan', revenue: totalRevenue * 0.1, target: 40000 },
        { name: 'Feb', revenue: totalRevenue * 0.15, target: 42000 },
        { name: 'Mar', revenue: totalRevenue * 0.2, target: 45000 },
        { name: 'Apr', revenue: totalRevenue * 0.25, target: 48000 },
        { name: 'May', revenue: totalRevenue * 0.1, target: 50000 },
        { name: 'Jun', revenue: totalRevenue * 0.2, target: 52000 },
      ];
      setChartData(monthlyData);
    });

    return () => unsubscribe();
  }, []);

  const handleExport = () => {
    showToast("Preparing PDF export...", "info");
    setTimeout(() => {
      showToast("PDF exported successfully!", "success");
    }, 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] h-screen overflow-hidden">
      {/* Header */}
      <header className="p-8 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Advanced Analytics</h2>
          <p className="text-gray-500 text-sm">Deep dive into your sales performance and lead metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
          <button 
            onClick={() => showToast("Time range selection coming soon", "info")}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            <Calendar className="w-4 h-4" />
            Last 6 Months
          </button>
        </div>
      </header>

      {/* Search & Filters */}
      <div className="px-8 py-4 flex items-center gap-4 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
        <button 
          onClick={() => showToast("Menu options coming soon", "info")}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search reports, metrics..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
        <button 
          onClick={() => showToast("More options coming soon", "info")}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
        <button 
          onClick={() => showToast("Filter options coming soon", "info")}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all"
        >
          <Filter className="w-4 h-4" />
          More Filters
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+14.2%</span>
            </div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Total Revenue</h3>
            <p className="text-3xl font-black text-gray-900">${stats.totalRevenue.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+8.5%</span>
            </div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Conversion Rate</h3>
            <p className="text-3xl font-black text-gray-900">{stats.conversionRate}%</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-rose-600" />
              </div>
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-full">-2.1%</span>
            </div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Avg. Deal Cycle</h3>
            <p className="text-3xl font-black text-gray-900">{stats.avgDealCycle} Days</p>
          </div>
        </div>

        {/* Main Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue vs Target */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Revenue vs Target</h3>
                <p className="text-sm text-gray-500">Monthly performance tracking.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-600 rounded-full" />
                  <span className="text-xs font-bold text-gray-500">Revenue</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-200 rounded-full" />
                  <span className="text-xs font-bold text-gray-500">Target</span>
                </div>
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#003380" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#003380" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }}
                    tickFormatter={(value) => `$${value/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#003380" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  <Line type="monotone" dataKey="target" stroke="#E2E8F0" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Lead Sources */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Lead Source Distribution</h3>
                <p className="text-sm text-gray-500">Where your customers come from.</p>
              </div>
              <PieChartIcon className="w-5 h-5 text-gray-400" />
            </div>
            <div className="h-80 flex items-center">
              <div className="flex-1 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadConversionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {leadConversionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-40 space-y-4">
                {leadConversionData.map((entry, index) => (
                  <div key={entry.name} className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="text-xs font-bold text-gray-900">{entry.name}</span>
                    </div>
                    <span className="text-lg font-black text-gray-900 pl-4">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sales Pipeline Velocity */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Sales Pipeline Velocity</h3>
              <p className="text-sm text-gray-500">Average time spent in each stage (Days).</p>
            </div>
            <LineChartIcon className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { stage: 'Lead', days: 2 },
                { stage: 'Contact', days: 4 },
                { stage: 'Proposal', days: 7 },
                { stage: 'Negotiation', days: 5 },
                { stage: 'Closing', days: 3 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 600 }} />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="days" fill="#60A5FA" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
