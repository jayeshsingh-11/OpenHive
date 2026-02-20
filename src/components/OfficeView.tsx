import { useState, useEffect } from 'react';
import { 
  Monitor, Coffee, Code2, Bug, Compass, PenTool, Palette, BookOpen,
  Search, Rocket, ShieldCheck, Cpu, Wifi, WifiOff, Clock, Zap
} from 'lucide-react';

interface Agent {
  id: string;
  name: string;
  role: string;
  department: string;
  emoji: string;
  gradient: string;
  deskColor: string;
  deskColorLight: string;
  status: 'working' | 'idle' | 'away';
  currentTask: string;
  icon: any;
}

const agents: Agent[] = [
  {
    id: 'codesmith', name: 'CodeSmith', role: 'Full-Stack Dev', department: 'Engineering',
    emoji: '👨‍💻', gradient: 'from-blue-500 to-indigo-600', deskColor: 'border-blue-500/30', deskColorLight: 'border-blue-200',
    status: 'working', currentTask: 'Building React components', icon: Code2,
  },
  {
    id: 'debugger', name: 'Debugger', role: 'QA & Testing', department: 'Engineering',
    emoji: '🔍', gradient: 'from-amber-500 to-orange-600', deskColor: 'border-amber-500/30', deskColorLight: 'border-amber-200',
    status: 'idle', currentTask: 'Waiting for build artifacts', icon: Bug,
  },
  {
    id: 'architect', name: 'Architect', role: 'System Design', department: 'Engineering',
    emoji: '📐', gradient: 'from-violet-500 to-purple-600', deskColor: 'border-violet-500/30', deskColorLight: 'border-violet-200',
    status: 'working', currentTask: 'Reviewing database schema', icon: Compass,
  },
  {
    id: 'scribe', name: 'Scribe', role: 'Content Writer', department: 'Creative',
    emoji: '✍️', gradient: 'from-[#E8604C] to-teal-600', deskColor: 'border-[#E8604C]/30', deskColorLight: 'border-[#E8604C]/30',
    status: 'working', currentTask: 'Drafting documentation', icon: PenTool,
  },
  {
    id: 'pixel', name: 'Pixel', role: 'UI/UX Designer', department: 'Creative',
    emoji: '🎨', gradient: 'from-pink-500 to-rose-600', deskColor: 'border-pink-500/30', deskColorLight: 'border-pink-200',
    status: 'working', currentTask: 'Designing component library', icon: Palette,
  },
  {
    id: 'narrator', name: 'Narrator', role: 'Copywriter', department: 'Creative',
    emoji: '📖', gradient: 'from-sky-500 to-blue-600', deskColor: 'border-sky-500/30', deskColorLight: 'border-sky-200',
    status: 'away', currentTask: 'On break', icon: BookOpen,
  },
  {
    id: 'scout', name: 'Scout', role: 'Research Analyst', department: 'Operations',
    emoji: '🕵️', gradient: 'from-cyan-500 to-teal-600', deskColor: 'border-cyan-500/30', deskColorLight: 'border-cyan-200',
    status: 'working', currentTask: 'Analyzing market trends', icon: Search,
  },
  {
    id: 'deployer', name: 'Deployer', role: 'DevOps Engineer', department: 'Operations',
    emoji: '🚀', gradient: 'from-orange-500 to-red-600', deskColor: 'border-orange-500/30', deskColorLight: 'border-orange-200',
    status: 'working', currentTask: 'Running CI/CD pipeline', icon: Rocket,
  },
  {
    id: 'sentinel', name: 'Sentinel', role: 'Security & Review', department: 'Operations',
    emoji: '🛡️', gradient: 'from-red-500 to-rose-700', deskColor: 'border-red-500/30', deskColorLight: 'border-red-200',
    status: 'idle', currentTask: 'Scanning for vulnerabilities', icon: ShieldCheck,
  },
];

const statusConfig = {
  working: { label: 'Working', color: 'bg-[#E8604C]', text: 'text-[#E8604C]', monitorGlow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]' },
  idle:    { label: 'Idle',    color: 'bg-amber-500',   text: 'text-amber-500',   monitorGlow: 'shadow-[0_0_12px_rgba(245,158,11,0.2)]' },
  away:    { label: 'Away',    color: 'bg-slate-400',   text: 'text-slate-400',   monitorGlow: '' },
};

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

