import { useState, useEffect } from 'react';
import { Plus, Play, Pause, Trash2, ChevronDown, ArrowDown, Zap, Clock, Search, ToggleLeft, ToggleRight, Copy, MoreVertical, CheckCircle2, AlertCircle } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface Platform {
  id: string; name: string; color: string; icon: string; emoji: string;
  triggers: { id: string; label: string }[];
  actions: { id: string; label: string }[];
}

const platforms: Platform[] = [
  { id: 'whatsapp', name: 'WhatsApp', color: '#25D366', emoji: '💬', icon: '',
    triggers: [{ id: 'msg_received', label: 'Message Received' }, { id: 'keyword', label: 'Keyword Detected' }, { id: 'new_contact', label: 'New Contact' }],
    actions: [{ id: 'send_msg', label: 'Send Message' }, { id: 'send_template', label: 'Send Template' }, { id: 'add_label', label: 'Add Label' }],
  },
  { id: 'instagram', name: 'Instagram', color: '#E4405F', emoji: '📸', icon: '',
    triggers: [{ id: 'dm_received', label: 'DM Received' }, { id: 'new_follower', label: 'New Follower' }, { id: 'mention', label: 'Mentioned in Story' }, { id: 'comment', label: 'New Comment' }],
    actions: [{ id: 'reply_dm', label: 'Reply to DM' }, { id: 'post', label: 'Create Post' }, { id: 'reply_comment', label: 'Reply to Comment' }],
  },
  { id: 'discord', name: 'Discord', color: '#5865F2', emoji: '🎮', icon: '',
    triggers: [{ id: 'msg', label: 'Message in Channel' }, { id: 'join', label: 'Member Joined' }, { id: 'reaction', label: 'Reaction Added' }],
    actions: [{ id: 'send', label: 'Send Message' }, { id: 'role', label: 'Assign Role' }, { id: 'create_thread', label: 'Create Thread' }],
  },
  { id: 'x', name: 'X (Twitter)', color: '#000', emoji: '𝕏', icon: '',
    triggers: [{ id: 'mention', label: 'Mentioned' }, { id: 'dm', label: 'DM Received' }, { id: 'keyword', label: 'Keyword Tracked' }],
    actions: [{ id: 'tweet', label: 'Post Tweet' }, { id: 'reply', label: 'Reply to Tweet' }, { id: 'dm', label: 'Send DM' }],
  },
  { id: 'email', name: 'Email', color: '#EA4335', emoji: '📧', icon: '',
    triggers: [{ id: 'received', label: 'Email Received' }, { id: 'opened', label: 'Email Opened' }],
    actions: [{ id: 'send', label: 'Send Email' }, { id: 'forward', label: 'Forward Email' }],
  },
  { id: 'telegram', name: 'Telegram', color: '#26A5E4', emoji: '✈️', icon: '',
    triggers: [{ id: 'msg', label: 'Message Received' }, { id: 'command', label: 'Bot Command' }],
    actions: [{ id: 'send', label: 'Send Message' }, { id: 'send_photo', label: 'Send Photo' }],
  },
  { id: 'sheets', name: 'Google Sheets', color: '#34A853', emoji: '📊', icon: '',
    triggers: [{ id: 'new_row', label: 'New Row Added' }],
    actions: [{ id: 'add_row', label: 'Add Row' }, { id: 'update_row', label: 'Update Row' }],
  },
  { id: 'webhook', name: 'Webhook', color: '#6366F1', emoji: '🔗', icon: '',
    triggers: [{ id: 'incoming', label: 'Incoming Webhook' }],
    actions: [{ id: 'outgoing', label: 'Send Webhook' }],
  },
  { id: 'ai', name: 'AI / OpenHive', color: '#E8604C', emoji: '🤖', icon: '',
    triggers: [],
    actions: [{ id: 'generate', label: 'Generate AI Response' }, { id: 'summarize', label: 'Summarize Text' }, { id: 'translate', label: 'Translate Text' }, { id: 'sentiment', label: 'Analyze Sentiment' }],
  },
  { id: 'schedule', name: 'Schedule', color: '#F59E0B', emoji: '⏰', icon: '',
    triggers: [{ id: 'cron', label: 'Every X minutes' }, { id: 'daily', label: 'Daily at time' }, { id: 'weekly', label: 'Weekly on day' }],
    actions: [{ id: 'delay', label: 'Wait / Delay' }],
  },
];

