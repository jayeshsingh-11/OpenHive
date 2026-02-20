import { useState, useEffect } from 'react';
import { FileText, Image as ImageIcon, PenTool, CheckCircle, Loader2, Play, Sparkles, ArrowRight } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

type ContentStage = 'Idea' | 'Drafting' | 'Review' | 'Production' | 'Published';

interface ContentItem {
  id: string;
  title: string;
  stage: ContentStage;
  script: string;
  attachments: string[];
  assignee: 'User' | 'Agent';
}

interface ContentData { items: ContentItem[]; }

const stageConfig: Record<ContentStage, { icon: any; gradient: string; dotColor: string; emoji: string }> = {
  'Idea':       { icon: Sparkles,    gradient: 'from-amber-400 to-orange-500',  dotColor: 'bg-amber-500',   emoji: '💡' },
  'Drafting':   { icon: PenTool,     gradient: 'from-blue-400 to-indigo-500',   dotColor: 'bg-blue-500',    emoji: '✍️' },
  'Review':     { icon: FileText,    gradient: 'from-purple-400 to-violet-500', dotColor: 'bg-purple-500',  emoji: '🔍' },
  'Production': { icon: Play,        gradient: 'from-cyan-400 to-teal-500',     dotColor: 'bg-cyan-500',    emoji: '🎬' },
  'Published':  { icon: CheckCircle, gradient: 'from-[#F2816F] to-green-500', dotColor: 'bg-[#E8604C]', emoji: '🚀' },
};

