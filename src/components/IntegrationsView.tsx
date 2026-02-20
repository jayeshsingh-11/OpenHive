import { useState, useEffect } from 'react';
import { Search, ExternalLink, Check, Zap, Shield, Globe, ArrowRight } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

type IntegrationStatus = 'connected' | 'available' | 'coming_soon';
type Category = 'all' | 'social' | 'messaging' | 'business' | 'developer';

interface Integration {
  id: string;
  name: string;
  description: string;
  category: 'social' | 'messaging' | 'business' | 'developer';
  status: IntegrationStatus;
  color: string;
  icon: string; // SVG path or emoji
  features: string[];
}

const integrations: Integration[] = [
  {
    id: 'whatsapp', name: 'WhatsApp', description: 'Send messages, manage chats, and automate customer support via WhatsApp Business API.',
    category: 'messaging', status: 'available', color: '#25D366',
    icon: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z',
    features: ['Automated replies', 'Broadcast messages', 'Customer support', 'Template messages'],
  },
  {
    id: 'instagram', name: 'Instagram', description: 'Manage posts, stories, reels, and DMs. Schedule content and track engagement metrics.',
    category: 'social', status: 'available', color: '#E4405F',
    icon: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
    features: ['Post scheduling', 'Story automation', 'DM management', 'Analytics'],
  },
  {
    id: 'x', name: 'X (Twitter)', description: 'Post tweets, manage replies, schedule threads, and monitor mentions in real-time.',
    category: 'social', status: 'available', color: '#000000',
    icon: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
    features: ['Tweet scheduling', 'Thread automation', 'Mention tracking', 'Analytics'],
  },
  {
    id: 'discord', name: 'Discord', description: 'Manage servers, send messages, create bots, and automate community moderation.',
    category: 'messaging', status: 'connected', color: '#5865F2',
    icon: 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286z',
    features: ['Server management', 'Bot automation', 'Moderation', 'Webhooks'],
  },
  {
    id: 'facebook', name: 'Facebook', description: 'Manage pages, schedule posts, respond to messages, and track page analytics.',
    category: 'social', status: 'available', color: '#1877F2',
    icon: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
    features: ['Page management', 'Post scheduling', 'Messenger bot', 'Analytics'],
  },
  {
    id: 'telegram', name: 'Telegram', description: 'Create bots, manage groups, send automated messages, and handle inline queries.',
    category: 'messaging', status: 'available', color: '#26A5E4',
    icon: 'M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0a12 12 0 00-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
    features: ['Bot creation', 'Group management', 'Inline bots', 'Scheduled messages'],
  },
  {
    id: 'linkedin', name: 'LinkedIn', description: 'Publish articles, manage company pages, schedule posts, and track professional engagement.',
    category: 'social', status: 'available', color: '#0A66C2',
    icon: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
    features: ['Post scheduling', 'Article publishing', 'Company page', 'Lead tracking'],
  },
  {
    id: 'slack', name: 'Slack', description: 'Send notifications, manage channels, automate workflows, and integrate with workspaces.',
    category: 'business', status: 'connected', color: '#4A154B',
    icon: 'M5.042 15.165a2.528 2.528 0 01-2.52 2.523A2.528 2.528 0 010 15.165a2.527 2.527 0 012.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 012.521-2.52 2.527 2.527 0 012.521 2.52v6.313A2.528 2.528 0 018.834 24a2.528 2.528 0 01-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 01-2.521-2.52A2.528 2.528 0 018.834 0a2.528 2.528 0 012.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 012.521 2.521 2.528 2.528 0 01-2.521 2.521H2.522A2.528 2.528 0 010 8.834a2.528 2.528 0 012.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 012.522-2.521A2.528 2.528 0 0124 8.834a2.528 2.528 0 01-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 01-2.523 2.521 2.527 2.527 0 01-2.52-2.521V2.522A2.527 2.527 0 0115.165 0a2.528 2.528 0 012.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 012.523 2.522A2.528 2.528 0 0115.165 24a2.527 2.527 0 01-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 01-2.52-2.523 2.526 2.526 0 012.52-2.52h6.313A2.527 2.527 0 0124 15.165a2.528 2.528 0 01-2.522 2.523h-6.313z',
    features: ['Channel notifications', 'Slash commands', 'Workflow bots', 'File sharing'],
  },
  {
    id: 'youtube', name: 'YouTube', description: 'Upload videos, manage channels, schedule premieres, and track viewer analytics.',
    category: 'social', status: 'available', color: '#FF0000',
    icon: 'M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
    features: ['Video upload', 'Channel mgmt', 'Premiere scheduling', 'Analytics'],
  },
  {
    id: 'github', name: 'GitHub', description: 'Manage repos, track issues, automate CI/CD, and sync code changes with your workflow.',
    category: 'developer', status: 'connected', color: '#181717',
    icon: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
    features: ['Repo management', 'Issue tracking', 'CI/CD hooks', 'Code sync'],
  },
  {
    id: 'notion', name: 'Notion', description: 'Sync pages, manage databases, create automated workflows, and centralize documentation.',
    category: 'business', status: 'available', color: '#000000',
    icon: 'M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L18.56 2.29c-.42-.326-.98-.7-2.055-.607L3.57 2.81c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.84-.046.933-.56.933-1.167V6.354c0-.606-.233-.933-.746-.886l-15.177.887c-.56.046-.747.326-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.747 0-.933-.234-1.494-.933l-4.577-7.186v6.952l1.448.327s0 .84-1.168.84l-3.22.186c-.094-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.14c-.093-.514.28-.886.747-.933zM3.243 1.058L16.7.165c1.634-.14 2.055-.047 3.082.7l4.25 2.986c.7.513.933.653.933 1.213V21.14c0 1.26-.467 1.96-2.055 2.053L7.729 24c-1.168.047-1.728-.14-2.335-.84L2.076 19.5c-.7-.933-.98-1.633-.98-2.426V3.11c0-1.027.466-1.96 2.147-2.053z',
    features: ['Page sync', 'Database links', 'Workflows', 'Documentation'],
  },
  {
    id: 'shopify', name: 'Shopify', description: 'Manage products, track orders, sync inventory, and automate e-commerce workflows.',
    category: 'business', status: 'available', color: '#7AB55C',
    icon: 'M15.337 23.979l7.216-1.561s-2.604-17.613-2.625-17.73c-.018-.116-.114-.192-.211-.192s-1.929-.136-1.929-.136-1.275-1.274-1.439-1.411c-.045-.037-.075-.057-.121-.074l-.914 21.104zm-1.632-17.673c0 0-.453-.231-1.003-.231-.528 0-1.104.225-1.104.695 0 .762 1.01.855 1.01 2.312 0 1.143-.725 1.878-1.703 1.878-1.173 0-1.774-.731-1.774-.731l.314-.963s.617.528 1.137.528c.339 0 .479-.267.479-.463 0-.994-.998-1.043-.998-2.225 0-1.143.822-2.251 2.482-2.251.641 0 .958.184.958.184l-.298.967z',
    features: ['Product mgmt', 'Order tracking', 'Inventory sync', 'Automation'],
  },
];

