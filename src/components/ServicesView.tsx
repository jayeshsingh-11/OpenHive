import { useState, useEffect } from 'react';
import { Check, Star, ArrowRight, Zap, MessageCircle, Users, BarChart3, Shield, Clock, Bot } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface Service {
  id: string;
  name: string;
  tagline: string;
  emoji: string;
  price: number;
  setupFee: number;
  features: string[];
  platforms: string[];
  popular?: boolean;
}

const services: Service[] = [
  {
    id: 'whatsapp', name: 'WhatsApp Bot', tagline: 'Automated customer support on WhatsApp', emoji: '💬',
    price: 15000, setupFee: 10000,
    features: ['24/7 auto-replies', 'FAQ bot training', 'Order status updates', 'Lead capture forms', 'Broadcast messages', 'Multi-language support'],
    platforms: ['WhatsApp Business API'],
  },
  {
    id: 'instagram', name: 'Instagram Bot', tagline: 'DM automation & content management', emoji: '📸',
    price: 10000, setupFee: 8000,
    features: ['Auto DM replies', 'Comment moderation', 'Story mention alerts', 'Lead capture via DM', 'Keyword triggers', 'Content scheduling'],
    platforms: ['Instagram Graph API'],
  },
  {
    id: 'combo', name: 'WhatsApp + Instagram', tagline: 'Complete messaging automation', emoji: '🔥',
    price: 22000, setupFee: 15000, popular: true,
    features: ['Everything in WhatsApp Bot', 'Everything in Instagram Bot', 'Cross-platform analytics', 'Unified inbox', 'Priority support', 'Custom integrations'],
    platforms: ['WhatsApp Business API', 'Instagram Graph API'],
  },
  {
    id: 'discord', name: 'Discord Bot', tagline: 'Community management & moderation', emoji: '🎮',
    price: 8000, setupFee: 5000,
    features: ['Auto-moderation', 'Welcome messages', 'Role management', 'Ticket system', 'FAQ commands', 'Activity tracking'],
    platforms: ['Discord Bot API'],
  },
  {
    id: 'content', name: 'Content Pipeline', tagline: 'AI-powered content creation & scheduling', emoji: '✍️',
    price: 20000, setupFee: 12000,
    features: ['AI content generation', 'Multi-platform posting', 'Content calendar', 'Brand voice training', 'Hashtag optimization', 'Performance analytics'],
    platforms: ['Instagram', 'X/Twitter', 'LinkedIn', 'Facebook'],
  },
  {
    id: 'full', name: 'Full Suite', tagline: 'Everything, everywhere, all at once', emoji: '🚀',
    price: 30000, setupFee: 20000, popular: true,
    features: ['All bots included', 'Content pipeline', 'Custom dashboard', 'Dedicated account manager', 'Weekly reports', 'API access', 'White-label option', 'SLA guarantee'],
    platforms: ['WhatsApp', 'Instagram', 'Discord', 'X', 'Facebook', 'Telegram'],
  },
];

export function ServicesView() {
  const isDark = useTheme();
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Header */}
      <div className={`rounded-2xl border p-6 text-center ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'}`}>
        <h2 className={`text-2xl font-extrabold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>💼 Service Catalog</h2>
        <p className={`text-sm max-w-xl mx-auto ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
          Choose the right AI automation package for your clients. All plans include setup, training, and ongoing support.
        </p>
        <div className="flex items-center justify-center gap-6 mt-4">
          {[
            { icon: Shield, label: '7-day free trial' },
            { icon: Clock, label: '24/7 bot uptime' },
            { icon: Bot, label: 'AI-powered' },
          ].map(b => (
            <div key={b.label} className="flex items-center gap-1.5">
              <b.icon className={`w-3.5 h-3.5 ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`} />
              <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{b.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map(service => (
          <div key={service.id}
            className={`group relative rounded-2xl border p-6 transition-all duration-200 hover:-translate-y-1 flex flex-col ${
              service.popular
                ? isDark 
                  ? 'bg-gradient-to-b from-[#E8604C]/5 to-transparent border-[#E8604C]/20 hover:border-[#E8604C]/40 shadow-lg shadow-[#E8604C]/5'
                  : 'bg-gradient-to-b from-[#FEF2F0] to-white border-[#E8604C]/20 hover:border-[#E8604C]/40 shadow-md shadow-[#E8604C]/10'
                : isDark 
                  ? 'bg-white/[0.03] border-white/[0.06] hover:border-white/15 hover:shadow-xl hover:shadow-black/20'
                  : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
            }`}
          >
            {/* Popular Badge */}
            {service.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/30">
                  <Star className="w-3 h-3" /> Most Popular
                </span>
              </div>
            )}

            <div className={`text-3xl mb-3 ${service.popular ? 'mt-2' : ''}`}>{service.emoji}</div>
            <h3 className={`text-base font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>{service.name}</h3>
            <p className={`text-xs mb-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{service.tagline}</p>

            {/* Pricing */}
            <div className="mb-4">
              <div className="flex items-baseline gap-1">
                <span className={`text-3xl font-extrabold ${isDark ? 'text-white' : 'text-gray-800'}`}>₹{(service.price / 1000).toFixed(0)}K</span>
                <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>/month</span>
              </div>
              <span className={`text-[10px] ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>+ ₹{(service.setupFee / 1000).toFixed(0)}K one-time setup</span>
            </div>

            {/* Features */}
            <div className="flex-1 space-y-2 mb-5">
              {service.features.map(f => (
                <div key={f} className="flex items-start gap-2">
                  <Check className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${
                    service.popular 
                      ? isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'
                      : isDark ? 'text-green-400' : 'text-green-500'
                  }`} />
                  <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{f}</span>
                </div>
              ))}
            </div>

            {/* Platforms */}
            <div className="flex flex-wrap gap-1 mb-4">
              {service.platforms.map(p => (
                <span key={p} className={`text-[9px] px-2 py-0.5 rounded-md font-medium ${
                  isDark ? 'bg-white/[0.04] text-slate-500' : 'bg-gray-100 text-gray-400'
                }`}>{p}</span>
              ))}
            </div>

            {/* CTA */}
            <button className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
              service.popular
                ? 'bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20 hover:bg-[#D4503D] hover:shadow-lg hover:shadow-[#E8604C]/30'
                : isDark 
                  ? 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] hover:text-white border border-white/10'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}>
              Get Started <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className={`rounded-2xl border p-8 text-center ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'}`}>
        <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>Need a Custom Package?</h3>
        <p className={`text-sm mb-4 max-w-md mx-auto ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
          Every business is unique. Let's build a custom automation solution tailored to your client's needs.
        </p>
        <button className="px-6 py-3 rounded-xl text-sm font-semibold bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20 hover:bg-[#D4503D] transition-all">
          <MessageCircle className="w-4 h-4 inline mr-2" />Contact for Custom Plan
        </button>
      </div>
    </div>
  );
}
