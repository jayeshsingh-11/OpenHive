import { useState, useEffect } from 'react';
import { 
  Cpu, Code2, Bug, Compass, PenTool, Palette, BookOpen, 
  Search, Rocket, ShieldCheck, Zap, Users, Activity,
  ChevronRight
} from 'lucide-react';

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

interface Agent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  gradient: string;
  status: 'online' | 'idle' | 'busy';
  responsibilities: string[];
  icon: any;
}

interface Department {
  id: string;
  name: string;
  description: string;
  gradient: string;
  agents: Agent[];
}

const departments: Department[] = [
  {
    id: 'engineering', name: 'Engineering', description: 'Code generation, architecture, and quality assurance',
    gradient: 'from-blue-500 to-cyan-500',
    agents: [
      { id: 'codesmith', name: 'CodeSmith', role: 'Full-Stack Developer', avatar: 'CS', gradient: 'from-blue-500 to-indigo-600', status: 'online', responsibilities: ['React/Next.js', 'API Development', 'Database Design', 'TypeScript'], icon: Code2 },
      { id: 'debugger', name: 'Debugger', role: 'QA & Testing', avatar: 'DB', gradient: 'from-amber-500 to-orange-600', status: 'idle', responsibilities: ['Unit Tests', 'Integration Tests', 'Bug Triage', 'Error Analysis'], icon: Bug },
      { id: 'architect', name: 'Architect', role: 'System Design', avatar: 'AR', gradient: 'from-violet-500 to-purple-600', status: 'online', responsibilities: ['System Design', 'Schema Planning', 'Performance', 'Scalability'], icon: Compass },
    ],
  },
  {
    id: 'creative', name: 'Creative', description: 'Content creation, design, and brand storytelling',
    gradient: 'from-pink-500 to-rose-500',
    agents: [
      { id: 'scribe', name: 'Scribe', role: 'Content Writer', avatar: 'SC', gradient: 'from-[#E8604C] to-teal-600', status: 'online', responsibilities: ['Documentation', 'Blog Posts', 'Technical Writing', 'Research Notes'], icon: PenTool },
      { id: 'pixel', name: 'Pixel', role: 'UI/UX Designer', avatar: 'PX', gradient: 'from-pink-500 to-rose-600', status: 'busy', responsibilities: ['UI Design', 'UX Flows', 'Component Systems', 'Responsive Layout'], icon: Palette },
      { id: 'narrator', name: 'Narrator', role: 'Copywriter', avatar: 'NR', gradient: 'from-sky-500 to-blue-600', status: 'idle', responsibilities: ['Ad Copy', 'Brand Voice', 'Landing Pages', 'Email Campaigns'], icon: BookOpen },
    ],
  },
  {
    id: 'operations', name: 'Operations', description: 'Research, deployment, and security oversight',
    gradient: 'from-[#E8604C] to-green-500',
    agents: [
      { id: 'scout', name: 'Scout', role: 'Research Analyst', avatar: 'ST', gradient: 'from-cyan-500 to-teal-600', status: 'online', responsibilities: ['Market Research', 'Competitive Analysis', 'Data Mining', 'Trend Reports'], icon: Search },
      { id: 'deployer', name: 'Deployer', role: 'DevOps Engineer', avatar: 'DP', gradient: 'from-orange-500 to-red-600', status: 'online', responsibilities: ['CI/CD', 'Cloud Infra', 'Monitoring', 'Container Orchestration'], icon: Rocket },
      { id: 'sentinel', name: 'Sentinel', role: 'Security & Review', avatar: 'SN', gradient: 'from-red-500 to-rose-700', status: 'idle', responsibilities: ['Code Review', 'Vulnerability Scan', 'Access Control', 'Compliance'], icon: ShieldCheck },
    ],
  },
];

const statusConfig = {
  online: { label: 'Online', color: 'bg-[#E8604C]', ring: 'ring-[#E8604C]/30', text: 'text-[#E8604C]' },
  idle:   { label: 'Idle',   color: 'bg-amber-500',   ring: 'ring-amber-500/30',   text: 'text-amber-500' },
  busy:   { label: 'Busy',   color: 'bg-rose-500',    ring: 'ring-rose-500/30',    text: 'text-rose-500' },
};

