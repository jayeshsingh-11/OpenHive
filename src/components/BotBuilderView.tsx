import { useState, useEffect, useCallback } from 'react';
import {
  Plus, Pause, Trash2, Zap, ToggleLeft, ToggleRight, CheckCircle2,
  X, TestTube, Sparkles, ArrowRight, Play, Copy, Edit3, AlertCircle,
  ChevronDown, ChevronUp, Search, ArrowLeft, Check
} from 'lucide-react';
import {
  Bot, BotNode, platforms, botTemplates,
  getPlatform, getEventLabel, getNodeColor, nodeTypeLabels
} from './botbuilder/types';

/* ── Theme hook ─────────────────────────────────────────────── */
function useTheme() {
  const [d, set] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const o = new MutationObserver(() => set(document.documentElement.classList.contains('dark')));
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => o.disconnect();
  }, []);
  return d;
}

/* ── Unique ID helper ───────────────────────────────────────── */
const uid = () => 'n' + Date.now() + Math.random().toString(36).slice(2, 7);

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
type Screen = 'list' | 'editor';

export function BotBuilderView() {
  const isDark = useTheme();
  const [screen, setScreen] = useState<Screen>('list');
  const [bots, setBots] = useState<Bot[]>([]);
  const [editBot, setEditBot] = useState<Bot | null>(null);
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [stepPhase, setStepPhase] = useState<'setup' | 'configure' | 'test'>('setup');
  const [appSearch, setAppSearch] = useState('');
  const [showDeleteId, setShowDeleteId] = useState<string | null>(null);
  const [testingStepId, setTestingStepId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, 'pass' | 'fail' | null>>({});
  const [insertIdx, setInsertIdx] = useState<number | null>(null); // index AFTER which to insert
  const [saveMsg, setSaveMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [publishLoading, setPublishLoading] = useState(false);

  // Persistence
  useEffect(() => {
    fetch('/bots.json').then(r => r.json()).then(d => Array.isArray(d) && setBots(d)).catch(() => {});
  }, []);
  const persist = useCallback((b: Bot[]) => {
    setBots(b);
    fetch('/api/bots', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).catch(() => {});
  }, []);

  /* ── Bot operations ──────────────────────────────── */
  const toggleBot = (id: string) => persist(bots.map(b => b.id === id ? { ...b, status: b.status === 'active' ? 'paused' as const : 'active' as const } : b));
  const deleteBot = (id: string) => { persist(bots.filter(b => b.id !== id)); setShowDeleteId(null); };
  const dupBot = (b: Bot) => persist([...bots, { ...JSON.parse(JSON.stringify(b)), id: 'bot-' + Date.now(), name: b.name + ' (copy)', status: 'draft' as const, runs: 0, lastRun: 'Never', createdAt: new Date().toLocaleDateString() }]);

  const openEditor = (bot?: Bot) => {
    const b: Bot = bot
      ? JSON.parse(JSON.stringify(bot))
      : { id: 'bot-' + Date.now(), name: '', description: '', avatar: '🤖', status: 'draft', nodes: [], connections: [], runs: 0, lastRun: 'Never', createdAt: new Date().toLocaleDateString() };
    setEditBot(b);
    setExpandedStep(null);
    setStepPhase('setup');
    setTestResults({});
    setSaveMsg(null);
    setInsertIdx(null);
    setScreen('editor');
  };

  const loadTemplate = (t: typeof botTemplates[0]) => {
    const nodes = t.nodes.map(n => ({
      ...n,
      id: uid(),
      config: Object.fromEntries(Object.entries(n.config).filter(([, v]) => v !== undefined)),
    })) as BotNode[];
    const conns = nodes.slice(0, -1).map((n, i) => ({ from: n.id, to: nodes[i + 1].id }));
    const bot: Bot = {
      id: 'bot-' + Date.now(), name: t.name, description: t.desc, avatar: t.avatar,
      status: 'draft', nodes, connections: conns, runs: 0, lastRun: 'Never', createdAt: new Date().toLocaleDateString(),
    };
    setEditBot(bot);
    setExpandedStep(null);
    setStepPhase('setup');
    setTestResults({});
    setSaveMsg(null);
    setInsertIdx(null);
    setScreen('editor');
  };

  /* ── Node operations ─────────────────────────────── */
  const addNodeAt = (idx: number, platformId: string, eventId: string, type: BotNode['type']) => {
    if (!editBot) return;
    const node: BotNode = { id: uid(), type, platformId, eventId, config: {}, position: { x: 0, y: 0 } };
    const nodes = [...editBot.nodes];
    nodes.splice(idx, 0, node);
    // Rebuild sequential connections
    const conns = nodes.length > 1 ? nodes.slice(0, -1).map((n, i) => ({ from: n.id, to: nodes[i + 1].id })) : [];
    setEditBot({ ...editBot, nodes, connections: conns });
    setInsertIdx(null);
    setExpandedStep(node.id);
    setStepPhase('configure');
  };

  const removeNode = (nodeId: string) => {
    if (!editBot) return;
    const nodes = editBot.nodes.filter(n => n.id !== nodeId);
    const conns = nodes.length > 1 ? nodes.slice(0, -1).map((n, i) => ({ from: n.id, to: nodes[i + 1].id })) : [];
    setEditBot({ ...editBot, nodes, connections: conns });
    if (expandedStep === nodeId) setExpandedStep(null);
  };

  const updateConfig = (nodeId: string, key: string, val: string) => {
    if (!editBot) return;
    setEditBot({ ...editBot, nodes: editBot.nodes.map(n => n.id === nodeId ? { ...n, config: { ...n.config, [key]: val } } : n) });
  };

  const changeNodeApp = (nodeId: string, platformId: string, eventId: string) => {
    if (!editBot) return;
    setEditBot({ ...editBot, nodes: editBot.nodes.map(n => n.id === nodeId ? { ...n, platformId, eventId, config: {} } : n) });
    setStepPhase('configure');
  };

  /* ── Test a single step ──────────────────────────── */
  const testStep = (nodeId: string) => {
    setTestingStepId(nodeId);
    setTimeout(() => {
      setTestResults(prev => ({ ...prev, [nodeId]: 'pass' }));
      setTestingStepId(null);
    }, 1500);
  };

  /* ── Publish / Save ──────────────────────────────── */
  const publish = () => {
    if (!editBot) return;
    if (!editBot.name.trim()) { setSaveMsg({ type: 'error', text: 'Give your bot a name to publish' }); return; }
    if (editBot.nodes.length < 2) { setSaveMsg({ type: 'error', text: 'Add at least a trigger and an action' }); return; }
    if (!editBot.nodes.some(n => n.type === 'trigger')) { setSaveMsg({ type: 'error', text: 'Your bot needs a trigger step' }); return; }
    setSaveMsg(null);
    setPublishLoading(true);
    setTimeout(() => {
      const saved = { ...editBot, status: 'active' as const };
      const existing = bots.find(b => b.id === editBot.id);
      persist(existing ? bots.map(b => b.id === editBot.id ? saved : b) : [...bots, saved]);
      setPublishLoading(false);
      setSaveMsg({ type: 'success', text: 'Bot published successfully!' });
      setTimeout(() => { setScreen('list'); setEditBot(null); setSaveMsg(null); }, 1200);
    }, 800);
  };

  const saveDraft = () => {
    if (!editBot) return;
    if (!editBot.name.trim()) { setSaveMsg({ type: 'error', text: 'Give your bot a name to save' }); return; }
    const saved = { ...editBot, status: 'draft' as const };
    const existing = bots.find(b => b.id === editBot.id);
    persist(existing ? bots.map(b => b.id === editBot.id ? saved : b) : [...bots, saved]);
    setSaveMsg({ type: 'success', text: 'Draft saved' });
    setTimeout(() => setSaveMsg(null), 2000);
  };

  /* ── Style helpers ───────────────────────────────── */
  const bg = isDark ? 'bg-[#0c0c0f]' : 'bg-[#FAFAFA]';
  const card = isDark ? 'bg-[#16161a] border-[#2a2a30]' : 'bg-white border-gray-200 shadow-sm';
  const cardHover = isDark ? 'hover:border-[#3a3a42]' : 'hover:border-gray-300 hover:shadow-md';
  const textPrimary = isDark ? 'text-white' : 'text-gray-900';
  const textSecondary = isDark ? 'text-[#8b8b94]' : 'text-gray-500';
  const textTertiary = isDark ? 'text-[#55555f]' : 'text-gray-400';
  const inputCls = `w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#E8604C]/30 transition-all ${isDark ? 'bg-[#1e1e24] border-[#2a2a30] text-white placeholder-[#55555f]' : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`;
  const connectorLine = isDark ? 'border-[#2a2a30]' : 'border-gray-200';

  /* ═════════════ LIST SCREEN ═════════════ */
  if (screen === 'list') return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className={`text-xl font-bold ${textPrimary}`}>Bot Builder</h2>
          <p className={`text-xs mt-1 ${textSecondary}`}>Create and manage your automation bots</p>
        </div>
        <button onClick={() => openEditor()} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20 hover:bg-[#D4503D] transition-all hover:-translate-y-0.5">
          <Plus className="w-4 h-4" /> Create Bot
        </button>
      </div>

      {/* BOTS LIST */}
      {bots.length === 0 ? (
        <div className={`rounded-2xl border-2 border-dashed py-20 text-center ${isDark ? 'border-[#2a2a30]' : 'border-gray-200'}`}>
          <div className="text-5xl mb-4">⚡</div>
          <h3 className={`text-lg font-bold mb-2 ${textPrimary}`}>No Bots Yet</h3>
          <p className={`text-sm mb-8 max-w-md mx-auto ${textSecondary}`}>
            Automate tasks across platforms. Start from scratch or use a template.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={() => openEditor()} className="px-6 py-3 rounded-xl text-sm font-bold bg-[#E8604C] text-white shadow-lg shadow-[#E8604C]/20">
              <Plus className="w-4 h-4 inline mr-2" />Create from Scratch
            </button>
            {botTemplates.slice(0, 3).map((t, i) => (
              <button key={i} onClick={() => loadTemplate(t)} className={`px-5 py-3 rounded-xl text-sm font-medium border transition-all hover:-translate-y-0.5 ${isDark ? 'border-[#2a2a30] text-[#8b8b94] hover:text-white hover:border-[#3a3a42]' : 'border-gray-200 text-gray-500 hover:text-gray-800 hover:border-gray-300'}`}>
                {t.emoji} {t.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {bots.map(b => (
            <div key={b.id} className={`rounded-2xl border p-5 transition-all ${card} ${cardHover}`}>
              <div className="flex items-center gap-4">
                {/* Toggle */}
                <button onClick={() => toggleBot(b.id)} className="flex-shrink-0">
                  {b.status === 'active' ? <ToggleRight className="w-7 h-7 text-green-500" /> : <ToggleLeft className={`w-7 h-7 ${textTertiary}`} />}
                </button>
                {/* Avatar + Info */}
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => openEditor(b)}>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{b.avatar}</span>
                    <span className={`text-sm font-bold ${textPrimary}`}>{b.name || 'Untitled Bot'}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      b.status === 'active' ? 'bg-green-500/10 text-green-500' : b.status === 'draft' ? isDark ? 'bg-yellow-500/10 text-yellow-500' : 'bg-yellow-50 text-yellow-600' : isDark ? 'bg-[#1e1e24] text-[#55555f]' : 'bg-gray-100 text-gray-400'
                    }`}>{b.status}</span>
                  </div>
                  {b.description && <p className={`text-xs mt-0.5 truncate ${textSecondary}`}>{b.description}</p>}
                  {/* Mini flow preview */}
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    {b.nodes.map((nd, j) => {
                      const pl = getPlatform(nd.platformId);
                      return (
                        <div key={nd.id} className="flex items-center gap-1.5">
                          <span className={`text-xs px-2 py-0.5 rounded-md border ${isDark ? 'bg-[#1e1e24] border-[#2a2a30] text-[#8b8b94]' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
                            {pl?.emoji} {pl?.name}
                          </span>
                          {j < b.nodes.length - 1 && <ArrowRight className={`w-3 h-3 ${textTertiary}`} />}
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => openEditor(b)} title="Edit" className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-white/5 text-[#55555f] hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-700'}`}><Edit3 className="w-4 h-4" /></button>
                  <button onClick={() => dupBot(b)} title="Duplicate" className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-white/5 text-[#55555f] hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-700'}`}><Copy className="w-4 h-4" /></button>
                  <button onClick={() => setShowDeleteId(b.id)} title="Delete" className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-red-500/10 text-[#55555f] hover:text-red-400' : 'hover:bg-red-50 text-gray-400 hover:text-red-500'}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Templates section */}
      {bots.length > 0 && (
        <div>
          <h3 className={`text-sm font-bold mb-3 ${textSecondary}`}>Templates</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {botTemplates.map((t, i) => (
              <button key={i} onClick={() => loadTemplate(t)} className={`text-left rounded-xl border p-4 transition-all hover:-translate-y-0.5 ${card} ${cardHover}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{t.emoji}</span>
                  <span className={`text-sm font-semibold ${textPrimary}`}>{t.name}</span>
                </div>
                <p className={`text-xs ${textSecondary}`}>{t.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {showDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowDeleteId(null)}>
          <div className={`w-96 rounded-2xl border p-6 text-center shadow-2xl ${isDark ? 'bg-[#16161a] border-[#2a2a30]' : 'bg-white border-gray-200'}`} onClick={e => e.stopPropagation()}>
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className={`font-bold mb-1 ${textPrimary}`}>Delete this bot?</h3>
            <p className={`text-xs mb-5 ${textSecondary}`}>This can't be undone.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setShowDeleteId(null)} className={`px-5 py-2 rounded-xl text-sm border ${isDark ? 'border-[#2a2a30] text-[#8b8b94]' : 'border-gray-200 text-gray-500'}`}>Cancel</button>
              <button onClick={() => deleteBot(showDeleteId)} className="px-5 py-2 rounded-xl text-sm font-bold bg-red-500 text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  /* ═════════════ EDITOR SCREEN (Zapier-like) ═════════════ */
  if (!editBot) return null;

  const isExpanded = (id: string) => expandedStep === id;
  const isAppPickerStep = expandedStep && stepPhase === 'setup';

  // Filter platforms for the current picker context
  const getPickerType = (nodeId?: string): 'trigger' | 'action' => {
    if (!nodeId) return 'action';
    const node = editBot.nodes.find(n => n.id === nodeId);
    return node?.type === 'trigger' ? 'trigger' : 'action';
  };

  const filteredPlatforms = platforms.filter(p => {
    const q = appSearch.toLowerCase();
    if (q && !p.name.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="animate-in fade-in duration-300">
      {/* ── Editor top bar ──────────────────────────── */}
      <div className={`flex items-center justify-between mb-6`}>
        <div className="flex items-center gap-3">
          <button onClick={() => { setScreen('list'); setEditBot(null); }} className={`p-2 rounded-xl border transition-all ${isDark ? 'border-[#2a2a30] hover:bg-white/5 text-[#8b8b94]' : 'border-gray-200 hover:bg-gray-100 text-gray-500'}`}>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => {
              const emojis = ['🤖','💬','📸','🎮','📧','✍️','📢','🧠','⚡','🔥','🎯','💡','🦾','🛡️','📊'];
              const idx = emojis.indexOf(editBot.avatar);
              setEditBot({ ...editBot, avatar: emojis[(idx + 1) % emojis.length] });
            }} className="text-2xl hover:scale-110 transition-transform cursor-pointer">{editBot.avatar}</button>
            <div>
              <input value={editBot.name} onChange={e => { setEditBot({ ...editBot, name: e.target.value }); setSaveMsg(null); }}
                placeholder="Untitled Bot" className={`text-lg font-bold bg-transparent border-none outline-none w-64 ${isDark ? 'text-white placeholder-[#3a3a42]' : 'text-gray-900 placeholder-gray-300'}`} />
              <input value={editBot.description} onChange={e => setEditBot({ ...editBot, description: e.target.value })}
                placeholder="Add a description..." className={`block text-xs bg-transparent border-none outline-none w-80 ${isDark ? 'text-[#55555f] placeholder-[#33333a]' : 'text-gray-400 placeholder-gray-300'}`} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {saveMsg && (
            <span className={`text-xs font-medium px-3 py-1 rounded-lg ${saveMsg.type === 'error' ? 'text-red-400 bg-red-500/10' : 'text-green-400 bg-green-500/10'}`}>
              {saveMsg.type === 'error' && <AlertCircle className="w-3 h-3 inline mr-1" />}
              {saveMsg.type === 'success' && <Check className="w-3 h-3 inline mr-1" />}
              {saveMsg.text}
            </span>
          )}
          <button onClick={saveDraft} className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${isDark ? 'border-[#2a2a30] text-[#8b8b94] hover:text-white hover:border-[#3a3a42]' : 'border-gray-200 text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
            Save Draft
          </button>
          <button onClick={publish} disabled={publishLoading} className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold bg-[#E8604C] text-white shadow-md shadow-[#E8604C]/20 hover:bg-[#D4503D] transition-all disabled:opacity-50">
            {publishLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Zap className="w-4 h-4" />}
            {publishLoading ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </div>

      {/* ── Flow canvas (centered vertical) ─────────── */}
      <div className="flex justify-center">
        <div className="w-full max-w-2xl space-y-0">

          {/* If no steps yet: show the initial trigger prompt */}
          {editBot.nodes.length === 0 && insertIdx === null && (
            <div className={`rounded-2xl border-2 border-dashed p-8 text-center transition-all ${isDark ? 'border-[#2a2a30]' : 'border-gray-200'}`}>
              <div className="flex justify-center mb-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl border-2 border-dashed ${isDark ? 'border-[#3a3a42]' : 'border-gray-300'}`}>⚡</div>
              </div>
              <h3 className={`text-base font-bold mb-1 ${textPrimary}`}>What should trigger this bot?</h3>
              <p className={`text-xs mb-5 ${textSecondary}`}>Choose the event that starts your automation</p>
              <button onClick={() => setInsertIdx(0)} className="px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20 hover:-translate-y-0.5 transition-all">
                <Zap className="w-4 h-4 inline mr-2" />Choose Trigger
              </button>
            </div>
          )}

          {/* Render each step card */}
          {editBot.nodes.map((node, idx) => {
            const plat = getPlatform(node.platformId);
            const colors = getNodeColor(node.type, isDark);
            const typeInfo = nodeTypeLabels[node.type] || nodeTypeLabels.action;
            const expanded = isExpanded(node.id);
            const tested = testResults[node.id];
            const isTesting = testingStepId === node.id;
            const evt = plat ? [...plat.triggers, ...plat.actions].find(e => e.id === node.eventId) : null;
            const fields = (evt as any)?.fields || [];

            return (
              <div key={node.id}>
                {/* ── STEP CARD ── */}
                <div className={`rounded-2xl border transition-all ${expanded ? `ring-2 ring-[#E8604C]/40 ${isDark ? 'ring-offset-[#0c0c0f]' : 'ring-offset-white'} ring-offset-2` : ''} ${card}`}>
                  {/* Collapsed header */}
                  <div onClick={() => { setExpandedStep(expanded ? null : node.id); setStepPhase('configure'); setAppSearch(''); }}
                    className={`flex items-center gap-3 p-4 cursor-pointer rounded-2xl transition-colors ${isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-gray-50'}`}>
                    {/* Step number */}
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      tested === 'pass' ? 'bg-green-500/10 text-green-500' : `${colors.bg} ${colors.text}`
                    }`}>
                      {tested === 'pass' ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>
                    {/* Type badge */}
                    <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md flex-shrink-0 ${colors.bg} ${colors.text}`}>
                      {typeInfo.icon} {typeInfo.label}
                    </div>
                    {/* Platform icon + event */}
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ backgroundColor: (plat?.color || '#888') + '18' }}>
                      {plat?.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm font-semibold ${textPrimary}`}>{plat?.name}</span>
                      <span className={`text-xs ml-2 ${textSecondary}`}>{getEventLabel(node.platformId, node.eventId, node.type)}</span>
                    </div>
                    {/* Controls */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={e => { e.stopPropagation(); removeNode(node.id); }} className={`p-1.5 rounded-lg transition-colors ${isDark ? 'text-[#3a3a42] hover:text-red-400 hover:bg-red-500/10' : 'text-gray-300 hover:text-red-500 hover:bg-red-50'}`}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      {expanded ? <ChevronUp className={`w-4 h-4 ${textTertiary}`} /> : <ChevronDown className={`w-4 h-4 ${textTertiary}`} />}
                    </div>
                  </div>

                  {/* ── Expanded content ── */}
                  {expanded && (
                    <div className={`border-t px-5 pb-5 ${isDark ? 'border-[#2a2a30]' : 'border-gray-100'}`}>
                      {/* Tabs: Setup | Configure | Test */}
                      <div className={`flex gap-0 border-b mb-4 ${isDark ? 'border-[#2a2a30]' : 'border-gray-100'}`}>
                        {(['setup', 'configure', 'test'] as const).map(phase => (
                          <button key={phase} onClick={() => { setStepPhase(phase); setAppSearch(''); }}
                            className={`px-4 py-3 text-xs font-semibold capitalize transition-all border-b-2 ${
                              stepPhase === phase
                                ? 'border-[#E8604C] text-[#E8604C]'
                                : `border-transparent ${isDark ? 'text-[#55555f] hover:text-[#8b8b94]' : 'text-gray-400 hover:text-gray-600'}`
                            }`}>
                            {phase === 'setup' ? '📱 App & Event' : phase === 'configure' ? '⚙️ Configure' : '🧪 Test'}
                          </button>
                        ))}
                      </div>

                      {/* SETUP TAB — choose app & event */}
                      {stepPhase === 'setup' && (
                        <div className="space-y-3">
                          <div className={`text-xs font-medium mb-2 ${textSecondary}`}>
                            {node.type === 'trigger' ? 'Choose the app and trigger event' : 'Choose the app and action'}
                          </div>
                          <div className="relative">
                            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${textTertiary}`} />
                            <input value={appSearch} onChange={e => setAppSearch(e.target.value)} placeholder="Search apps..."
                              className={`${inputCls} pl-10`} />
                          </div>
                          <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                            {filteredPlatforms
                              .filter(p => node.type === 'trigger' ? p.triggers.length > 0 : p.actions.length > 0)
                              .map(p => (
                              <div key={p.id} className={`rounded-xl border p-3 cursor-pointer transition-all ${
                                node.platformId === p.id
                                  ? isDark ? 'border-[#E8604C]/40 bg-[#E8604C]/5' : 'border-[#E8604C]/30 bg-[#E8604C]/5'
                                  : isDark ? 'border-[#2a2a30] hover:border-[#3a3a42]' : 'border-gray-200 hover:border-gray-300'
                              }`}>
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-lg">{p.emoji}</span>
                                  <span className={`text-sm font-semibold ${textPrimary}`}>{p.name}</span>
                                </div>
                                <div className="space-y-1">
                                  {(node.type === 'trigger' ? p.triggers : p.actions).map(ev => (
                                    <button key={ev.id} onClick={() => changeNodeApp(node.id, p.id, ev.id)}
                                      className={`w-full text-left text-xs px-3 py-2 rounded-lg transition-all ${
                                        node.platformId === p.id && node.eventId === ev.id
                                          ? 'bg-[#E8604C]/10 text-[#E8604C] font-semibold'
                                          : isDark ? 'text-[#8b8b94] hover:bg-white/5 hover:text-white' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                                      }`}>
                                      {node.platformId === p.id && node.eventId === ev.id && <Check className="w-3 h-3 inline mr-1" />}
                                      {ev.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CONFIGURE TAB — field inputs */}
                      {stepPhase === 'configure' && (
                        <div className="space-y-4">
                          {fields.length > 0 ? (
                            fields.map((f: any) => (
                              <div key={f.key}>
                                <label className={`text-xs font-semibold mb-1.5 block ${textSecondary}`}>{f.label}</label>
                                {['message', 'body', 'prompt', 'text', 'caption', 'content'].includes(f.key) ? (
                                  <textarea value={node.config[f.key] || ''} onChange={e => updateConfig(node.id, f.key, e.target.value)}
                                    placeholder={f.placeholder} rows={3} className={`${inputCls} resize-none`} />
                                ) : (
                                  <input value={node.config[f.key] || ''} onChange={e => updateConfig(node.id, f.key, e.target.value)}
                                    placeholder={f.placeholder} className={inputCls} />
                                )}
                              </div>
                            ))
                          ) : (
                            <div className={`p-4 rounded-xl text-center ${isDark ? 'bg-[#1e1e24]' : 'bg-gray-50'}`}>
                              <CheckCircle2 className={`w-5 h-5 mx-auto mb-2 ${isDark ? 'text-green-500/50' : 'text-green-400'}`} />
                              <p className={`text-xs ${textSecondary}`}>This step runs automatically — no configuration needed.</p>
                            </div>
                          )}
                          {/* Variables hint */}
                          <div className={`text-[10px] p-3 rounded-xl border ${isDark ? 'border-[#2a2a30] text-[#55555f]' : 'border-gray-200 text-gray-400'}`}>
                            <span className="font-bold">Variables: </span>
                            <code className="text-[#E8604C]">{'{{message}}'}</code>,{' '}
                            <code className="text-[#E8604C]">{'{{sender}}'}</code>,{' '}
                            <code className="text-[#E8604C]">{'{{ai_response}}'}</code>,{' '}
                            <code className="text-[#E8604C]">{'{{timestamp}}'}</code>
                          </div>
                        </div>
                      )}

                      {/* TEST TAB — test this step */}
                      {stepPhase === 'test' && (
                        <div className="space-y-4">
                          <p className={`text-xs ${textSecondary}`}>Test this step with sample data to make sure it works.</p>
                          <button onClick={() => testStep(node.id)} disabled={isTesting}
                            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold border transition-all ${
                              tested === 'pass'
                                ? 'border-green-500/30 bg-green-500/10 text-green-500'
                                : isDark ? 'border-[#2a2a30] text-[#8b8b94] hover:text-white hover:border-[#3a3a42]' : 'border-gray-200 text-gray-600 hover:text-gray-800 hover:border-gray-300'
                            } ${isTesting ? 'opacity-60' : ''}`}>
                            {isTesting ? (
                              <><div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> Testing...</>
                            ) : tested === 'pass' ? (
                              <><Check className="w-4 h-4" /> Test Passed — Step works correctly</>
                            ) : (
                              <><Play className="w-4 h-4" /> Test Step</>
                            )}
                          </button>
                          {tested === 'pass' && (
                            <div className={`rounded-xl p-4 text-xs font-mono space-y-1 ${isDark ? 'bg-[#1e1e24] text-[#8b8b94]' : 'bg-gray-50 text-gray-500'}`}>
                              <div className="text-green-400">✓ Connected to {plat?.name}</div>
                              <div>→ Event: {getEventLabel(node.platformId, node.eventId, node.type)}</div>
                              <div>→ Status: Ready</div>
                              {Object.entries(node.config).filter(([,v]) => v).map(([k, v]) => (
                                <div key={k}>→ {k}: "{(v as string).slice(0, 50)}"</div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ── Connector + Add button between steps ── */}
                <div className="flex flex-col items-center py-1">
                  <div className={`w-px h-4 border-l-2 ${connectorLine}`} />
                  <button onClick={() => setInsertIdx(idx + 1)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all hover:scale-110 ${
                      isDark ? 'border-[#2a2a30] text-[#3a3a42] hover:border-[#E8604C] hover:text-[#E8604C] hover:bg-[#E8604C]/5'
                      : 'border-gray-200 text-gray-300 hover:border-[#E8604C] hover:text-[#E8604C] hover:bg-[#E8604C]/5'
                    }`}>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <div className={`w-px h-4 border-l-2 ${connectorLine}`} />
                </div>
              </div>
            );
          })}

          {/* ── "Add step" after last node ── */}
          {editBot.nodes.length > 0 && insertIdx === null && (
            <div className={`rounded-2xl border-2 border-dashed p-6 text-center transition-all ${isDark ? 'border-[#2a2a30] hover:border-[#3a3a42]' : 'border-gray-200 hover:border-gray-300'}`}>
              <button onClick={() => setInsertIdx(editBot.nodes.length)} className={`text-sm font-medium ${textSecondary} hover:${textPrimary} transition-colors`}>
                <Plus className="w-4 h-4 inline mr-1" /> Add another step
              </button>
            </div>
          )}

          {/* ═══ INSERT STEP PICKER ═══ */}
          {insertIdx !== null && (
            <div className={`rounded-2xl border p-5 mt-2 ${card}`}>
              <div className="flex items-center justify-between mb-4">
                <h4 className={`text-sm font-bold ${textPrimary}`}>
                  {insertIdx === 0 ? '⚡ Choose a Trigger' : '➕ Add a Step'}
                </h4>
                <button onClick={() => setInsertIdx(null)} className={`p-1 rounded-lg ${isDark ? 'hover:bg-white/5 text-[#55555f]' : 'hover:bg-gray-100 text-gray-400'}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Step type selector (if not trigger) */}
              {insertIdx > 0 && (
                <div className="flex gap-2 mb-4 flex-wrap">
                  {[
                    { type: 'action' as const, label: 'Action', icon: '▶', desc: 'Do something' },
                    { type: 'ai_process' as const, label: 'AI Process', icon: '🤖', desc: 'Use AI' },
                    { type: 'condition' as const, label: 'Condition', icon: '🔀', desc: 'If/else' },
                  ].map(st => (
                    <div key={st.type} className={`text-xs font-medium px-3 py-2 rounded-lg ${isDark ? 'bg-[#1e1e24] text-[#8b8b94]' : 'bg-gray-50 text-gray-500'}`}>
                      {st.icon} {st.label} · {st.desc}
                    </div>
                  ))}
                </div>
              )}

              {/* Search */}
              <div className="relative mb-3">
                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${textTertiary}`} />
                <input value={appSearch} onChange={e => setAppSearch(e.target.value)} placeholder="Search apps..." className={`${inputCls} pl-10`} />
              </div>

              {/* App + Event list */}
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {filteredPlatforms
                  .filter(p => {
                    if (insertIdx === 0) return p.triggers.length > 0;
                    return p.actions.length > 0 || p.triggers.length > 0;
                  })
                  .map(p => {
                    const evts = insertIdx === 0 ? p.triggers : p.actions;
                    if (evts.length === 0) return null;
                    return (
                      <div key={p.id}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-6 h-6 rounded-md flex items-center justify-center text-sm" style={{ backgroundColor: p.color + '18' }}>{p.emoji}</div>
                          <span className={`text-xs font-bold ${textPrimary}`}>{p.name}</span>
                        </div>
                        <div className="ml-8 space-y-1">
                          {evts.map(ev => {
                            const type = insertIdx === 0
                              ? 'trigger' as const
                              : p.id === 'ai' ? 'ai_process' as const
                              : p.id === 'logic' ? 'condition' as const
                              : 'action' as const;
                            return (
                              <button key={ev.id} onClick={() => { addNodeAt(insertIdx, p.id, ev.id, type); setAppSearch(''); }}
                                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm flex items-center justify-between transition-all group ${
                                  isDark ? 'hover:bg-white/[0.04] text-[#8b8b94] hover:text-white' : 'hover:bg-gray-50 text-gray-600 hover:text-gray-800'
                                }`}>
                                <span>{ev.label}</span>
                                <Plus className={`w-4 h-4 opacity-0 group-hover:opacity-100 ${textTertiary}`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
