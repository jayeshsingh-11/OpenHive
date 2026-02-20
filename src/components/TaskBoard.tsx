import { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Clock, ArrowRight, Zap, BarChart3 } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

type TaskStatus = 'To Do' | 'In Progress' | 'Done';

interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  assignee: 'User' | 'Agent';
}

interface TaskData { tasks: Task[]; }

const columnConfig = {
  'To Do':       { icon: Circle,       gradient: 'from-slate-500 to-gray-500',   dotColor: 'bg-slate-400',   bg: { dark: 'bg-slate-500/5',  light: 'bg-slate-50' } },
  'In Progress': { icon: Clock,        gradient: 'from-blue-500 to-indigo-500',  dotColor: 'bg-blue-500',    bg: { dark: 'bg-blue-500/5',   light: 'bg-blue-50/50' } },
  'Done':        { icon: CheckCircle2, gradient: 'from-[#E8604C] to-green-500', dotColor: 'bg-[#E8604C]', bg: { dark: 'bg-[#E8604C]/5', light: 'bg-emerald-50/50' } },
};

export function TaskBoard() {
  const isDark = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const response = await fetch('/tasks.json?' + new Date().getTime());
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data: TaskData = await response.json();
      setTasks(data.tasks);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 2000);
    return () => clearInterval(interval);
  }, []);

  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'Done').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const todo = tasks.filter(t => t.status === 'To Do').length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  const columns: TaskStatus[] = ['To Do', 'In Progress', 'Done'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Stats Overview */}
      <div className={`rounded-2xl border p-6 ${
        isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white border-gray-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isDark ? 'bg-blue-500/10' : 'bg-blue-50'}`}>
              <BarChart3 className={`w-5 h-5 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
            </div>
            <div>
              <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Sprint Progress</h3>
              <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{total} total tasks</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            {[
              { label: 'To Do', count: todo, color: 'text-slate-400' },
              { label: 'In Progress', count: inProgress, color: 'text-blue-400' },
              { label: 'Done', count: done, color: 'text-[#F2816F]' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className={`text-xl font-bold ${s.color}`}>{s.count}</div>
                <div className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className={`w-full h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
          <div 
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-[#E8604C] transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className={`text-right text-xs mt-1.5 font-mono ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{progress}% complete</div>
      </div>

      {/* Task Columns - Vertical */}
      {columns.map((column) => {
        const config = columnConfig[column];
        const Icon = config.icon;
        const columnTasks = tasks.filter(t => t.status === column);
        return (
          <div key={column} className="space-y-3">
            {/* Column Header */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border ${
                isDark ? 'bg-white/[0.03] border-white/5' : 'bg-gray-50 border-gray-200'
              }`}>
                <div className={`w-2 h-2 rounded-full ${config.dotColor} ${column === 'In Progress' ? 'animate-pulse' : ''}`} />
                <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-300' : 'text-gray-600'}`}>
                  {column}
                </span>
                <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                  isDark ? 'bg-white/5 text-slate-500' : 'bg-gray-200 text-gray-500'
                }`}>
                  {columnTasks.length}
                </span>
              </div>
              <div className={`flex-1 h-px ${isDark ? 'bg-white/5' : 'bg-gray-200'}`} />
            </div>

            {/* Task Cards Grid */}
            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 ${
              columnTasks.length === 0 && !loading ? '' : 'min-h-[80px]'
            }`}>
              {loading ? (
                <>
                  <div className={`h-28 rounded-xl border animate-pulse ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                  <div className={`h-28 rounded-xl border animate-pulse ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-gray-50 border-gray-200'}`} />
                </>
              ) : (
                columnTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`group relative p-4 rounded-xl transition-all duration-200 hover:-translate-y-0.5 border overflow-hidden ${
                      isDark 
                        ? 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.06] hover:border-white/15 hover:shadow-xl hover:shadow-black/20'
                        : 'bg-white hover:bg-gray-50/80 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
                    }`}
                  >
                    {/* Subtle left accent */}
                    <div className={`absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b ${config.gradient} opacity-40 group-hover:opacity-80 transition-opacity rounded-l-xl`} />
                    
                    <div className="pl-2">
                      <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border ${
                          column === 'Done' 
                            ? isDark ? 'bg-[#E8604C]/10 border-[#E8604C]/20 text-[#F2816F]' : 'bg-[#FEF2F0] border-[#E8604C]/30 text-[#D4503D]'
                            : column === 'In Progress'
                              ? isDark ? 'bg-blue-500/10 border-blue-500/20 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-600'
                              : isDark ? 'bg-slate-500/10 border-slate-500/20 text-slate-400' : 'bg-gray-50 border-gray-200 text-gray-500'
                        }`}>
                          {task.status}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                          task.assignee === 'Agent' 
                            ? isDark ? 'bg-purple-500/10 border-purple-500/20 text-purple-300' : 'bg-purple-50 border-purple-200 text-purple-600'
                            : isDark ? 'bg-orange-500/10 border-orange-500/20 text-orange-300' : 'bg-orange-50 border-orange-200 text-orange-600'
                        }`}>
                          {task.assignee === 'Agent' ? '🤖 Agent' : '👤 User'}
                        </span>
                      </div>
                      
                      <h3 className={`text-sm font-semibold leading-snug transition-colors ${
                        isDark ? 'text-slate-200 group-hover:text-white' : 'text-gray-800 group-hover:text-gray-950'
                      }`}>
                        {task.title}
                      </h3>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Zap className={`w-3 h-3 ${isDark ? 'text-slate-600' : 'text-gray-300'}`} />
                          <span className={`text-[10px] font-mono ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>#{task.id}</span>
                        </div>
                        <ArrowRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-0.5 ${isDark ? 'text-slate-500' : 'text-gray-400'}`} />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Empty State */}
            {columnTasks.length === 0 && !loading && (
              <div className={`py-8 border-2 border-dashed rounded-xl flex items-center justify-center text-sm italic ${
                isDark ? 'border-white/5 text-slate-600' : 'border-gray-200 text-gray-400'
              }`}>
                No tasks in this column
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