export function TeamView() {
  const isDark = useTheme();
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  const totalOnline = departments.flatMap(d => d.agents).filter(a => a.status === 'online').length;
  const totalAgents = departments.flatMap(d => d.agents).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">

      {/* Lead Orchestrator Card */}
      <div className={`relative overflow-hidden rounded-2xl border shadow-xl ${
        isDark 
          ? 'border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-800/50 to-slate-900/80 backdrop-blur-xl'
          : 'border-gray-200 bg-white'
      }`}>
        <div className={`absolute -left-20 -top-20 w-64 h-64 rounded-full blur-[100px] animate-pulse ${isDark ? 'bg-[#E8604C]/10' : 'bg-[#E8604C]/5'}`} />
        <div className={`absolute -right-20 -bottom-20 w-64 h-64 rounded-full blur-[100px] animate-pulse delay-1000 ${isDark ? 'bg-blue-500/10' : 'bg-blue-500/5'}`} />
        
        <div className="relative z-10 p-8 flex items-center gap-8">
          <div className="relative flex-shrink-0">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg ${
              isDark 
                ? 'bg-gradient-to-br from-blue-500 via-[#E8604C] to-cyan-500 shadow-[#E8604C]/20'
                : 'bg-gradient-to-br from-[#E8604C] via-[#F2816F] to-[#E8604C] shadow-[#E8604C]/20'
            }`}>
              <Cpu className="w-10 h-10 text-white" />
            </div>
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 bg-[#E8604C] rounded-full border-2 ring-4 ring-[#E8604C]/20 ${isDark ? 'border-slate-900' : 'border-white'}`} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h2 className={`text-2xl font-bold bg-clip-text text-transparent ${
                isDark ? 'bg-gradient-to-r from-[#F2816F] to-[#E8604C]' : 'bg-gradient-to-r from-[#E8604C] to-[#D4503D]'
              }`}>
                OpenHive
              </h2>
              <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded-full ${
                isDark 
                  ? 'bg-[#E8604C]/10 text-[#F2816F] border border-[#E8604C]/20'
                  : 'bg-[#FEF2F0] text-[#E8604C] border border-[#E8604C]/20'
              }`}>
                Lead Orchestrator
              </span>
            </div>
            <p className={`text-sm max-w-lg ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
              Central intelligence coordinating all sub-agents. Routes tasks, manages context, and ensures quality delivery across Engineering, Creative, and Operations.
            </p>
          </div>

          <div className="flex gap-6 flex-shrink-0">
            <div className="text-center">
              <div className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{totalAgents}</div>
              <div className={`text-[10px] uppercase tracking-wider font-medium ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Agents</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[#E8604C]">{totalOnline}</div>
              <div className={`text-[10px] uppercase tracking-wider font-medium ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Online</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-[#E8604C]'}`}>3</div>
              <div className={`text-[10px] uppercase tracking-wider font-medium ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Departments</div>
            </div>
          </div>
        </div>
      </div>

      {/* Department Sections */}
      {departments.map(dept => (
        <div key={dept.id} className="space-y-4">
          <div className="flex items-center gap-3">
            <div className={`h-px flex-1 bg-gradient-to-r ${dept.gradient} opacity-20`} />
            <div className="flex items-center gap-2">
              <Users className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
              <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                {dept.name}
              </h3>
            </div>
            <div className={`h-px flex-1 bg-gradient-to-l ${dept.gradient} opacity-20`} />
          </div>
          <p className={`text-xs text-center -mt-2 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{dept.description}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {dept.agents.map(agent => {
              const Icon = agent.icon;
              const status = statusConfig[agent.status];
              return (
                <div
                  key={agent.id}
                  onClick={() => setSelectedAgent(selectedAgent?.id === agent.id ? null : agent)}
                  className={`group relative rounded-2xl p-5 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 border ${
                    isDark
                      ? `bg-white/[0.03] hover:bg-white/[0.07] ${selectedAgent?.id === agent.id ? 'border-white/15 bg-white/[0.06] shadow-lg' : 'border-white/[0.06] hover:border-white/15'} hover:shadow-xl hover:shadow-black/20`
                      : `bg-white ${selectedAgent?.id === agent.id ? 'border-gray-300 shadow-md' : 'border-gray-200 hover:border-gray-300'} hover:shadow-lg shadow-sm`
                  }`}
                >
                  <div className={`absolute -right-8 -top-8 w-28 h-28 bg-gradient-to-br ${agent.gradient} opacity-0 group-hover:opacity-10 rounded-full blur-3xl transition-opacity duration-500`} />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${agent.gradient} flex items-center justify-center shadow-lg`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className={`text-sm font-bold transition-colors ${isDark ? 'text-slate-200 group-hover:text-white' : 'text-gray-800 group-hover:text-gray-950'}`}>
                            {agent.name}
                          </h4>
                          <p className={`text-[11px] ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{agent.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${status.color} ring-2 ${status.ring}`} />
                        <span className={`text-[10px] font-medium ${status.text}`}>{status.label}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {agent.responsibilities.map(r => (
                        <span 
                          key={r} 
                          className={`text-[10px] px-2 py-1 rounded-md font-medium border ${
                            isDark 
                              ? 'bg-white/[0.04] border-white/[0.06] text-slate-400'
                              : 'bg-gray-50 border-gray-100 text-gray-500'
                          }`}
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Agent Detail Modal */}
      {selectedAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={() => setSelectedAgent(null)}>
          <div className={`w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border ${
            isDark ? 'bg-slate-900 border-white/10' : 'bg-white border-gray-200'
          }`} onClick={e => e.stopPropagation()}>
            <div className={`bg-gradient-to-r ${selectedAgent.gradient} p-6`}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
                  {(() => { const Icon = selectedAgent.icon; return <Icon className="w-7 h-7 text-white" />; })()}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedAgent.name}</h3>
                  <p className="text-sm text-white/70">{selectedAgent.role}</p>
                </div>
              </div>
            </div>
            
            <div className="p-6 space-y-5">
              <div className={`flex items-center gap-2`}>
                <Activity className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
                <span className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Status</span>
                <span className={`ml-auto flex items-center gap-1.5 text-xs font-medium ${statusConfig[selectedAgent.status].text}`}>
                  <span className={`w-2 h-2 rounded-full ${statusConfig[selectedAgent.status].color}`} />
                  {statusConfig[selectedAgent.status].label}
                </span>
              </div>

              <div>
                <div className={`flex items-center gap-2 mb-3`}>
                  <Zap className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
                  <span className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>Capabilities</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {selectedAgent.responsibilities.map(r => (
                    <div key={r} className={`flex items-center gap-2 text-sm rounded-lg px-3 py-2 border ${
                      isDark 
                        ? 'text-slate-300 bg-white/5 border-white/5'
                        : 'text-gray-700 bg-gray-50 border-gray-100'
                    }`}>
                      <ChevronRight className={`w-3 h-3 flex-shrink-0 ${isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'}`} />
                      {r}
                    </div>
                  ))}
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
      )}
    </div>
  );
}