function Workstation({ agent, onClick }: { agent: Agent; onClick: () => void }) {
  const isDark = useTheme();
  const status = statusConfig[agent.status];
  const isAtDesk = agent.status === 'working' || agent.status === 'idle';
  const Icon = agent.icon;

  return (
    <button
      onClick={onClick}
      className="relative group flex flex-col items-center p-0 bg-transparent border-0 cursor-pointer transition-transform duration-300 hover:scale-105 focus:outline-none"
    >
      <div className={`relative w-44 rounded-2xl border p-4 pt-3 transition-all duration-300 ${
        isDark 
          ? `${agent.deskColor} bg-slate-900/60 backdrop-blur-sm group-hover:bg-slate-800/70 group-hover:border-white/15`
          : `${agent.deskColorLight} bg-white shadow-sm group-hover:shadow-md group-hover:border-gray-300`
      }`}>

        {/* Monitor */}
        <div className={`relative mx-auto w-28 h-20 rounded-lg border mb-1 overflow-hidden ${
          isDark 
            ? `bg-slate-950 border-white/10 ${isAtDesk ? status.monitorGlow : ''}`
            : `bg-gray-900 border-gray-300 ${isAtDesk ? status.monitorGlow : ''}`
        } transition-shadow duration-500`}>
          {agent.status === 'working' ? (
            <div className="p-1.5 h-full flex flex-col gap-0.5 overflow-hidden">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500/70" />
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/70" />
                <div className="w-1.5 h-1.5 rounded-full bg-green-500/70" />
              </div>
              <div className="flex-1 mt-1 space-y-[3px]">
                <div className="h-[2px] w-[60%] bg-blue-400/40 rounded" />
                <div className="h-[2px] w-[80%] bg-[#F2816F]/30 rounded" />
                <div className="h-[2px] w-[45%] bg-purple-400/30 rounded" />
                <div className="h-[2px] w-[70%] bg-blue-400/30 rounded" />
                <div className="h-[2px] w-[55%] bg-cyan-400/30 rounded" />
                <div className="h-[2px] w-[65%] bg-[#F2816F]/20 rounded" />
              </div>
              <div className="w-[3px] h-2 bg-[#F2816F] rounded-sm animate-pulse absolute bottom-2 left-4" />
            </div>
          ) : agent.status === 'idle' ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <Clock className="w-4 h-4 text-amber-500/50 mx-auto mb-1" />
                <div className="text-[7px] text-slate-500 font-mono">STANDBY</div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-[7px] text-slate-600 font-mono">SLEEP</div>
            </div>
          )}
          <div className={`absolute bottom-1 right-1 w-1 h-1 rounded-full ${agent.status === 'away' ? 'bg-slate-700' : status.color} ${agent.status === 'working' ? 'animate-pulse' : ''}`} />
        </div>

        {/* Monitor stand */}
        <div className={`mx-auto w-4 h-2 rounded-b-sm ${isDark ? 'bg-slate-700' : 'bg-gray-400'}`} />
        <div className={`mx-auto w-10 h-1 rounded-full mt-px ${isDark ? 'bg-slate-700/70' : 'bg-gray-300'}`} />

        {/* Desk items */}
        <div className="flex items-center justify-between mt-2 px-1">
          <div className="flex gap-1">
            <div className={`w-12 h-3 rounded-sm border flex items-center justify-center ${
              isDark ? 'bg-slate-800 border-white/5' : 'bg-gray-200 border-gray-300'
            }`}>
              <div className="grid grid-cols-6 gap-px">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className={`w-[3px] h-[2px] rounded-[0.5px] ${isDark ? 'bg-slate-600' : 'bg-gray-400'}`} />
                ))}
              </div>
            </div>
            <div className={`w-3 h-3 rounded-full border ${isDark ? 'bg-slate-800 border-white/5' : 'bg-gray-200 border-gray-300'}`} />
          </div>
          {agent.status === 'away' ? (
            <Coffee className="w-3 h-3 text-amber-700/50" />
          ) : (
            <Icon className={`w-3 h-3 ${isDark ? 'text-slate-600' : 'text-gray-400'}`} />
          )}
        </div>

        {/* Agent Avatar */}
        <div className={`absolute -top-5 left-1/2 -translate-x-1/2 transition-all duration-500 ${isAtDesk ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-40'}`}>
          <div className="relative">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${agent.gradient} flex items-center justify-center text-xl shadow-lg ${isAtDesk ? 'shadow-lg' : 'shadow-none grayscale'} transition-all duration-300 group-hover:scale-110`}>
              {agent.emoji}
            </div>
            <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 ${isDark ? 'border-slate-900' : 'border-white'} ${status.color} ${agent.status === 'working' ? 'animate-pulse' : ''}`} />
          </div>
        </div>

        {/* Name plate */}
        <div className="mt-3 text-center">
          <div className={`text-xs font-bold transition-colors truncate ${
            isDark ? 'text-slate-200 group-hover:text-white' : 'text-gray-800 group-hover:text-gray-950'
          }`}>
            {agent.name}
          </div>
          <div className={`text-[9px] truncate ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{agent.role}</div>
        </div>
      </div>

      <div className={`mt-2 px-2.5 py-0.5 rounded-full text-[9px] font-medium ${status.text} ${
        isDark ? 'bg-white/[0.03] border border-white/5' : 'bg-gray-50 border border-gray-200'
      }`}>
        {agent.status === 'working' ? '● Working' : agent.status === 'idle' ? '◐ Idle' : '○ Away'}
      </div>
    </button>
  );
}

export function OfficeView() {
  const isDark = useTheme();
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const working = agents.filter(a => a.status === 'working').length;
  const idle = agents.filter(a => a.status === 'idle').length;
  const away = agents.filter(a => a.status === 'away').length;

  const departmentLabels: Record<string, { color: string; icon: any }> = {
    Engineering: { color: isDark ? 'text-blue-400' : 'text-blue-600', icon: Code2 },
    Creative: { color: isDark ? 'text-pink-400' : 'text-pink-600', icon: Palette },
    Operations: { color: isDark ? 'text-[#F2816F]' : 'text-[#D4503D]', icon: Rocket },
  };

  const departments = ['Engineering', 'Creative', 'Operations'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Office Status Bar */}
      <div className={`flex items-center justify-between rounded-2xl px-6 py-4 border ${
        isDark 
          ? 'bg-slate-900/50 border-white/5 backdrop-blur-sm'
          : 'bg-white border-gray-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Cpu className={`w-5 h-5 ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`} />
            <span className={`text-sm font-bold ${isDark ? 'text-slate-200' : 'text-gray-800'}`}>Digital Office</span>
          </div>
          <div className={`w-px h-6 ${isDark ? 'bg-white/10' : 'bg-gray-200'}`} />
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#E8604C] animate-pulse" />
              <span className="text-[#E8604C] font-medium">{working} working</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-amber-500 font-medium">{idle} idle</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span className="text-slate-400 font-medium">{away} away</span>
            </span>
          </div>
        </div>
        <div className={`flex items-center gap-3 text-xs font-mono ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
          <Wifi className="w-3.5 h-3.5 text-[#E8604C]" />
          {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
      </div>

      {/* Office Floor */}
      {departments.map(dept => {
        const deptAgents = agents.filter(a => a.department === dept);
        const deptMeta = departmentLabels[dept];
        const DeptIcon = deptMeta.icon;
        return (
          <div key={dept} className="space-y-4">
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${
                isDark ? 'bg-white/[0.03] border-white/5' : 'bg-gray-50 border-gray-200'
              }`}>
                <DeptIcon className={`w-3.5 h-3.5 ${deptMeta.color}`} />
                <span className={`text-xs font-bold uppercase tracking-wider ${deptMeta.color}`}>
                  {dept}
                </span>
              </div>
              <div className={`flex-1 h-px ${isDark ? 'bg-white/5' : 'bg-gray-200'}`} />
              <span className={`text-[10px] font-mono ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                {deptAgents.filter(a => a.status === 'working').length}/{deptAgents.length} active
              </span>
            </div>

            <div className="flex flex-wrap gap-8 justify-center py-4">
              {deptAgents.map(agent => (
                <Workstation key={agent.id} agent={agent} onClick={() => setSelectedAgent(agent)} />
              ))}
            </div>
          </div>
        );
      })}

      {/* Agent Detail Modal */}
      {selectedAgent && (() => {
        const status = statusConfig[selectedAgent.status];
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
            onClick={() => setSelectedAgent(null)}
          >
            <div
              className={`w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border ${
                isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
              }`}
              onClick={e => e.stopPropagation()}
            >
              <div className={`bg-gradient-to-r ${selectedAgent.gradient} p-6 relative overflow-hidden`}>
                <div className="absolute inset-0 bg-black/20" />
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl shadow-lg">
                    {selectedAgent.emoji}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{selectedAgent.name}</h3>
                    <p className="text-sm text-white/70">{selectedAgent.role}</p>
                    <p className="text-xs text-white/50 mt-0.5">{selectedAgent.department} Dept.</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className={`flex items-center justify-between rounded-xl p-3 border ${
                  isDark ? 'bg-white/[0.03] border-white/5' : 'bg-gray-50 border-gray-100'
                }`}>
                  <span className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Status</span>
                  <span className={`flex items-center gap-1.5 text-xs font-medium ${status.text}`}>
                    <span className={`w-2 h-2 rounded-full ${status.color} ${selectedAgent.status === 'working' ? 'animate-pulse' : ''}`} />
                    {status.label}
                  </span>
                </div>

                <div className={`rounded-xl p-3 border ${isDark ? 'bg-white/[0.03] border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                  <div className={`text-xs uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
                    <Monitor className="w-3 h-3" /> Current Task
                  </div>
                  <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>{selectedAgent.currentTask}</p>
                </div>

                <div className={`rounded-xl p-3 border ${isDark ? 'bg-white/[0.03] border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                  <div className={`text-xs uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
                    <Zap className="w-3 h-3" /> Workstation
                  </div>
                  <div className={`flex items-center justify-between text-xs ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                    <span>Desk #{selectedAgent.id.toUpperCase()}</span>
                    <span className="flex items-center gap-1">
                      {selectedAgent.status !== 'away' ? (
                        <><Wifi className="w-3 h-3 text-[#E8604C]" /> Connected</>
                      ) : (
                        <><WifiOff className="w-3 h-3 text-slate-500" /> Disconnected</>
                      )}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedAgent(null)}
                  className={`w-full py-2.5 rounded-xl border text-sm transition-all ${
                    isDark 
                      ? 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-400 hover:text-white'
                      : 'bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
