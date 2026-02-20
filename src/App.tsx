import { useState, useEffect } from 'react';
import { Layout, Kanban, Settings, Calendar as CalendarIcon, Package, Brain, Users, Building, Sun, Moon, MessageCircle, Plug, Briefcase, UserCheck, ShoppingBag, Workflow, Bot } from 'lucide-react';
import { TaskBoard } from './components/TaskBoard';
import { ContentPipeline } from './components/ContentPipeline';
import { CalendarView } from './components/CalendarView';
import { MemoryView } from './components/MemoryView';
import { TeamView } from './components/TeamView';
import { OfficeView } from './components/OfficeView';
import { HiveLogo } from './components/HiveLogo';
import { ChatView } from './components/ChatView';
import { IntegrationsView } from './components/IntegrationsView';
import { AgencyDashboard } from './components/AgencyDashboard';
import { ClientsView } from './components/ClientsView';
import { ServicesView } from './components/ServicesView';
import { AutomationsView } from './components/AutomationsView';
import { BotBuilderView } from './components/BotBuilderView';
import { LandingPage } from './components/LandingPage';

type View = 'tasks' | 'content' | 'calendar' | 'memory' | 'team' | 'office' | 'chat' | 'integrations' | 'agency' | 'clients' | 'services' | 'automations' | 'botbuilder';