const categories: { id: Category; label: string; icon: any }[] = [
  { id: 'all', label: 'All', icon: Globe },
  { id: 'social', label: 'Social Media', icon: Globe },
  { id: 'messaging', label: 'Messaging', icon: Zap },
  { id: 'business', label: 'Business', icon: Shield },
  { id: 'developer', label: 'Developer', icon: Zap },
];

export function IntegrationsView() {
  const isDark = useTheme();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [localStatuses, setLocalStatuses] = useState<Record<string, IntegrationStatus>>({});

  const getStatus = (id: string, defaultStatus: IntegrationStatus) => localStatuses[id] ?? defaultStatus;

  const handleConnect = (id: string) => {
    setConnectingId(id);
    setTimeout(() => {
      setLocalStatuses(prev => ({ ...prev, [id]: 'connected' }));
      setConnectingId(null);
    }, 1500);
  };

  const handleDisconnect = (id: string) => {
    setLocalStatuses(prev => ({ ...prev, [id]: 'available' }));
  };

  const filtered = integrations.filter(i => {
    const matchesSearch = !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = activeCategory === 'all' || i.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const connected = integrations.filter(i => getStatus(i.id, i.status) === 'connected').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Stats Bar */}
      <div className={`rounded-2xl border p-6 ${isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white border-gray-200 shadow-sm'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className={`text-lg font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>🔗 Integrations Hub</h3>
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Connect your favorite platforms to supercharge your workflow</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className={`text-2xl font-bold ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`}>{connected}</div>
              <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>Connected</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{integrations.length}</div>
              <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>Available</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search integrations..."
            className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
              isDark ? 'bg-slate-900/50 border-white/5 text-slate-200 placeholder-slate-600 focus:ring-[#E8604C]/20' : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400 focus:ring-[#E8604C]/20 shadow-sm'
            }`}
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
                activeCategory === cat.id
                  ? isDark ? 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#F2816F]' : 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#E8604C]'
                  : isDark ? 'bg-white/[0.03] border-white/5 text-slate-500 hover:text-slate-300' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600'
              }`}
            >{cat.label}</button>
          ))}
        </div>
      </div>

      {/* Integration Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(integration => {
          const status = getStatus(integration.id, integration.status);
          const isConnecting = connectingId === integration.id;

          return (
            <div
              key={integration.id}
              className={`group relative rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 overflow-hidden ${
                isDark
                  ? 'bg-white/[0.03] border-white/[0.06] hover:border-white/15 hover:bg-white/[0.06] hover:shadow-xl hover:shadow-black/20'
                  : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
              }`}
            >
              {/* Status dot */}
              {status === 'connected' && (
                <div className="absolute top-4 right-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className={`text-[10px] font-semibold ${isDark ? 'text-green-400' : 'text-green-600'}`}>Connected</span>
                  </div>
                </div>
              )}

              {/* Platform icon + name */}
              <div className="flex items-center gap-3 mb-3">
                <div 
                  className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg"
                  style={{ backgroundColor: integration.color }}
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="white">
                    <path d={integration.icon} />
                  </svg>
                </div>
                <div>
                  <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{integration.name}</h3>
                  <span className={`text-[10px] uppercase tracking-wider font-medium px-1.5 py-0.5 rounded ${
                    isDark ? 'bg-white/[0.04] text-slate-500' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {integration.category}
                  </span>
                </div>
              </div>

              <p className={`text-xs leading-relaxed mb-4 line-clamp-2 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>
                {integration.description}
              </p>

              {/* Features */}
              <div className="flex flex-wrap gap-1 mb-4">
                {integration.features.map(f => (
                  <span key={f} className={`text-[9px] px-2 py-0.5 rounded-md font-medium ${
                    isDark ? 'bg-white/[0.04] text-slate-500' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {f}
                  </span>
                ))}
              </div>

              {/* Action */}
              <div className="flex items-center gap-2">
                {status === 'connected' ? (
                  <>
                    <button className={`flex-1 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border transition-colors ${
                      isDark ? 'bg-white/[0.04] border-white/[0.06] text-slate-400 hover:text-white hover:border-white/15' : 'bg-gray-50 border-gray-200 text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}>
                      <ExternalLink className="w-3 h-3" /> Open Dashboard
                    </button>
                    <button 
                      onClick={() => handleDisconnect(integration.id)}
                      className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                        isDark ? 'border-red-500/20 text-red-400 hover:bg-red-500/10' : 'border-red-200 text-red-500 hover:bg-red-50'
                      }`}
                    >
                      Disconnect
                    </button>
                  </>
                ) : status === 'available' ? (
                  <button
                    onClick={() => handleConnect(integration.id)}
                    disabled={isConnecting}
                    className={`flex-1 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      isConnecting
                        ? isDark ? 'bg-[#E8604C]/20 text-[#F2816F]' : 'bg-[#E8604C]/10 text-[#E8604C]'
                        : 'bg-[#E8604C] text-white hover:bg-[#D4503D] shadow-md shadow-[#E8604C]/20 hover:shadow-lg hover:shadow-[#E8604C]/30'
                    }`}
                  >
                    {isConnecting ? (
                      <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Connecting...</>
                    ) : (
                      <><Zap className="w-3 h-3" /> Connect</>
                    )}
                  </button>
                ) : (
                  <button disabled className={`flex-1 py-2.5 rounded-lg text-xs font-medium cursor-not-allowed ${
                    isDark ? 'bg-white/[0.03] text-slate-600' : 'bg-gray-50 text-gray-400'
                  }`}>
                    Coming Soon
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