interface WorkflowStep { id: string; type: 'trigger' | 'action'; platformId: string; eventId: string; config: Record<string, string>; }
interface Workflow { id: string; name: string; steps: WorkflowStep[]; active: boolean; runs: number; lastRun: string; }

const templates: { name: string; desc: string; emoji: string; steps: WorkflowStep[] }[] = [
  { name: 'WhatsApp Auto-Reply', desc: 'Reply to customer messages with AI', emoji: '💬',
    steps: [
      { id: '1', type: 'trigger', platformId: 'whatsapp', eventId: 'msg_received', config: {} },
      { id: '2', type: 'action', platformId: 'ai', eventId: 'generate', config: { prompt: 'Reply helpfully to: {{message}}' } },
      { id: '3', type: 'action', platformId: 'whatsapp', eventId: 'send_msg', config: { message: '{{ai_response}}' } },
    ],
  },
  { name: 'Instagram Lead Capture', desc: 'Save new DMs to Google Sheets', emoji: '📸',
    steps: [
      { id: '1', type: 'trigger', platformId: 'instagram', eventId: 'dm_received', config: {} },
      { id: '2', type: 'action', platformId: 'sheets', eventId: 'add_row', config: { sheet: 'Leads', data: '{{sender}}, {{message}}' } },
      { id: '3', type: 'action', platformId: 'instagram', eventId: 'reply_dm', config: { message: 'Thanks for reaching out! We\'ll get back to you soon.' } },
    ],
  },
  { name: 'Discord Welcome Bot', desc: 'Welcome new members with a message', emoji: '🎮',
    steps: [
      { id: '1', type: 'trigger', platformId: 'discord', eventId: 'join', config: {} },
      { id: '2', type: 'action', platformId: 'discord', eventId: 'send', config: { message: 'Welcome {{user}}! 🎉 Check out #rules' } },
      { id: '3', type: 'action', platformId: 'discord', eventId: 'role', config: { role: 'New Member' } },
    ],
  },
  { name: 'Daily Content Post', desc: 'AI generates and posts daily', emoji: '✍️',
    steps: [
      { id: '1', type: 'trigger', platformId: 'schedule', eventId: 'daily', config: { time: '09:00' } },
      { id: '2', type: 'action', platformId: 'ai', eventId: 'generate', config: { prompt: 'Write a short engaging social media post about {{topic}}' } },
      { id: '3', type: 'action', platformId: 'instagram', eventId: 'post', config: { caption: '{{ai_response}}' } },
    ],
  },
  { name: 'Multi-Platform Broadcast', desc: 'Send message everywhere at once', emoji: '📢',
    steps: [
      { id: '1', type: 'trigger', platformId: 'webhook', eventId: 'incoming', config: {} },
      { id: '2', type: 'action', platformId: 'whatsapp', eventId: 'send_template', config: {} },
      { id: '3', type: 'action', platformId: 'discord', eventId: 'send', config: {} },
      { id: '4', type: 'action', platformId: 'email', eventId: 'send', config: {} },
    ],
  },
  { name: 'Smart Support Router', desc: 'AI analyzes and routes to right team', emoji: '🧠',
    steps: [
      { id: '1', type: 'trigger', platformId: 'whatsapp', eventId: 'msg_received', config: {} },
      { id: '2', type: 'action', platformId: 'ai', eventId: 'sentiment', config: {} },
      { id: '3', type: 'action', platformId: 'ai', eventId: 'generate', config: { prompt: 'Categorize this support request' } },
      { id: '4', type: 'action', platformId: 'discord', eventId: 'create_thread', config: { channel: '#support' } },
    ],
  },
];

