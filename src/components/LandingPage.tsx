import { useState, useEffect, useRef } from 'react';
import { Zap, Bot, BarChart3, Shield, ArrowRight, Check, Star, MessageCircle, Users, Globe, Workflow, ChevronRight, Play, Sparkles } from 'lucide-react';

interface LandingPageProps {
  onEnterDashboard: () => void;
}

/* ── Animated Logo ── */
function AnimatedLogo({ className = 'w-20 h-20' }: { className?: string }) {
  return (
    <div className={`${className} relative`} style={{ animation: 'float 3s ease-in-out infinite' }}>
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-lg">
        <circle cx="50" cy="55" r="32" fill="#E8604C" />
        <ellipse cx="50" cy="62" rx="20" ry="16" fill="#F2816F" opacity="0.5" />
        <circle cx="50" cy="32" r="22" fill="#E8604C" />
        {/* Antennae with bounce */}
        <g style={{ animation: 'wiggle 2s ease-in-out infinite' }}>
          <circle cx="42" cy="12" r="5" fill="#E8604C" />
          <circle cx="42" cy="12" r="3" fill="#D4503D" />
          <line x1="42" y1="17" x2="44" y2="24" stroke="#E8604C" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g style={{ animation: 'wiggle 2s ease-in-out infinite 0.3s' }}>
          <circle cx="58" cy="12" r="5" fill="#E8604C" />
          <circle cx="58" cy="12" r="3" fill="#D4503D" />
          <line x1="58" y1="17" x2="56" y2="24" stroke="#E8604C" strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* Eyes - blink */}
        <circle cx="42" cy="28" r="4" fill="white" />
        <circle cx="42" cy="28" r="2" fill="#1a1a2e" style={{ animation: 'blink 3s ease-in-out infinite' }} />
        <circle cx="56" cy="28" r="4" fill="white" />
        <circle cx="56" cy="28" r="2" fill="#1a1a2e" style={{ animation: 'blink 3s ease-in-out infinite' }} />
        <path d="M 45 37 Q 50 42 55 37" stroke="#D4503D" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Wings - flap */}
        <ellipse cx="22" cy="55" rx="10" ry="16" fill="#D4503D" transform="rotate(-10 22 55)" style={{ animation: 'flapLeft 1.5s ease-in-out infinite', transformOrigin: '32px 55px' }} />
        <ellipse cx="78" cy="55" rx="10" ry="16" fill="#D4503D" transform="rotate(10 78 55)" style={{ animation: 'flapRight 1.5s ease-in-out infinite', transformOrigin: '68px 55px' }} />
        <ellipse cx="40" cy="86" rx="8" ry="4" fill="#D4503D" />
        <ellipse cx="60" cy="86" rx="8" ry="4" fill="#D4503D" />
      </svg>
    </div>
  );
}

/* ── Scroll reveal hook ── */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

function RevealSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, visible } = useReveal();
  return (
    <div ref={ref} className={`transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function LandingPage({ onEnterDashboard }: LandingPageProps) {
  const [scrollY, setScrollY] = useState(0);
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [activeDemo, setActiveDemo] = useState(0);
  const [demoStep, setDemoStep] = useState(0);
  const [activeUseCase, setActiveUseCase] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-advance demo steps
  useEffect(() => {
    const timer = setInterval(() => {
      setDemoStep(prev => {
        const maxSteps = demoFlows[activeDemo].steps.length - 1;
        return prev >= maxSteps ? 0 : prev + 1;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [activeDemo]);

  const platforms = ['💬 WhatsApp', '📸 Instagram', '𝕏 Twitter/X', '🎮 Discord', '📘 Facebook', '✈️ Telegram', '💼 LinkedIn', '📊 Sheets'];

  const features = [
    { icon: Bot, title: 'AI-Powered Bots', desc: 'Intelligent chatbots that understand context, handle complex queries, and learn from every conversation.' },
    { icon: Workflow, title: 'No-Code Automations', desc: 'Build Zapier-like workflows visually. Connect triggers and actions across 10+ platforms.' },
    { icon: Users, title: 'Client Management', desc: 'Onboard clients in minutes. Track revenue, messages, and bot performance from one place.' },
    { icon: BarChart3, title: 'Revenue Analytics', desc: 'Real-time MRR tracking, growth charts, and client health scores to scale confidently.' },
    { icon: Globe, title: 'Multi-Platform', desc: 'One dashboard for all platforms — WhatsApp, Instagram, Discord, X, Telegram, and more.' },
    { icon: Shield, title: 'Enterprise Ready', desc: '99.9% uptime, end-to-end encryption, GDPR compliant, and white-label options.' },
  ];

  const demoFlows = [
    { name: 'WhatsApp Auto-Reply', emoji: '💬', desc: 'Customer sends a message → AI understands → sends perfect reply',
      steps: [
        { label: 'Customer Message', icon: '📩', detail: '"Hi, what are your timings today?"', color: '#25D366' },
        { label: 'OpenHive Receives', icon: '🐝', detail: 'Webhook catches the incoming message', color: '#E8604C' },
        { label: 'AI Processes', icon: '🧠', detail: 'GPT reads context + business FAQ database', color: '#6366F1' },
        { label: 'Response Generated', icon: '✨', detail: '"We\'re open 9 AM–10 PM today! 😊"', color: '#F59E0B' },
        { label: 'Reply Sent', icon: '✅', detail: 'Auto-reply delivered in under 2 seconds', color: '#25D366' },
      ],
    },
    { name: 'Instagram Lead Capture', emoji: '📸', desc: 'DM received → saved to sheet → auto-reply sent',
      steps: [
        { label: 'DM Received', icon: '💌', detail: '"I want to order your blue dress"', color: '#E4405F' },
        { label: 'Data Extracted', icon: '📋', detail: 'Name, product interest, contact parsed', color: '#E8604C' },
        { label: 'Saved to Sheets', icon: '📊', detail: 'Lead added to Google Sheets CRM', color: '#34A853' },
        { label: 'Team Notified', icon: '🔔', detail: 'Slack/Discord alert sent to sales team', color: '#5865F2' },
        { label: 'Auto-Reply Sent', icon: '💬', detail: '"Thanks! Our team will reach out in 10 min"', color: '#E4405F' },
      ],
    },
    { name: 'Smart Support Router', emoji: '🧠', desc: 'AI classifies issue → routes to right team → auto-responds',
      steps: [
        { label: 'Ticket Received', icon: '🎫', detail: '"My order #4521 hasn\'t arrived yet"', color: '#E8604C' },
        { label: 'AI Classifies', icon: '🏷️', detail: 'Category: Shipping, Priority: High', color: '#6366F1' },
        { label: 'Sentiment Check', icon: '😤', detail: 'Customer sentiment: Frustrated', color: '#EF4444' },
        { label: 'Routed to Team', icon: '👥', detail: 'Escalated to logistics team + manager CC', color: '#0A66C2' },
        { label: 'Instant Reply', icon: '⚡', detail: '"We\'re tracking your order now. ETA: 2 hrs"', color: '#25D366' },
      ],
    },
  ];

  const useCases = [
    { title: '🍽️ Restaurant', subtitle: 'Sunrise Cafe', problem: 'Missed 40% of WhatsApp inquiries after hours', solution: 'AI bot answers menu, hours, and reservation questions 24/7',
      results: [{ metric: '200+', label: 'queries/day handled' }, { metric: '0%', label: 'messages missed' }, { metric: '₹15K', label: 'saved on staff/mo' }],
      flow: ['Customer asks about menu', 'Bot shows today\'s specials', 'Customer wants to reserve', 'Bot books table & confirms', 'Sends reminder 1hr before'],
    },
    { title: '🏥 Healthcare', subtitle: 'Mehta Dental Clinic', problem: '3 staff members spent 4 hours/day on appointment calls', solution: 'WhatsApp + Instagram bot handles bookings automatically',
      results: [{ metric: '3x', label: 'more appointments' }, { metric: '4 hrs', label: 'saved daily' }, { metric: '₹22K', label: 'monthly revenue' }],
      flow: ['Patient requests appointment', 'Bot checks available slots', 'Patient picks date & time', 'Confirmation + reminder set', 'Follow-up after visit'],
    },
    { title: '👗 E-Commerce', subtitle: 'FashionHub D2C', problem: 'Customer support team overwhelmed with size/shipping queries', solution: 'Multi-platform bot on WhatsApp, Instagram & website',
      results: [{ metric: '85%', label: 'queries auto-resolved' }, { metric: '15K+', label: 'messages/month' }, { metric: '₹30K', label: 'agency revenue' }],
      flow: ['Customer asks about size', 'AI checks size chart + history', 'Recommends perfect fit', 'Customer places order', 'Tracking updates automated'],
    },
    { title: '🎓 Education', subtitle: 'TechStart Academy', problem: 'Discord community was unmoderated, losing students', solution: 'Discord bot for welcome, moderation, and Q&A',
      results: [{ metric: '2x', label: 'student retention' }, { metric: '500+', label: 'auto-answers/week' }, { metric: '₹8K', label: 'monthly plan' }],
      flow: ['New student joins', 'Bot sends welcome + rules', 'Student asks doubt', 'AI answers from course DB', 'Weekly progress report sent'],
    },
  ];

  const plans = [
    { name: 'Starter', price: '2,999', period: '/mo', desc: 'For individuals getting started', features: ['1 AI agent', '2 integrations', '1,000 messages/mo', 'Basic analytics', 'Email support'], popular: false },
    { name: 'Pro', price: '9,999', period: '/mo', desc: 'For growing agencies', features: ['5 AI agents', 'All integrations', 'Unlimited messages', 'Advanced analytics', 'Priority support', 'Client dashboard', 'Custom branding'], popular: true },
    { name: 'Enterprise', price: 'Custom', period: '', desc: 'For large organizations', features: ['Unlimited agents', 'All Pro features', 'Dedicated manager', 'Custom integrations', 'SLA guarantee', 'On-prem option', 'API access', 'White-label'], popular: false },
  ];

  const testimonials = [
    { name: 'Rahul S.', role: 'Cafe Owner', text: "OpenHive's WhatsApp bot handles 200+ customer queries daily. My team can focus on making great coffee.", avatar: 'RS' },
    { name: 'Dr. Priya M.', role: 'Clinic Director', text: "Patient appointment bookings increased 3x since we automated our Instagram and WhatsApp.", avatar: 'PM' },
    { name: 'Ananya G.', role: 'D2C Founder', text: "The no-code builder saved us from hiring 2 extra support agents. ROI in the first week!", avatar: 'AG' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1a1a1a] overflow-x-hidden" style={{ fontFamily: "'Inter', 'system-ui', sans-serif" }}>

      {/* Keyframe Animations */}
      <style>{`
        @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
        @keyframes wiggle { 0%,100% { transform: rotate(0deg); } 25% { transform: rotate(8deg); } 75% { transform: rotate(-8deg); } }
        @keyframes blink { 0%,90%,100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
        @keyframes flapLeft { 0%,100% { transform: rotate(-10deg); } 50% { transform: rotate(-25deg); } }
        @keyframes flapRight { 0%,100% { transform: rotate(10deg); } 50% { transform: rotate(25deg); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes pulse-soft { 0%,100% { opacity:0.4; } 50% { opacity:0.7; } }
        .hover-lift { transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease; }
        .hover-lift:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0,0,0,0.08); }
        .hover-glow:hover { box-shadow: 0 0 0 1px rgba(232,96,76,0.2), 0 8px 30px rgba(232,96,76,0.08); }
        .btn-bounce:hover { animation: btnBounce 0.4s ease; }
        @keyframes btnBounce { 0% { transform:scale(1); } 50% { transform:scale(1.05); } 100% { transform:scale(1); } }
      `}</style>

      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrollY > 50 ? 'bg-[#FAF9F7]/80 backdrop-blur-xl border-b border-[#E8E5E0] shadow-sm py-0' : 'py-1'
      }`}>
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-[#E8604C] flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#1a1a1a] transition-colors group-hover:text-[#E8604C]">OpenHive</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-[13px] text-[#6B6560] font-medium">
            {['Features', 'Pricing', 'Reviews'].map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} className="relative hover:text-[#1a1a1a] transition-colors after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-[#E8604C] after:transition-all after:duration-300 hover:after:w-full">{l}</a>
            ))}
          </div>
          <button onClick={onEnterDashboard} className="px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#1a1a1a] text-white hover:bg-[#E8604C] transition-all duration-300 hover:shadow-md hover:shadow-[#E8604C]/20 btn-bounce">
            Open Dashboard
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        {/* Subtle background orbs */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-[#E8604C]/[0.04] rounded-full blur-[80px]" style={{ animation: 'pulse-soft 4s ease-in-out infinite' }} />
        <div className="absolute bottom-0 left-10 w-96 h-64 bg-amber-200/[0.06] rounded-full blur-[100px]" style={{ animation: 'pulse-soft 5s ease-in-out infinite 1s' }} />

        <div className="max-w-3xl mx-auto text-center relative z-10">
          {/* Animated Logo */}
          <div className="flex justify-center mb-8" style={{ animation: 'slideUp 0.8s ease-out' }}>
            <AnimatedLogo className="w-24 h-24" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0EDE8] text-[11px] font-semibold text-[#6B6560] uppercase tracking-wider mb-8 border border-[#E8E5E0] hover:border-[#E8604C]/30 hover:bg-[#FEF2F0] transition-colors cursor-default"
            style={{ animation: 'slideUp 0.9s ease-out' }}>
            <Sparkles className="w-3 h-3 text-[#E8604C]" /> AI Automation Platform
          </div>

          <h1 className="text-[3.2rem] md:text-[4.2rem] font-extrabold tracking-[-0.03em] leading-[1.08] mb-6 text-[#1a1a1a]"
            style={{ animation: 'slideUp 1s ease-out' }}>
            Automate everything.
            <br />
            <span className="text-[#E8604C] relative">
              Earn while you sleep.
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none" style={{ animation: 'fadeIn 1.5s ease-out 0.5s both' }}>
                <path d="M2 8 Q75 2 150 7 Q225 12 298 4" stroke="#E8604C" strokeWidth="3" strokeLinecap="round" opacity="0.3" />
              </svg>
            </span>
          </h1>

          <p className="text-lg text-[#6B6560] max-w-xl mx-auto mb-10 leading-relaxed font-normal"
            style={{ animation: 'slideUp 1.1s ease-out' }}>
            Build AI chatbots, automate social media, and manage clients — all from one dashboard. Start your automation agency in minutes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14"
            style={{ animation: 'slideUp 1.2s ease-out' }}>
            <button onClick={onEnterDashboard} className="group px-7 py-3.5 rounded-xl text-[15px] font-semibold bg-[#E8604C] text-white hover:bg-[#D4503D] transition-all shadow-sm hover:shadow-lg hover:shadow-[#E8604C]/25 flex items-center gap-2 btn-bounce">
              Get Started Free <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
            <button className="group px-7 py-3.5 rounded-xl text-[15px] font-semibold border border-[#D5D0C8] text-[#4A4540] hover:bg-[#F0EDE8] hover:border-[#C5C0B8] transition-all flex items-center gap-2">
              <Play className="w-3.5 h-3.5 group-hover:scale-125 transition-transform duration-300" /> Watch Demo
            </button>
          </div>

          {/* Platform ticker */}
          <div className="overflow-hidden py-2 relative" style={{ animation: 'fadeIn 1.5s ease-out 0.4s both' }}>
            <div className="flex items-center gap-3 w-max" style={{ animation: 'marquee 25s linear infinite' }}>
              {[...platforms, ...platforms].map((p, i) => (
                <span key={i} className="px-3.5 py-2 rounded-lg bg-white text-[12px] text-[#6B6560] font-medium border border-[#E8E5E0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-[#E8604C]/30 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-default whitespace-nowrap">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 px-6 border-y border-[#E8E5E0] bg-white">
        <RevealSection>
          <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '50K+', label: 'Messages Daily' },
              { value: '99.9%', label: 'Bot Uptime' },
              { value: '10+', label: 'Platforms' },
              { value: '3x', label: 'Revenue Growth' },
            ].map((s, i) => (
              <RevealSection key={s.label} delay={i * 100} className="text-center group cursor-default">
                <div className="text-3xl font-extrabold text-[#1a1a1a] mb-1 group-hover:text-[#E8604C] transition-colors duration-300">{s.value}</div>
                <div className="text-[11px] text-[#9B9590] uppercase tracking-wider font-semibold">{s.label}</div>
              </RevealSection>
            ))}
          </div>
        </RevealSection>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <RevealSection className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-[#1a1a1a]">Everything you need to scale</h2>
            <p className="text-[#9B9590] max-w-md mx-auto text-[15px]">One platform to build, manage, and grow your AI automation business.</p>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <RevealSection key={f.title} delay={i * 80}>
                <div
                  className="group rounded-2xl border border-[#E8E5E0] bg-white p-6 hover-lift hover-glow cursor-default"
                  onMouseEnter={() => setHoveredFeature(i)}
                  onMouseLeave={() => setHoveredFeature(null)}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 ${
                    hoveredFeature === i ? 'bg-[#E8604C] scale-110 shadow-md shadow-[#E8604C]/20' : 'bg-[#FEF2F0]'
                  }`}>
                    <f.icon className={`w-5 h-5 transition-colors duration-300 ${hoveredFeature === i ? 'text-white' : 'text-[#E8604C]'}`} />
                  </div>
                  <h3 className="text-[15px] font-bold mb-2 text-[#1a1a1a] group-hover:text-[#E8604C] transition-colors duration-300">{f.title}</h3>
                  <p className="text-[13px] text-[#9B9590] leading-relaxed">{f.desc}</p>
                  <div className="mt-4 flex items-center gap-1 text-[12px] font-semibold text-[#E8604C] opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                    Learn more <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-white border-y border-[#E8E5E0]">
        <div className="max-w-3xl mx-auto text-center">
          <RevealSection>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-14 text-[#1a1a1a]">How it works</h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { step: '01', title: 'Connect', desc: 'Link your WhatsApp, Instagram, Discord, and other platforms in one click.', emoji: '🔗' },
              { step: '02', title: 'Automate', desc: 'Build workflows visually or pick from 20+ ready-made templates.', emoji: '⚡' },
              { step: '03', title: 'Earn', desc: 'Offer it to clients. Charge setup fees + monthly retainers. Scale infinitely.', emoji: '💰' },
            ].map((s, i) => (
              <RevealSection key={s.step} delay={i * 150} className="relative group cursor-default">
                <div className="text-5xl mb-5 transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6">{s.emoji}</div>
                <div className="text-[#E8604C] text-[11px] font-extrabold uppercase tracking-widest mb-2">Step {s.step}</div>
                <h3 className="text-xl font-bold mb-2 text-[#1a1a1a] group-hover:text-[#E8604C] transition-colors">{s.title}</h3>
                <p className="text-[13px] text-[#9B9590] leading-relaxed">{s.desc}</p>
                {i < 2 && <ChevronRight className="hidden md:block absolute top-12 -right-7 w-5 h-5 text-[#D5D0C8]" />}
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ LIVE AUTOMATION DEMO ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <RevealSection className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FEF2F0] text-[11px] font-semibold text-[#E8604C] uppercase tracking-wider mb-4 border border-[#E8604C]/10">
              <Zap className="w-3 h-3" /> Live Demo
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-[#1a1a1a]">See it in action</h2>
            <p className="text-[#9B9590] max-w-lg mx-auto text-[15px]">Watch how a message flows through OpenHive — from trigger to action — in real time.</p>
          </RevealSection>

          {/* Demo tabs */}
          <RevealSection className="flex flex-wrap justify-center gap-2 mb-10">
            {demoFlows.map((flow, i) => (
              <button key={flow.name} onClick={() => { setActiveDemo(i); setDemoStep(0); }}
                className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-all duration-300 ${
                  activeDemo === i
                    ? 'bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20'
                    : 'bg-white border border-[#E8E5E0] text-[#6B6560] hover:border-[#E8604C]/30 hover:bg-[#FEF2F0]'
                }`}>
                {flow.emoji} {flow.name}
              </button>
            ))}
          </RevealSection>

          {/* Animated flow pipeline */}
          <RevealSection>
            <div className="bg-white rounded-2xl border border-[#E8E5E0] p-8 shadow-sm">
              <p className="text-center text-[13px] text-[#9B9590] mb-8">{demoFlows[activeDemo].desc}</p>

              {/* Steps */}
              <div className="flex flex-col md:flex-row items-stretch gap-3 md:gap-0">
                {demoFlows[activeDemo].steps.map((step, i) => (
                  <div key={i} className="flex-1 flex flex-col md:flex-row items-center">
                    <div className={`w-full md:w-auto flex-1 rounded-xl border-2 p-4 text-center transition-all duration-500 cursor-default ${
                      i <= demoStep
                        ? 'border-current shadow-lg scale-[1.02]'
                        : 'border-[#E8E5E0] opacity-40'
                    }`} style={{ borderColor: i <= demoStep ? step.color : undefined, boxShadow: i === demoStep ? `0 8px 25px ${step.color}15` : undefined }}>
                      <div className={`text-2xl mb-2 transition-transform duration-300 ${i === demoStep ? 'scale-125' : ''}`}>{step.icon}</div>
                      <div className="text-[12px] font-bold text-[#1a1a1a] mb-1">{step.label}</div>
                      <div className={`text-[11px] leading-snug transition-all duration-300 ${i <= demoStep ? 'text-[#6B6560]' : 'text-[#C5C0B8]'}`}>{step.detail}</div>
                    </div>
                    {i < demoFlows[activeDemo].steps.length - 1 && (
                      <div className="hidden md:flex items-center px-1">
                        <div className={`w-6 h-[2px] transition-colors duration-500 ${i < demoStep ? 'bg-[#E8604C]' : 'bg-[#E8E5E0]'}`} />
                        <ChevronRight className={`w-3 h-3 -ml-1 transition-colors duration-500 ${i < demoStep ? 'text-[#E8604C]' : 'text-[#D5D0C8]'}`} />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Progress bar */}
              <div className="mt-6 h-1 bg-[#F0EDE8] rounded-full overflow-hidden">
                <div className="h-full bg-[#E8604C] rounded-full transition-all duration-500 ease-out" style={{ width: `${((demoStep + 1) / demoFlows[activeDemo].steps.length) * 100}%` }} />
              </div>
              <div className="mt-2 text-center text-[11px] text-[#9B9590]">
                Step {demoStep + 1} of {demoFlows[activeDemo].steps.length} — <span className="text-[#E8604C] font-semibold">Average response: 1.8 seconds</span>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ═══ REAL USE CASES ═══ */}
      <section className="py-20 px-6 bg-white border-y border-[#E8E5E0]">
        <div className="max-w-5xl mx-auto">
          <RevealSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-[#1a1a1a]">Real businesses, real <span className="text-[#E8604C]">results</span></h2>
            <p className="text-[#9B9590] max-w-lg mx-auto text-[15px]">See how different industries use OpenHive to automate and grow.</p>
          </RevealSection>

          {/* Industry tabs */}
          <RevealSection className="flex flex-wrap justify-center gap-2 mb-8">
            {useCases.map((uc, i) => (
              <button key={uc.title} onClick={() => setActiveUseCase(i)}
                className={`px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-300 ${
                  activeUseCase === i
                    ? 'bg-[#1a1a1a] text-white shadow-md'
                    : 'bg-[#FAF9F7] border border-[#E8E5E0] text-[#6B6560] hover:border-[#1a1a1a]/20'
                }`}>
                {uc.title}
              </button>
            ))}
          </RevealSection>

          {/* Use case detail */}
          <RevealSection>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left — Problem & Solution */}
              <div className="rounded-2xl border border-[#E8E5E0] bg-[#FAF9F7] p-7">
                <div className="text-[11px] font-bold text-[#9B9590] uppercase tracking-wider mb-2">{useCases[activeUseCase].subtitle}</div>
                <h3 className="text-xl font-bold text-[#1a1a1a] mb-5">{useCases[activeUseCase].title}</h3>

                <div className="space-y-4 mb-6">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0 text-base">❌</div>
                    <div>
                      <div className="text-[11px] font-bold text-red-500 uppercase tracking-wider mb-0.5">Problem</div>
                      <div className="text-[13px] text-[#4A4540]">{useCases[activeUseCase].problem}</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0 text-base">✅</div>
                    <div>
                      <div className="text-[11px] font-bold text-green-600 uppercase tracking-wider mb-0.5">Solution</div>
                      <div className="text-[13px] text-[#4A4540]">{useCases[activeUseCase].solution}</div>
                    </div>
                  </div>
                </div>

                {/* Results */}
                <div className="grid grid-cols-3 gap-3">
                  {useCases[activeUseCase].results.map(r => (
                    <div key={r.label} className="text-center p-3 rounded-xl bg-white border border-[#E8E5E0]">
                      <div className="text-lg font-extrabold text-[#E8604C]">{r.metric}</div>
                      <div className="text-[10px] text-[#9B9590] uppercase tracking-wider font-semibold">{r.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right — Visual flow */}
              <div className="rounded-2xl border border-[#E8E5E0] bg-[#FAF9F7] p-7">
                <div className="text-[11px] font-bold text-[#E8604C] uppercase tracking-wider mb-4">Automation Flow</div>
                <div className="space-y-0">
                  {useCases[activeUseCase].flow.map((step, i) => (
                    <div key={i} className="flex items-start gap-3 group">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-[#E8604C] flex items-center justify-center text-white text-[11px] font-bold shadow-sm group-hover:scale-110 transition-transform">{i + 1}</div>
                        {i < useCases[activeUseCase].flow.length - 1 && <div className="w-[2px] h-8 bg-[#E8E5E0]" />}
                      </div>
                      <div className="pt-1.5 pb-4">
                        <div className="text-[13px] font-semibold text-[#1a1a1a] group-hover:text-[#E8604C] transition-colors">{step}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ═══ TECH ARCHITECTURE ═══ */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <RevealSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-[#1a1a1a]">Under the hood</h2>
            <p className="text-[#9B9590] max-w-lg mx-auto text-[15px]">Built on OpenClaw — our open-source AI agent framework that powers everything.</p>
          </RevealSection>

          <RevealSection>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { icon: '🔌', title: 'Webhook Listeners', desc: 'Real-time webhooks receive messages from every connected platform the instant they arrive.', detail: 'WhatsApp Cloud API, Instagram Graph API, Discord Gateway, Telegram Bot API' },
                { icon: '🧠', title: 'AI Processing Engine', desc: 'Messages are routed to GPT/Claude/Ollama with context from your knowledge base and FAQ docs.', detail: 'RAG pipeline, vector embeddings, conversation memory, intent detection' },
                { icon: '⚡', title: 'Action Executor', desc: 'Sends replies, saves data, notifies teams, and triggers downstream workflows automatically.', detail: 'Retry logic, rate limiting, queue system, parallel execution' },
              ].map((t, i) => (
                <RevealSection key={t.title} delay={i * 120}>
                  <div className="rounded-2xl border border-[#E8E5E0] bg-white p-6 hover-lift group cursor-default h-full">
                    <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{t.icon}</div>
                    <h3 className="text-[15px] font-bold text-[#1a1a1a] mb-2 group-hover:text-[#E8604C] transition-colors">{t.title}</h3>
                    <p className="text-[13px] text-[#9B9590] leading-relaxed mb-3">{t.desc}</p>
                    <div className="text-[11px] text-[#C5C0B8] leading-relaxed italic border-t border-[#F0EDE8] pt-3">{t.detail}</div>
                  </div>
                </RevealSection>
              ))}
            </div>
          </RevealSection>

          {/* Architecture Flow */}
          <RevealSection className="mt-8">
            <div className="bg-white rounded-2xl border border-[#E8E5E0] p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center">
                {[
                  { icon: '📱', label: 'Platform', sub: 'WhatsApp / Insta / Discord' },
                  { icon: '→', label: '', sub: '' },
                  { icon: '🔌', label: 'Webhook', sub: 'Receives in <100ms' },
                  { icon: '→', label: '', sub: '' },
                  { icon: '🧠', label: 'AI Engine', sub: 'Processes + generates' },
                  { icon: '→', label: '', sub: '' },
                  { icon: '⚡', label: 'Actions', sub: 'Reply + save + notify' },
                  { icon: '→', label: '', sub: '' },
                  { icon: '📊', label: 'Dashboard', sub: 'Real-time analytics' },
                ].map((item, i) => (
                  <div key={i} className={item.label ? 'group cursor-default' : ''}>
                    {item.label ? (
                      <>
                        <div className="text-2xl mb-1 group-hover:scale-125 transition-transform">{item.icon}</div>
                        <div className="text-[12px] font-bold text-[#1a1a1a]">{item.label}</div>
                        <div className="text-[10px] text-[#9B9590]">{item.sub}</div>
                      </>
                    ) : (
                      <div className="text-[#D5D0C8] text-lg hidden md:block">→</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <RevealSection className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-[#1a1a1a]">Simple, transparent pricing</h2>
            <p className="text-[#9B9590] text-[15px]">Start free. Scale as you grow. No hidden fees.</p>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {plans.map((plan, idx) => (
              <RevealSection key={plan.name} delay={idx * 120}>
                <div className={`rounded-2xl border p-6 flex flex-col transition-all duration-300 hover-lift ${
                  plan.popular
                    ? 'border-[#E8604C]/30 bg-white shadow-lg shadow-[#E8604C]/5 scale-[1.03] relative hover-glow'
                    : 'border-[#E8E5E0] bg-white hover:border-[#D5D0C8]'
                }`}>
                  {plan.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#E8604C] text-white shadow-sm">
                      <Star className="w-3 h-3" /> Popular
                    </span>
                  )}
                  <h3 className={`text-lg font-bold mb-0.5 text-[#1a1a1a] ${plan.popular ? 'mt-2' : ''}`}>{plan.name}</h3>
                  <p className="text-[12px] text-[#9B9590] mb-4">{plan.desc}</p>
                  <div className="flex items-baseline gap-1 mb-5">
                    <span className="text-3xl font-extrabold text-[#1a1a1a]">₹{plan.price}</span>
                    <span className="text-[13px] text-[#9B9590]">{plan.period}</span>
                  </div>
                  <div className="flex-1 space-y-2 mb-5">
                    {plan.features.map(f => (
                      <div key={f} className="flex items-center gap-2 text-[13px] text-[#6B6560]">
                        <Check className={`w-3.5 h-3.5 flex-shrink-0 ${plan.popular ? 'text-[#E8604C]' : 'text-[#9B9590]'}`} />
                        {f}
                      </div>
                    ))}
                  </div>
                  <button onClick={onEnterDashboard} className={`w-full py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-300 btn-bounce ${
                    plan.popular
                      ? 'bg-[#E8604C] text-white hover:bg-[#D4503D] hover:shadow-md hover:shadow-[#E8604C]/20'
                      : 'bg-[#F0EDE8] text-[#4A4540] hover:bg-[#E8604C] hover:text-white'
                  }`}>
                    Get Started
                  </button>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="reviews" className="py-20 px-6 bg-white border-y border-[#E8E5E0]">
        <div className="max-w-4xl mx-auto">
          <RevealSection className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3 text-[#1a1a1a]">Loved by businesses</h2>
          </RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <RevealSection key={t.name} delay={i * 120}>
                <div className="rounded-2xl border border-[#E8E5E0] bg-[#FAF9F7] p-6 hover-lift group cursor-default">
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} className="w-3.5 h-3.5 fill-amber-400 text-amber-400 transition-transform duration-200 group-hover:scale-110" style={{ transitionDelay: `${j * 50}ms` }} />
                    ))}
                  </div>
                  <p className="text-[13px] text-[#6B6560] leading-relaxed mb-5">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#E8604C] flex items-center justify-center text-[11px] font-bold text-white group-hover:scale-110 group-hover:shadow-md group-hover:shadow-[#E8604C]/20 transition-all duration-300">{t.avatar}</div>
                    <div>
                      <div className="text-[13px] font-semibold text-[#1a1a1a]">{t.name}</div>
                      <div className="text-[11px] text-[#9B9590]">{t.role}</div>
                    </div>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FEF2F0]/30 to-transparent" />
        <RevealSection className="max-w-2xl mx-auto text-center relative z-10">
          <AnimatedLogo className="w-16 h-16 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-[#1a1a1a]">
            Ready to build your <span className="text-[#E8604C]">AI empire</span>?
          </h2>
          <p className="text-[15px] text-[#9B9590] mb-8">Join hundreds of agencies already earning with OpenHive.</p>
          <button onClick={onEnterDashboard} className="group px-8 py-3.5 rounded-xl text-[15px] font-semibold bg-[#E8604C] text-white hover:bg-[#D4503D] transition-all shadow-sm hover:shadow-lg hover:shadow-[#E8604C]/25 btn-bounce">
            Launch Dashboard <ArrowRight className="w-4 h-4 inline ml-1 group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </RevealSection>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-[#E8E5E0]">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-5 h-5 rounded bg-[#E8604C] flex items-center justify-center transition-transform group-hover:rotate-12">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="text-[13px] font-semibold text-[#9B9590] group-hover:text-[#E8604C] transition-colors">OpenHive</span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-[#9B9590] font-medium">
            {['Privacy', 'Terms', 'Contact'].map(l => (
              <span key={l} className="hover:text-[#E8604C] cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
          <p className="text-[11px] text-[#C5C0B8]">© 2026 OpenHive. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
