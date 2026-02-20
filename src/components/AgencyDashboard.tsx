import { useState, useEffect } from 'react';
import { TrendingUp, Users, Bot, DollarSign, ArrowUpRight, ArrowDownRight, Activity, Zap, BarChart3, Globe } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface RevenueData { month: string; amount: number; }
interface ClientSummary { name: string; plan: string; mrr: number; status: 'active' | 'trial' | 'churned'; platform: string; }

const revenueData: RevenueData[] = [
  { month: 'Sep', amount: 15000 }, { month: 'Oct', amount: 28000 }, { month: 'Nov', amount: 42000 },
  { month: 'Dec', amount: 55000 }, { month: 'Jan', amount: 78000 }, { month: 'Feb', amount: 95000 },
];

const topClients: ClientSummary[] = [
  { name: 'Sunrise Cafe', plan: 'WhatsApp Bot', mrr: 15000, status: 'active', platform: '💬' },
  { name: 'Dr. Mehta Clinic', plan: 'WhatsApp + Instagram', mrr: 22000, status: 'active', platform: '💬📸' },
  { name: 'FashionHub D2C', plan: 'Full Suite', mrr: 30000, status: 'active', platform: '💬📸🐦' },
  { name: 'TechStart Academy', plan: 'Discord Bot', mrr: 8000, status: 'active', platform: '🎮' },
  { name: 'GreenGrocer', plan: 'WhatsApp Bot', mrr: 12000, status: 'trial', platform: '💬' },
  { name: 'YogaFlow Studio', plan: 'Instagram Bot', mrr: 10000, status: 'trial', platform: '📸' },
];

const recentActivity = [
  { time: '2 min ago', text: 'WhatsApp bot handled 23 queries for Sunrise Cafe', type: 'success' },
  { time: '15 min ago', text: 'New lead captured via Instagram DM for FashionHub', type: 'success' },
  { time: '1 hr ago', text: 'Content pipeline published 3 posts for Dr. Mehta Clinic', type: 'info' },
  { time: '2 hrs ago', text: 'Discord bot moderated 45 messages for TechStart', type: 'info' },
  { time: '5 hrs ago', text: 'GreenGrocer started 7-day free trial', type: 'new' },
];

export function AgencyDashboard() {
  const isDark = useTheme();
  const totalMRR = topClients.filter(c => c.status !== 'churned').reduce((s, c) => s + c.mrr, 0);
  const activeClients = topClients.filter(c => c.status === 'active').length;
  const trialClients = topClients.filter(c => c.status === 'trial').length;
  const maxRevenue = Math.max(...revenueData.map(d => d.amount));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Revenue', value: `₹${(totalMRR/1000).toFixed(0)}K`, change: '+32%', up: true, icon: DollarSign, color: isDark ? 'text-[#F2816F]' : 'text-[#E8604C]', bg: isDark ? 'bg-[#E8604C]/10' : 'bg-[#FEF2F0]' },
          { label: 'Active Clients', value: activeClients.toString(), change: '+2', up: true, icon: Users, color: isDark ? 'text-blue-400' : 'text-blue-500', bg: isDark ? 'bg-blue-500/10' : 'bg-blue-50' },
          { label: 'On Trial', value: trialClients.toString(), change: 'converting', up: true, icon: Zap, color: isDark ? 'text-amber-400' : 'text-amber-500', bg: isDark ? 'bg-amber-500/10' : 'bg-amber-50' },
          { label: 'Bots Running', value: '8', change: '99.9% uptime', up: true, icon: Bot, color: isDark ? 'text-green-400' : 'text-green-500', bg: isDark ? 'bg-green-500/10' : 'bg-green-50' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-2xl border p-5 transition-all hover:-translate-y-0.5 ${
            isDark ? 'bg-white/[0.03] border-white/[0.06] hover:border-white/15' : 'bg-white border-gray-200 shadow-sm hover:shadow-md'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2.5 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <span className={`flex items-center gap-1 text-xs font-semibold ${stat.up ? 'text-green-500' : 'text-red-500'}`}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
            <div className={`text-2xl font-bold mb-0.5 ${isDark ? 'text-white' : 'text-gray-800'}`}>{stat.value}</div>
            <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className={`lg:col-span-2 rounded-2xl border p-6 ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Revenue Growth</h3>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Monthly recurring revenue (MRR)</p>
            </div>
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${
              isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-50 text-green-600'
            }`}>
              <TrendingUp className="w-3 h-3" /> +533% (6mo)
            </div>
          </div>
          {/* Bar Chart */}
          <div className="flex items-end gap-3 h-44">
            {revenueData.map((d, i) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className={`text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>₹{(d.amount/1000).toFixed(0)}K</span>
                <div 
                  className="w-full rounded-t-lg bg-gradient-to-t from-[#E8604C] to-[#F2816F] transition-all duration-700 hover:opacity-80"
                  style={{ 
                    height: `${(d.amount / maxRevenue) * 100}%`,
                    animationDelay: `${i * 100}ms`,
                    opacity: 0.6 + (i / revenueData.length) * 0.4,
                  }}
                />
                <span className={`text-[10px] font-medium ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className={`rounded-2xl border p-6 ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-5">
            <Activity className={`w-4 h-4 ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`} />
            <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Live Activity</h3>
          </div>
          <div className="space-y-3">
            {recentActivity.map((a, i) => (
              <div key={i} className={`flex gap-3 p-2.5 rounded-xl transition-colors ${
                isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-gray-50'
              }`}>
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  a.type === 'success' ? 'bg-green-500' : a.type === 'new' ? 'bg-amber-500' : 'bg-blue-500'
                }`} />
                <div>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-gray-600'}`}>{a.text}</p>
                  <span className={`text-[10px] ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>{a.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Client Overview Table */}
      <div className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'}`}>
        <div className={`px-6 py-4 border-b flex items-center justify-between ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
          <div className="flex items-center gap-2">
            <BarChart3 className={`w-4 h-4 ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`} />
            <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Client Overview</h3>
          </div>
          <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{topClients.length} clients</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className={isDark ? 'bg-white/[0.02]' : 'bg-gray-50'}>
                {['Client', 'Service', 'Platforms', 'MRR', 'Status'].map(h => (
                  <th key={h} className={`px-6 py-3 text-left text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topClients.map((client, i) => (
                <tr key={i} className={`border-t transition-colors ${
                  isDark ? 'border-white/[0.03] hover:bg-white/[0.03]' : 'border-gray-50 hover:bg-gray-50'
                }`}>
                  <td className="px-6 py-4">
                    <div className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-gray-800'}`}>{client.name}</div>
                  </td>
                  <td className={`px-6 py-4 text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{client.plan}</td>
                  <td className="px-6 py-4 text-sm">{client.platform}</td>
                  <td className={`px-6 py-4 text-sm font-bold ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`}>₹{client.mrr.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                      client.status === 'active' 
                        ? isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-50 text-green-600'
                        : client.status === 'trial'
                          ? isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'
                          : isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'
                    }`}>
                      {client.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`px-6 py-3 border-t flex justify-between items-center ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
          <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Total MRR</span>
          <span className={`text-lg font-bold ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`}>₹{totalMRR.toLocaleString()}/mo</span>
        </div>
      </div>
    </div>
  );
}
