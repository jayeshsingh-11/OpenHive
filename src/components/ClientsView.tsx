import { useState, useEffect } from 'react';
import { Search, Plus, MoreVertical, Phone, Mail, Globe, MessageCircle, Instagram, X, ChevronRight, Zap, Calendar } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface Client {
  id: string;
  name: string;
  business: string;
  email: string;
  phone: string;
  plan: string;
  mrr: number;
  status: 'active' | 'trial' | 'paused' | 'churned';
  platforms: string[];
  joinDate: string;
  messagesHandled: number;
  avatar: string;
}

const clients: Client[] = [
  { id: '1', name: 'Rahul Sharma', business: 'Sunrise Cafe', email: 'rahul@sunrisecafe.in', phone: '+91 98765 43210', plan: 'WhatsApp Bot', mrr: 15000, status: 'active', platforms: ['whatsapp'], joinDate: '2025-11-15', messagesHandled: 4520, avatar: 'RS' },
  { id: '2', name: 'Dr. Priya Mehta', business: 'Mehta Dental Clinic', email: 'priya@mehtaclinic.com', phone: '+91 87654 32109', plan: 'WhatsApp + Instagram', mrr: 22000, status: 'active', platforms: ['whatsapp', 'instagram'], joinDate: '2025-12-01', messagesHandled: 8930, avatar: 'PM' },
  { id: '3', name: 'Ananya Gupta', business: 'FashionHub D2C', email: 'ananya@fashionhub.in', phone: '+91 76543 21098', plan: 'Full Suite', mrr: 30000, status: 'active', platforms: ['whatsapp', 'instagram', 'x'], joinDate: '2025-10-20', messagesHandled: 15670, avatar: 'AG' },
  { id: '4', name: 'Vikram Patel', business: 'TechStart Academy', email: 'vikram@techstart.io', phone: '+91 65432 10987', plan: 'Discord Bot', mrr: 8000, status: 'active', platforms: ['discord'], joinDate: '2026-01-05', messagesHandled: 3200, avatar: 'VP' },
  { id: '5', name: 'Meera Krishnan', business: 'GreenGrocer', email: 'meera@greengrocer.in', phone: '+91 54321 09876', plan: 'WhatsApp Bot', mrr: 12000, status: 'trial', platforms: ['whatsapp'], joinDate: '2026-02-10', messagesHandled: 450, avatar: 'MK' },
  { id: '6', name: 'Sneha Iyer', business: 'YogaFlow Studio', email: 'sneha@yogaflow.com', phone: '+91 43210 98765', plan: 'Instagram Bot', mrr: 10000, status: 'trial', platforms: ['instagram'], joinDate: '2026-02-14', messagesHandled: 280, avatar: 'SI' },
];

const platformIcons: Record<string, { emoji: string; color: string }> = {
  whatsapp: { emoji: '💬', color: '#25D366' },
  instagram: { emoji: '📸', color: '#E4405F' },
  x: { emoji: '𝕏', color: '#000' },
  discord: { emoji: '🎮', color: '#5865F2' },
  facebook: { emoji: '📘', color: '#1877F2' },
  telegram: { emoji: '✈️', color: '#26A5E4' },
};