function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [view, setView] = useState<View>('office');
  const [lastUpdated] = useState<Date>(new Date());
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const NavItem = ({ id, icon: Icon, label }: { id: View, icon: any, label: string }) => (
    <button
      onClick={() => setView(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
         view === id 
           ? isDark 
             ? 'bg-[#E8604C]/10 text-[#F2816F] border border-[#E8604C]/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
             : 'bg-[#FEF2F0] text-[#E8604C] border border-[#E8604C]/20 shadow-[0_0_15px_rgba(232,96,76,0.08)]'
           : isDark
             ? 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
             : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/80'
      }`}
    >
      <Icon className={`w-4 h-4 transition-colors ${
        view === id 
          ? isDark ? 'text-[#F2816F]' : 'text-[#E8604C]'
          : isDark ? 'text-slate-500 group-hover:text-slate-300' : 'text-gray-400 group-hover:text-gray-600'
      }`} />
      {label}
    </button>
  );

  if (showLanding) {
    return <LandingPage onEnterDashboard={() => setShowLanding(false)} />;
  }

  return (
    <div className={`flex h-screen font-sans overflow-hidden transition-colors duration-300 ${
      isDark 
        ? 'bg-slate-950 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 text-slate-200'
        : 'bg-[#FAFAFA] text-gray-900'
    }`}>
      
      {/* Sidebar Navigation */}
      <aside className={`w-64 flex-shrink-0 border-r flex flex-col transition-colors duration-300 ${
        isDark 
          ? 'border-white/5 bg-black/20 backdrop-blur-xl'
          : 'border-gray-200 bg-white'
      }`}>
        {/* Logo Area */}
        <div className="p-5">
           <div className="flex items-center gap-3 mb-1">
             <HiveLogo className="w-9 h-9" />
             <div>
               <h1 className={`text-xl font-extrabold tracking-tight ${
                 isDark 
                   ? 'bg-gradient-to-r from-[#F2816F] to-[#E8604C] bg-clip-text text-transparent'
                   : 'text-[#E8604C]'
                }`}
                style={!isDark ? { fontFamily: "'Inter', sans-serif" } : undefined}
               >
                 OpenHive
               </h1>
               <p className={`text-[9px] font-semibold uppercase tracking-[0.2em] ${
                 isDark ? 'text-slate-500' : 'text-[#E8604C]/50'
               }`}>
                 THE AI THAT BUILDS THINGS.
               </p>
             </div>
           </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 space-y-1 py-2 overflow-y-auto min-h-0">
           <div className={`text-xs font-semibold uppercase tracking-wider px-4 mb-2 ${
             isDark ? 'text-slate-600' : 'text-gray-400'
           }`}>
              Workspace
           </div>
           <NavItem id="tasks" icon={Kanban} label="Task Board" />
           <NavItem id="content" icon={Layout} label="Pipeline" />
           <NavItem id="calendar" icon={CalendarIcon} label="Calendar" />
           <div className="pt-4">
              <div className={`text-xs font-semibold uppercase tracking-wider px-4 mb-2 ${
                isDark ? 'text-slate-600' : 'text-gray-400'
              }`}>
                  Knowledge
              </div>
              <NavItem id="memory" icon={Brain} label="Memories" />
           </div>
           <div className="pt-4">
              <div className={`text-xs font-semibold uppercase tracking-wider px-4 mb-2 ${
                isDark ? 'text-slate-600' : 'text-gray-400'
              }`}>
                  Organization
              </div>
              <NavItem id="team" icon={Users} label="Team" />
              <NavItem id="office" icon={Building} label="Digital Office" />
           </div>
        <div className="pt-4">
               <div className={`text-xs font-semibold uppercase tracking-wider px-4 mb-2 ${
                 isDark ? 'text-slate-600' : 'text-gray-400'
               }`}>
                   Agency
               </div>
               <NavItem id="agency" icon={Briefcase} label="Dashboard" />
               <NavItem id="clients" icon={UserCheck} label="Clients" />
               <NavItem id="services" icon={ShoppingBag} label="Services" />
               <NavItem id="automations" icon={Workflow} label="Automations" />
               <NavItem id="botbuilder" icon={Bot} label="Bot Builder" />
            </div>
            <div className="pt-4">
               <div className={`text-xs font-semibold uppercase tracking-wider px-4 mb-2 ${
                 isDark ? 'text-slate-600' : 'text-gray-400'
               }`}>
                   Assistant
               </div>
               <NavItem id="chat" icon={MessageCircle} label="HiveBot" />
               <NavItem id="integrations" icon={Plug} label="Integrations" />
            </div>
         </nav>

        {/* User / Footer */}
        <div className={`p-4 border-t ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
           <div className={`rounded-xl p-3 flex items-center gap-3 border transition-colors cursor-pointer ${
             isDark 
               ? 'bg-white/5 border-white/5 hover:border-white/10'
               : 'bg-gray-50 border-gray-100 hover:border-gray-200'
           }`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-lg ${
                isDark ? 'bg-gradient-to-br from-indigo-500 to-purple-500' : 'bg-gradient-to-br from-[#E8604C] to-[#D4503D]'
              }`}>
                 OC
              </div>
              <div className="flex-1 min-w-0">
                 <p className={`text-sm font-medium truncate ${isDark ? 'text-slate-200' : 'text-gray-800'}`}>Admin User</p>
                 <p className={`text-[10px] truncate ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>admin@openhive.com</p>
              </div>
              <Settings className={`w-4 h-4 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className={`h-16 flex items-center justify-between px-8 border-b sticky top-0 z-10 transition-colors duration-300 ${
            isDark 
              ? 'border-white/5 bg-slate-950/50 backdrop-blur-sm'
              : 'border-gray-200 bg-white/80 backdrop-blur-sm'
          }`}>
              <h2 className={`text-lg font-semibold flex items-center gap-2 ${
                isDark ? 'text-slate-200' : 'text-gray-800'
              }`}>
                 {view === 'tasks' && <><Kanban className="w-5 h-5 text-gray-400"/> Task Board</>}
                 {view === 'content' && <><Layout className="w-5 h-5 text-gray-400"/> Content Pipeline</>}
                 {view === 'calendar' && <><CalendarIcon className="w-5 h-5 text-gray-400"/> Mission Calendar</>}
                 {view === 'memory' && <><Brain className="w-5 h-5 text-gray-400"/> Memory Bank</>}
                 {view === 'team' && <><Users className="w-5 h-5 text-gray-400"/> Team Structure</>}
                 {view === 'office' && <><Building className="w-5 h-5 text-gray-400"/> Digital Office</>}
                 {view === 'automations' && <><Workflow className="w-5 h-5 text-gray-400"/> Automations</>}
                 {view === 'botbuilder' && <><Bot className="w-5 h-5 text-gray-400"/> Bot Builder</>}
                 {view === 'agency' && <><Briefcase className="w-5 h-5 text-gray-400"/> Agency Dashboard</>}
                 {view === 'clients' && <><UserCheck className="w-5 h-5 text-gray-400"/> Clients</>}
                 {view === 'services' && <><ShoppingBag className="w-5 h-5 text-gray-400"/> Services</>}
                 {view === 'integrations' && <><Plug className="w-5 h-5 text-gray-400"/> Integrations</>}
                 {view === 'chat' && <><MessageCircle className="w-5 h-5 text-gray-400"/> HiveBot</>}
              </h2>
              <div className="flex items-center gap-3">
                 {/* Theme Toggle Button */}
                 <button
                   onClick={() => setIsDark(!isDark)}
                   className={`relative p-2 rounded-xl border transition-all duration-300 ${
                     isDark
                       ? 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 hover:text-white'
                       : 'bg-gray-100 border-gray-200 hover:bg-gray-200 text-gray-500 hover:text-gray-800'
                   }`}
                   title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                 >
                   {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                 </button>

                 <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2 ${
                   isDark 
                     ? 'bg-[#E8604C]/10 border border-[#E8604C]/20 text-[#F2816F]'
                     : 'bg-[#FEF2F0] border border-[#E8604C]/15 text-[#E8604C]'
                 }`}>
                    <Package className="w-3 h-3" />
                    v1.3.0
                 </div>
                 <span className={`text-xs font-mono ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
                    {lastUpdated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                 </span>
              </div>
          </header>

          {/* View Content */}
          <div className="flex-1 overflow-auto p-8">
              <div className="max-w-7xl mx-auto h-full">
                  {view === 'tasks' && <TaskBoard />}
                  {view === 'content' && <ContentPipeline />}
                  {view === 'calendar' && <CalendarView />}
                  {view === 'memory' && <MemoryView />}
                  {view === 'team' && <TeamView />}
                  {view === 'office' && <OfficeView />}
                   {view === 'chat' && <ChatView />}
                   {view === 'integrations' && <IntegrationsView />}
                   {view === 'agency' && <AgencyDashboard />}
                   {view === 'clients' && <ClientsView />}
                   {view === 'services' && <ServicesView />}
                   {view === 'automations' && <AutomationsView />}
                   {view === 'botbuilder' && <BotBuilderView />}
              </div>
          </div>
      </main>
    </div>
  );
}

export default App;