const sampleWorkflows: Workflow[] = [
  { id: 'w1', name: 'WhatsApp Auto-Reply (Sunrise Cafe)', steps: templates[0].steps, active: true, runs: 4520, lastRun: '2 min ago' },
  { id: 'w2', name: 'Instagram Lead Capture (FashionHub)', steps: templates[1].steps, active: true, runs: 892, lastRun: '15 min ago' },
  { id: 'w3', name: 'Discord Welcome (TechStart)', steps: templates[2].steps, active: true, runs: 234, lastRun: '1 hr ago' },
  { id: 'w4', name: 'Daily Content Post (Dr. Mehta)', steps: templates[3].steps, active: false, runs: 45, lastRun: 'Yesterday' },
];

export function AutomationsView() {
  const isDark = useTheme();
  const [tab, setTab] = useState<'workflows' | 'templates' | 'builder'>('workflows');
  const [workflows, setWorkflows] = useState(sampleWorkflows);
  const [buildSteps, setBuildSteps] = useState<WorkflowStep[]>([]);
  const [buildName, setBuildName] = useState('');
  const [showPlatformPicker, setShowPlatformPicker] = useState<{ forIndex: number; type: 'trigger' | 'action' } | null>(null);

  const getPlatform = (id: string) => platforms.find(p => p.id === id);
  const getEventLabel = (platformId: string, eventId: string, type: 'trigger' | 'action') => {
    const p = getPlatform(platformId);
    if (!p) return eventId;
    const list = type === 'trigger' ? p.triggers : p.actions;
    return list.find(e => e.id === eventId)?.label || eventId;
  };

  const toggleWorkflow = (id: string) => {
    setWorkflows(prev => prev.map(w => w.id === id ? { ...w, active: !w.active } : w));
  };

  const addStep = (platformId: string, eventId: string, type: 'trigger' | 'action') => {
    setBuildSteps(prev => [...prev, { id: Date.now().toString(), type, platformId, eventId, config: {} }]);
    setShowPlatformPicker(null);
  };

  const removeStep = (id: string) => setBuildSteps(prev => prev.filter(s => s.id !== id));

  const loadTemplate = (t: typeof templates[0]) => {
    setBuildSteps(t.steps);
    setBuildName(t.name);
    setTab('builder');
  };

  const saveWorkflow = () => {
    if (!buildName.trim() || buildSteps.length < 2) return;
    setWorkflows(prev => [...prev, { id: Date.now().toString(), name: buildName, steps: buildSteps, active: true, runs: 0, lastRun: 'Never' }]);
    setBuildSteps([]);
    setBuildName('');
    setTab('workflows');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Header */}
      <div className={`rounded-2xl border p-6 ${isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className={`text-lg font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>⚡ Automations</h2>
            <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Create no-code workflows — connect triggers and actions like Zapier</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className={`text-2xl font-bold ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`}>{workflows.filter(w => w.active).length}</div>
              <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>Active</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{workflows.reduce((s, w) => s + w.runs, 0).toLocaleString()}</div>
              <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>Total Runs</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {([
          { id: 'workflows', label: 'My Workflows', icon: '⚙️' },
          { id: 'templates', label: 'Templates', icon: '📋' },
          { id: 'builder', label: '+ Build New', icon: '🔨' },
        ] as const).map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              tab === t.id
                ? 'bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20'
                : isDark ? 'bg-white/[0.03] text-slate-400 hover:text-white border border-white/5' : 'bg-gray-50 text-gray-500 hover:text-gray-800 border border-gray-200'
            }`}
          >{t.icon} {t.label}</button>
        ))}
      </div>

      {/* My Workflows */}
      {tab === 'workflows' && (
        <div className="space-y-3">
          {workflows.map(w => (
            <div key={w.id} className={`rounded-2xl border p-5 transition-all hover:-translate-y-0.5 ${
              isDark ? 'bg-white/[0.03] border-white/[0.06] hover:border-white/15' : 'bg-white border-gray-200 shadow-sm hover:shadow-md'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleWorkflow(w.id)} className="transition-colors">
                    {w.active ? <ToggleRight className="w-6 h-6 text-[#E8604C]" /> : <ToggleLeft className={`w-6 h-6 ${isDark ? 'text-slate-600' : 'text-gray-300'}`} />}
                  </button>
                  <div>
                    <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{w.name}</h3>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className={`text-[10px] ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{w.runs.toLocaleString()} runs</span>
                      <span className={`text-[10px] ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>• Last: {w.lastRun}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                    w.active ? isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-50 text-green-600' : isDark ? 'bg-slate-800 text-slate-500' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {w.active ? <><CheckCircle2 className="w-3 h-3" /> Active</> : <><Pause className="w-3 h-3" /> Paused</>}
                  </span>
                </div>
              </div>
              {/* Step visualization */}
              <div className="flex items-center gap-2 flex-wrap">
                {w.steps.map((step, i) => {
                  const plat = getPlatform(step.platformId);
                  return (
                    <div key={step.id} className="flex items-center gap-2">
                      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                        step.type === 'trigger'
                          ? isDark ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-600'
                          : isDark ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600'
                      }`}>
                        <span>{plat?.emoji}</span>
                        <span>{getEventLabel(step.platformId, step.eventId, step.type)}</span>
                      </div>
                      {i < w.steps.length - 1 && <ArrowDown className={`w-3 h-3 rotate-[-90deg] ${isDark ? 'text-slate-600' : 'text-gray-300'}`} />}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Templates */}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((t, i) => (
            <div key={i} className={`group rounded-2xl border p-5 transition-all hover:-translate-y-1 cursor-pointer ${
              isDark ? 'bg-white/[0.03] border-white/[0.06] hover:border-white/15 hover:shadow-xl hover:shadow-black/20' : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
            }`} onClick={() => loadTemplate(t)}>
              <div className="text-3xl mb-3">{t.emoji}</div>
              <h3 className={`text-sm font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>{t.name}</h3>
              <p className={`text-xs mb-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{t.desc}</p>
              <div className="flex items-center gap-1 mb-4">
                {t.steps.map((s, j) => {
                  const p = getPlatform(s.platformId);
                  return (
                    <div key={j} className="flex items-center gap-1">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs border ${
                        isDark ? 'bg-white/[0.04] border-white/5' : 'bg-gray-50 border-gray-200'
                      }`}>{p?.emoji}</span>
                      {j < t.steps.length - 1 && <ArrowDown className={`w-3 h-3 rotate-[-90deg] ${isDark ? 'text-slate-700' : 'text-gray-300'}`} />}
                    </div>
                  );
                })}
              </div>
              <button className={`w-full py-2 rounded-lg text-xs font-semibold transition-all opacity-0 group-hover:opacity-100 ${
                'bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20'
              }`}>Use Template</button>
            </div>
          ))}
        </div>
      )}

      {/* Builder */}
      {tab === 'builder' && (
        <div className="space-y-4">
          {/* Workflow Name */}
          <input 
            value={buildName} onChange={e => setBuildName(e.target.value)}
            placeholder="Name your automation..." 
            className={`w-full px-5 py-3 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 ${
              isDark ? 'bg-white/[0.03] border-white/5 text-white placeholder-slate-600 focus:ring-[#E8604C]/20' : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400 focus:ring-[#E8604C]/20 shadow-sm'
            }`}
          />

          {/* Steps */}
          <div className="space-y-3">
            {buildSteps.map((step, i) => {
              const plat = getPlatform(step.platformId);
              return (
                <div key={step.id}>
                  <div className={`rounded-2xl border p-4 flex items-center gap-4 ${
                    isDark ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'
                  }`}>
                    <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${
                      step.type === 'trigger' ? isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600' : isDark ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-600'
                    }`}>{step.type === 'trigger' ? '⚡ Trigger' : '▶ Action'}</div>
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: plat?.color + '20' }}>{plat?.emoji}</div>
                    <div className="flex-1">
                      <div className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{plat?.name}</div>
                      <div className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{getEventLabel(step.platformId, step.eventId, step.type)}</div>
                    </div>
                    <button onClick={() => removeStep(step.id)} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-slate-600 hover:text-red-400 hover:bg-red-500/10' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {i < buildSteps.length - 1 && (
                    <div className="flex justify-center py-1"><ArrowDown className={`w-4 h-4 ${isDark ? 'text-slate-700' : 'text-gray-300'}`} /></div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Step Buttons */}
          <div className="flex justify-center gap-3">
            {buildSteps.length === 0 ? (
              <button onClick={() => setShowPlatformPicker({ forIndex: 0, type: 'trigger' })}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border-2 border-dashed transition-all hover:-translate-y-0.5 ${
                  isDark ? 'border-white/10 text-slate-400 hover:border-[#E8604C]/40 hover:text-white' : 'border-gray-300 text-gray-400 hover:border-[#E8604C]/40 hover:text-gray-700'
                }`}
              >
                <Zap className="w-4 h-4" /> Add Trigger (When this happens...)
              </button>
            ) : (
              <button onClick={() => setShowPlatformPicker({ forIndex: buildSteps.length, type: 'action' })}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border-2 border-dashed transition-all hover:-translate-y-0.5 ${
                  isDark ? 'border-white/10 text-slate-400 hover:border-[#E8604C]/40 hover:text-white' : 'border-gray-300 text-gray-400 hover:border-[#E8604C]/40 hover:text-gray-700'
                }`}
              >
                <Plus className="w-4 h-4" /> Add Action (Then do this...)
              </button>
            )}
          </div>

          {/* Save */}
          {buildSteps.length >= 2 && (
            <div className="flex justify-center pt-4">
              <button onClick={saveWorkflow}
                className="px-8 py-3 rounded-xl text-sm font-bold bg-[#E8604C] text-white shadow-lg shadow-[#E8604C]/25 hover:bg-[#D4503D] transition-all hover:-translate-y-0.5"
              >
                <Zap className="w-4 h-4 inline mr-2" /> Save & Activate Automation
              </button>
            </div>
          )}
        </div>
      )}

      {/* Platform Picker Modal */}
      {showPlatformPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setShowPlatformPicker(null)}>
          <div className={`w-full max-w-lg max-h-[80vh] rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border flex flex-col ${
            isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
          }`} onClick={e => e.stopPropagation()}>
            <div className={`px-6 py-4 border-b ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
              <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                {showPlatformPicker.type === 'trigger' ? '⚡ Choose a Trigger' : '▶ Choose an Action'}
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
                {showPlatformPicker.type === 'trigger' ? 'What should start this automation?' : 'What should happen next?'}
              </p>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              {platforms.filter(p => showPlatformPicker.type === 'trigger' ? p.triggers.length > 0 : p.actions.length > 0).map(plat => (
                <div key={plat.id}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{plat.emoji}</span>
                    <span className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{plat.name}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 ml-7">
                    {(showPlatformPicker.type === 'trigger' ? plat.triggers : plat.actions).map(ev => (
                      <button key={ev.id} onClick={() => addStep(plat.id, ev.id, showPlatformPicker.type)}
                        className={`text-left px-4 py-2.5 rounded-xl text-sm transition-all ${
                          isDark ? 'bg-white/[0.03] hover:bg-white/[0.08] text-slate-300 hover:text-white' : 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800'
                        }`}
                      >{ev.label}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