export function ClientsView() {
  const isDark = useTheme();
  const [search, setSearch] = useState('');
  const [showOnboard, setShowOnboard] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'trial'>('all');

  const filtered = clients.filter(c => {
    const matchesSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.business.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>👥 Client Management</h2>
          <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{clients.length} clients • {clients.filter(c => c.status === 'active').length} active • {clients.filter(c => c.status === 'trial').length} on trial</p>
        </div>
        <button 
          onClick={() => setShowOnboard(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20 hover:bg-[#D4503D] hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" /> Add Client
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients..."
            className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
              isDark ? 'bg-slate-900/50 border-white/5 text-slate-200 placeholder-slate-600 focus:ring-[#E8604C]/20' : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400 focus:ring-[#E8604C]/20 shadow-sm'
            }`}
          />
        </div>
        {(['all', 'active', 'trial'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
              filter === f
                ? isDark ? 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#F2816F]' : 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#E8604C]'
                : isDark ? 'bg-white/[0.03] border-white/5 text-slate-500 hover:text-slate-300' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600'
            }`}
          >{f}</button>
        ))}
      </div>

      {/* Client Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(client => (
          <div key={client.id} onClick={() => setSelectedClient(client)}
            className={`group relative rounded-2xl border p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 overflow-hidden ${
              isDark ? 'bg-white/[0.03] border-white/[0.06] hover:border-white/15 hover:shadow-xl hover:shadow-black/20' : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
            }`}
          >
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-lg flex-shrink-0 ${
                client.status === 'active' ? 'bg-gradient-to-br from-[#E8604C] to-[#D4503D]' : 'bg-gradient-to-br from-amber-400 to-amber-500'
              }`}>
                {client.avatar}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`text-sm font-bold truncate ${isDark ? 'text-white' : 'text-gray-800'}`}>{client.business}</h3>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    client.status === 'active' ? isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-50 text-green-600'
                    : isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600'
                  }`}>{client.status}</span>
                </div>
                <p className={`text-xs mb-3 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{client.name} • {client.plan}</p>

                {/* Platforms */}
                <div className="flex items-center gap-2 mb-3">
                  {client.platforms.map(p => (
                    <span key={p} className={`text-xs px-2 py-0.5 rounded-md ${isDark ? 'bg-white/[0.04]' : 'bg-gray-100'}`}>
                      {platformIcons[p]?.emoji} {p}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-4">
                    <div>
                      <div className={`text-sm font-bold ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`}>₹{client.mrr.toLocaleString()}</div>
                      <div className={`text-[9px] uppercase tracking-wider ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>MRR</div>
                    </div>
                    <div>
                      <div className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{client.messagesHandled.toLocaleString()}</div>
                      <div className={`text-[9px] uppercase tracking-wider ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>Messages</div>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-all ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Client Detail Modal */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setSelectedClient(null)}>
          <div className={`w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border ${
            isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
          }`} onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold text-white bg-gradient-to-br from-[#E8604C] to-[#D4503D] shadow-lg">
                  {selectedClient.avatar}
                </div>
                <div>
                  <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{selectedClient.business}</h2>
                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{selectedClient.name}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  { label: 'Monthly Revenue', value: `₹${selectedClient.mrr.toLocaleString()}` },
                  { label: 'Messages Handled', value: selectedClient.messagesHandled.toLocaleString() },
                  { label: 'Service Plan', value: selectedClient.plan },
                  { label: 'Since', value: new Date(selectedClient.joinDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) },
                ].map(d => (
                  <div key={d.label} className={`p-3 rounded-xl border ${isDark ? 'bg-white/[0.03] border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                    <div className={`text-[10px] uppercase tracking-wider mb-1 ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>{d.label}</div>
                    <div className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{d.value}</div>
                  </div>
                ))}
              </div>

              <div className={`space-y-3 text-sm ${isDark ? 'text-slate-300' : 'text-gray-600'}`}>
                <div className="flex items-center gap-3"><Mail className="w-4 h-4 opacity-50" /> {selectedClient.email}</div>
                <div className="flex items-center gap-3"><Phone className="w-4 h-4 opacity-50" /> {selectedClient.phone}</div>
                <div className="flex items-center gap-3"><Calendar className="w-4 h-4 opacity-50" /> Joined {selectedClient.joinDate}</div>
              </div>
            </div>

            <div className={`px-6 py-4 border-t flex gap-3 ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
              <button className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-[#E8604C] text-white hover:bg-[#D4503D] transition-colors">
                Configure Bot
              </button>
              <button onClick={() => setSelectedClient(null)} className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                isDark ? 'border-white/10 text-slate-400 hover:text-white' : 'border-gray-200 text-gray-500 hover:text-gray-700'
              }`}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Onboarding Modal */}
      {showOnboard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setShowOnboard(false)}>
          <div className={`w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border ${
            isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
          }`} onClick={e => e.stopPropagation()}>
            <div className={`px-6 py-4 border-b ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
              <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>🚀 Onboard New Client</h2>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Fill in the details to set up a new AI bot</p>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: 'Business Name', placeholder: 'e.g. Sunrise Cafe' },
                { label: 'Contact Person', placeholder: 'e.g. Rahul Sharma' },
                { label: 'Email', placeholder: 'e.g. rahul@business.com' },
                { label: 'Phone', placeholder: 'e.g. +91 98765 43210' },
              ].map(f => (
                <div key={f.label}>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{f.label}</label>
                  <input placeholder={f.placeholder} className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                    isDark ? 'bg-white/[0.03] border-white/5 text-slate-200 placeholder-slate-600 focus:ring-[#E8604C]/20' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:ring-[#E8604C]/20'
                  }`} />
                </div>
              ))}
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Service</label>
                <select className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                  isDark ? 'bg-white/[0.03] border-white/5 text-slate-200' : 'bg-gray-50 border-gray-200 text-gray-800'
                }`}>
                  <option>WhatsApp Bot — ₹15K/mo</option>
                  <option>Instagram Bot — ₹10K/mo</option>
                  <option>WhatsApp + Instagram — ₹22K/mo</option>
                  <option>Discord Bot — ₹8K/mo</option>
                  <option>Full Suite — ₹30K/mo</option>
                </select>
              </div>
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Business FAQ (for bot training)</label>
                <textarea rows={3} placeholder="Enter common questions your client's customers ask..." className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none resize-none ${
                  isDark ? 'bg-white/[0.03] border-white/5 text-slate-200 placeholder-slate-600' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400'
                }`} />
              </div>
            </div>
            <div className={`px-6 py-4 border-t flex gap-3 ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
              <button onClick={() => setShowOnboard(false)} className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#E8604C] text-white hover:bg-[#D4503D] transition-colors shadow-md shadow-[#E8604C]/20">
                <Zap className="w-4 h-4 inline mr-1" /> Create & Deploy Bot
              </button>
              <button onClick={() => setShowOnboard(false)} className={`px-4 py-2.5 rounded-xl text-sm font-semibold border ${
                isDark ? 'border-white/10 text-slate-400' : 'border-gray-200 text-gray-500'
              }`}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