export function ContentPipeline() {
  const isDark = useTheme();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchContent = async () => {
    try {
      const response = await fetch('/content.json?' + new Date().getTime());
      if (!response.ok) throw new Error('Failed to fetch content');
      const data: ContentData = await response.json();
      setItems(data.items);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching content:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
    const interval = setInterval(fetchContent, 2000);
    return () => clearInterval(interval);
  }, []);

  const saveContent = async (updatedItems: ContentItem[]) => {
    setIsSaving(true);
    try {
      await fetch('/api/content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: updatedItems }) });
      setItems(updatedItems);
      setIsSaving(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Failed to save:', error);
      setIsSaving(false);
    }
  };

  const handleUpdateItem = (updates: Partial<ContentItem>) => {
    if (!selectedItem) return;
    const updated = { ...selectedItem, ...updates };
    setSelectedItem(updated);
    const newItems = items.map(i => i.id === updated.id ? updated : i);
    setItems(newItems);
  };

  const stages: ContentStage[] = ['Idea', 'Drafting', 'Review', 'Production', 'Published'];

  return (
    <>
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Pipeline Progress Stepper */}
      <div className={`rounded-2xl border p-6 ${
        isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white border-gray-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Pipeline Overview</h3>
          <span className={`text-xs font-mono ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{items.length} total items</span>
        </div>
        <div className="flex items-center gap-1">
          {stages.map((stage, i) => {
            const count = items.filter(item => item.stage === stage).length;
            const config = stageConfig[stage];
            return (
              <div key={stage} className="flex items-center flex-1">
                <div className={`flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all ${
                  count > 0
                    ? isDark ? 'bg-white/[0.04] border-white/10' : 'bg-gray-50 border-gray-200'
                    : isDark ? 'bg-transparent border-white/[0.03]' : 'bg-transparent border-gray-100'
                }`}>
                  <span className="text-sm">{config.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className={`text-[10px] font-bold uppercase tracking-wider truncate ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>{stage}</div>
                    <div className={`text-lg font-bold leading-tight ${
                      count > 0 ? (isDark ? 'text-white' : 'text-gray-800') : (isDark ? 'text-slate-700' : 'text-gray-300')
                    }`}>{count}</div>
                  </div>
                </div>
                {i < stages.length - 1 && (
                  <ArrowRight className={`w-3.5 h-3.5 flex-shrink-0 mx-1 ${isDark ? 'text-slate-700' : 'text-gray-300'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage Sections */}
      {stages.map((stage) => {
        const config = stageConfig[stage];
        const stageItems = items.filter(item => item.stage === stage);
        if (!loading && stageItems.length === 0) return null;

        return (
          <div key={stage} className="space-y-3">
            {/* Stage Header */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border ${
                isDark ? 'bg-white/[0.03] border-white/5' : 'bg-gray-50 border-gray-200'
              }`}>
                <div className={`w-2 h-2 rounded-full ${config.dotColor}`} />
                <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-gray-600'}`}>
                  {config.emoji} {stage}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                  isDark ? 'bg-white/5 text-slate-500' : 'bg-gray-200 text-gray-500'
                }`}>
                  {stageItems.length}
                </span>
              </div>
              <div className={`flex-1 h-px ${isDark ? 'bg-white/5' : 'bg-gray-200'}`} />
            </div>

            {/* Content Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {loading ? (
                <div className={`h-36 rounded-xl border animate-pulse ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-gray-50 border-gray-200'}`} />
              ) : (
                stageItems.map(item => (
                  <div 
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`group relative p-4 rounded-xl transition-all duration-200 cursor-pointer hover:-translate-y-0.5 border overflow-hidden ${
                      isDark 
                        ? 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.06] hover:border-white/15 hover:shadow-xl hover:shadow-black/20'
                        : 'bg-white hover:bg-gray-50/80 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
                    }`}
                  >
                    {/* Left accent */}
                    <div className={`absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b ${config.gradient} opacity-40 group-hover:opacity-80 transition-opacity rounded-l-xl`} />
                    
                    <div className="pl-2">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-mono ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>#{item.id}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                          item.assignee === 'Agent' 
                            ? isDark ? 'bg-purple-500/10 border-purple-500/20 text-purple-300' : 'bg-purple-50 border-purple-200 text-purple-600'
                            : isDark ? 'bg-orange-500/10 border-orange-500/20 text-orange-300' : 'bg-orange-50 border-orange-200 text-orange-600'
                        }`}>
                          {item.assignee === 'Agent' ? '🤖 Agent' : '👤 User'}
                        </span>
                      </div>

                      <h3 className={`font-semibold mb-2 line-clamp-2 leading-snug ${
                        isDark ? 'text-slate-200 group-hover:text-white' : 'text-gray-800 group-hover:text-gray-950'
                      }`}>
                        {item.title}
                      </h3>

                      {item.script && (
                        <p className={`text-xs line-clamp-2 font-serif italic mb-3 leading-relaxed ${
                          isDark ? 'text-slate-500' : 'text-gray-400'
                        }`}>
                          {item.script}
                        </p>
                      )}

                      <div className="flex items-center justify-between">
                        {item.attachments.length > 0 ? (
                          <div className="flex -space-x-1">
                            {item.attachments.slice(0, 3).map((_, i) => (
                              <div key={i} className={`w-5 h-5 rounded border-2 ${
                                isDark ? 'bg-slate-700 border-slate-800' : 'bg-gray-200 border-white'
                              }`} />
                            ))}
                            {item.attachments.length > 3 && (
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center text-[7px] font-bold ${
                                isDark ? 'bg-slate-700 border-slate-800 text-slate-400' : 'bg-gray-200 border-white text-gray-500'
                              }`}>+{item.attachments.length - 3}</div>
                            )}
                          </div>
                        ) : <div />}
                        <ArrowRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>

    {/* Editor Modal */}
    {selectedItem && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <div className={`w-full max-w-4xl h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border ${
          isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
        }`}>
          <div className={`p-6 border-b flex justify-between items-center ${
            isDark ? 'border-white/10 bg-slate-900/50' : 'border-gray-100 bg-gray-50'
          }`}>
            <input 
              value={selectedItem.title}
              onChange={(e) => handleUpdateItem({ title: e.target.value })}
              className={`bg-transparent text-xl font-bold focus:outline-none w-full mr-4 ${
                isDark ? 'text-white placeholder:text-slate-600' : 'text-gray-800 placeholder:text-gray-400'
              }`}
              placeholder="Untitled Content"
            />
            <div className="flex gap-4 items-center">
              <select 
                value={selectedItem.stage}
                onChange={(e) => handleUpdateItem({ stage: e.target.value as ContentStage })}
                className={`border text-sm rounded-lg px-3 py-1.5 focus:outline-none ${
                  isDark ? 'bg-slate-800 border-white/10 text-slate-300' : 'bg-white border-gray-200 text-gray-700'
                }`}
              >
                {stages.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button 
                onClick={() => saveContent(items)}
                disabled={isSaving}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 text-white ${
                  isDark ? 'bg-[#D4503D] hover:bg-[#E8604C]' : 'bg-[#E8604C] hover:bg-[#D4503D]'
                }`}
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save & Close"}
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden">
            <div className={`flex-1 p-6 overflow-y-auto border-r ${isDark ? 'border-white/10' : 'border-gray-100'}`}>
              <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
                Script / Body
              </label>
              <textarea 
                value={selectedItem.script}
                onChange={(e) => handleUpdateItem({ script: e.target.value })}
                className={`w-full h-full p-6 rounded-xl border resize-none font-serif text-lg leading-relaxed focus:outline-none ${
                  isDark ? 'bg-slate-950/50 border-white/5 text-slate-300 focus:border-white/10' : 'bg-gray-50 border-gray-200 text-gray-700 focus:border-gray-300'
                }`}
                placeholder="Write your script here..."
              />
            </div>

            <div className={`w-80 p-6 space-y-8 overflow-y-auto ${isDark ? 'bg-slate-950/30' : 'bg-gray-50'}`}>
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Attachments</label>
                <div className="space-y-3">
                  {selectedItem.attachments.map((_, i) => (
                    <div key={i} className={`group relative aspect-video rounded-lg overflow-hidden border ${
                      isDark ? 'bg-slate-800 border-white/5' : 'bg-gray-200 border-gray-300'
                    }`}>
                      <div className={`absolute inset-0 flex items-center justify-center text-xs ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>Image Preview</div>
                      <button 
                        onClick={() => handleUpdateItem({ attachments: selectedItem.attachments.filter((_, idx) => idx !== i) })}
                        className="absolute top-1 right-1 p-1 bg-red-500/80 rounded hover:bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                      >✕</button>
                    </div>
                  ))}
                  <button 
                    onClick={() => { const url = prompt("Enter image URL:"); if (url) handleUpdateItem({ attachments: [...selectedItem.attachments, url] }); }}
                    className={`w-full py-8 border-2 border-dashed rounded-lg transition-all flex flex-col items-center gap-2 ${
                      isDark ? 'border-white/10 text-slate-500 hover:text-slate-300 hover:border-white/20' : 'border-gray-200 text-gray-400 hover:text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <ImageIcon className="w-6 h-6" /><span className="text-xs">Add Image</span>
                  </button>
                </div>
              </div>
              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Assignee</label>
                <select value={selectedItem.assignee} onChange={(e) => handleUpdateItem({ assignee: e.target.value as any })}
                  className={`w-full border rounded-lg px-3 py-2 text-sm ${isDark ? 'bg-slate-800 border-white/10 text-slate-300' : 'bg-white border-gray-200 text-gray-700'}`}
                >
                  <option value="User">User</option>
                  <option value="Agent">Agent</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
