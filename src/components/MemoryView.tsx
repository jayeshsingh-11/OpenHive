import { useState, useEffect } from 'react';
import { Search, FileText, Tag, Clock, Plus, Loader2, Brain, BookOpen, Sparkles, Archive } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

interface Memory {
  id: string;
  title: string;
  type: string;
  content: string;
  tags: string[];
  date: string;
}

interface MemoryData { memories: Memory[]; }

const typeEmoji: Record<string, string> = {
  'note': '📝', 'document': '📄', 'knowledge': '🧠', 'idea': '💡',
  'decision': '⚖️', 'reference': '📚', 'log': '📋', 'snippet': '✂️',
};

export function MemoryView() {
  const isDark = useTheme();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);

  const fetchMemories = async () => {
    try {
      const response = await fetch('/memories.json?' + new Date().getTime());
      if (!response.ok) throw new Error('Failed to fetch memories');
      const data: MemoryData = await response.json();
      setMemories(data.memories);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching memories:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
    const interval = setInterval(fetchMemories, 5000);
    return () => clearInterval(interval);
  }, []);

  const uniqueTypes = [...new Set(memories.map(m => m.type))];
  const allTags = [...new Set(memories.flatMap(m => m.tags))];

  const filteredMemories = memories.filter(memory => {
    const matchesSearch = !searchQuery || 
      memory.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memory.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      memory.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = !filterType || memory.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Stats Overview */}
      <div className={`rounded-2xl border p-5 ${isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white border-gray-200 shadow-sm'}`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Memories', value: memories.length, icon: Brain, color: isDark ? 'text-purple-400' : 'text-purple-500', bg: isDark ? 'bg-purple-500/10' : 'bg-purple-50' },
            { label: 'Types', value: uniqueTypes.length, icon: Archive, color: isDark ? 'text-blue-400' : 'text-blue-500', bg: isDark ? 'bg-blue-500/10' : 'bg-blue-50' },
            { label: 'Tags', value: allTags.length, icon: Tag, color: isDark ? 'text-amber-400' : 'text-amber-500', bg: isDark ? 'bg-amber-500/10' : 'bg-amber-50' },
            { label: 'Knowledge', value: memories.filter(m => m.type.toLowerCase() === 'knowledge').length, icon: BookOpen, color: isDark ? 'text-[#F2816F]' : 'text-[#E8604C]', bg: isDark ? 'bg-[#E8604C]/10' : 'bg-[#FEF2F0]' },
          ].map(s => (
            <div key={s.label} className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
              isDark ? 'bg-white/[0.02] border-white/[0.04]' : 'bg-gray-50/50 border-gray-100'
            }`}>
              <div className={`p-2 rounded-lg ${s.bg}`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div>
                <div className={`text-xl font-bold leading-tight ${isDark ? 'text-white' : 'text-gray-800'}`}>{s.value}</div>
                <div className={`text-[10px] uppercase tracking-wider font-medium ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className={`h-4 w-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
          </div>
          <input 
            type="text"
            className={`block w-full pl-11 pr-4 py-3 rounded-xl transition-all focus:outline-none focus:ring-2 border text-sm ${
              isDark 
                ? 'bg-slate-900/50 border-white/5 text-slate-200 placeholder-slate-600 focus:ring-[#E8604C]/30'
                : 'bg-white border-gray-200 text-gray-800 placeholder-gray-400 focus:ring-[#E8604C]/20 shadow-sm'
            }`}
            placeholder="Search memories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {/* Type Filter Chips */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button 
            onClick={() => setFilterType(null)}
            className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
              !filterType
                ? isDark ? 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#F2816F]' : 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#E8604C]'
                : isDark ? 'bg-white/[0.03] border-white/5 text-slate-500 hover:text-slate-300' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600'
            }`}
          >All</button>
          {uniqueTypes.slice(0, 4).map(type => (
            <button 
              key={type}
              onClick={() => setFilterType(filterType === type ? null : type)}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
                filterType === type
                  ? isDark ? 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#F2816F]' : 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#E8604C]'
                  : isDark ? 'bg-white/[0.03] border-white/5 text-slate-500 hover:text-slate-300' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600'
              }`}
            >{typeEmoji[type.toLowerCase()] || '📎'} {type}</button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className={`text-xs font-medium ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
        Showing {filteredMemories.length} of {memories.length} memories
        {filterType && <span> • filtered by <span className={isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}>{filterType}</span></span>}
      </div>

      {/* Memory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={`h-48 rounded-2xl border animate-pulse ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-gray-50 border-gray-200'}`} />
          ))
        ) : (
          filteredMemories.map(memory => (
            <div 
              key={memory.id}
              onClick={() => setSelectedMemory(memory)}
              className={`group relative p-5 rounded-2xl transition-all duration-200 cursor-pointer hover:-translate-y-0.5 border overflow-hidden ${
                isDark 
                  ? 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.06] hover:border-white/15 hover:shadow-xl hover:shadow-black/20'
                  : 'bg-white hover:bg-gray-50/80 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
              }`}
            >
              {/* Decorative glow */}
              <div className={`absolute -right-8 -top-8 w-28 h-28 rounded-full blur-3xl transition-all ${
                isDark ? 'bg-purple-500/5 group-hover:bg-purple-500/10' : 'bg-[#E8604C]/3 group-hover:bg-[#E8604C]/8'
              }`} />
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                    isDark 
                      ? 'bg-white/[0.04] text-[#F2816F] border-[#E8604C]/20'
                      : 'bg-[#FEF2F0] text-[#E8604C] border-[#E8604C]/15'
                  }`}>
                    {typeEmoji[memory.type.toLowerCase()] || '📎'} {memory.type}
                  </span>
                  <span className={`text-[10px] flex items-center gap-1 ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                    <Clock className="w-3 h-3" />
                    {new Date(memory.date).toLocaleDateString()}
                  </span>
                </div>
                
                <h3 className={`text-sm font-bold mb-2 transition-colors leading-snug ${
                  isDark ? 'text-slate-200 group-hover:text-white' : 'text-gray-800 group-hover:text-gray-950'
                }`}>
                  {memory.title}
                </h3>
                
                <p className={`text-xs line-clamp-3 leading-relaxed mb-3 ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>
                  {memory.content}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {memory.tags.slice(0, 3).map(tag => (
                    <span key={tag} className={`flex items-center gap-0.5 text-[9px] font-medium px-1.5 py-0.5 rounded-md ${
                      isDark ? 'text-slate-500 bg-white/[0.04]' : 'text-gray-400 bg-gray-100'
                    }`}>
                      #{tag}
                    </span>
                  ))}
                  {memory.tags.length > 3 && (
                    <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-md ${isDark ? 'text-slate-600 bg-white/[0.03]' : 'text-gray-400 bg-gray-50'}`}>
                      +{memory.tags.length - 3}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        
        {/* New Memory */}
        <div className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 transition-all cursor-pointer group h-full min-h-[200px] ${
          isDark 
            ? 'border-white/[0.06] text-slate-600 hover:text-slate-400 hover:border-white/15'
            : 'border-gray-200 text-gray-400 hover:text-gray-600 hover:border-gray-300'
        }`}>
          <div className={`p-3 rounded-full mb-3 transition-colors ${isDark ? 'bg-white/[0.03] group-hover:bg-white/[0.06]' : 'bg-gray-50 group-hover:bg-gray-100'}`}>
            <Plus className="w-6 h-6" />
          </div>
          <span className="text-sm font-medium">New Memory</span>
          <span className={`text-[10px] mt-1 ${isDark ? 'text-slate-700' : 'text-gray-300'}`}>Add knowledge to the vault</span>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedMemory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setSelectedMemory(null)}>
          <div className={`w-full max-w-2xl max-h-[80vh] rounded-2xl shadow-2xl overflow-y-auto animate-in zoom-in-95 duration-200 border ${
            isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
          }`} onClick={e => e.stopPropagation()}>
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider mb-3 border ${
                    isDark ? 'bg-[#E8604C]/10 text-[#F2816F] border-[#E8604C]/20' : 'bg-[#FEF2F0] text-[#E8604C] border-[#E8604C]/15'
                  }`}>
                    {typeEmoji[selectedMemory.type.toLowerCase()] || '📎'} {selectedMemory.type}
                  </span>
                  <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{selectedMemory.title}</h2>
                  <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
                    {new Date(selectedMemory.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedMemory(null)}
                  className={`p-2 rounded-lg transition-colors text-xs font-mono ${
                    isDark ? 'hover:bg-white/10 text-slate-500 hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
                  }`}
                >ESC</button>
              </div>
              
              <div className={`prose max-w-none text-base leading-relaxed ${isDark ? 'prose-invert text-slate-300' : 'text-gray-600'}`}>
                {selectedMemory.content}
              </div>

              <div className={`mt-8 pt-6 border-t flex flex-wrap gap-2 ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
                {selectedMemory.tags.map(tag => (
                  <span key={tag} className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium ${
                    isDark ? 'text-slate-400 bg-white/[0.04]' : 'text-gray-500 bg-gray-100'
                  }`}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
