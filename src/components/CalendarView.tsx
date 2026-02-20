import { useState, useEffect } from 'react';
import { 
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, 
  eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, 
  isToday, parseISO 
} from 'date-fns';
import { ChevronLeft, ChevronRight, Clock, Calendar as CalendarIcon, Loader2, Plus, Zap, Timer, Users, BarChart3 } from 'lucide-react';

function useTheme() {
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

type EventType = 'Task' | 'Cron' | 'Meeting' | 'Other';

interface CalendarEvent {
  id: string;
  title: string;
  type: EventType;
  date: string;
  status: 'Scheduled' | 'Pending' | 'Completed' | 'Failed';
}

interface CalendarData { events: CalendarEvent[]; }

const eventTypeConfig: Record<EventType, { color: string; lightColor: string; emoji: string; dot: string }> = {
  'Task':    { color: 'bg-blue-500',    lightColor: 'bg-blue-50 text-blue-600 border-blue-200',    emoji: '📋', dot: 'bg-blue-500' },
  'Cron':    { color: 'bg-purple-500',  lightColor: 'bg-purple-50 text-purple-600 border-purple-200', emoji: '⚡', dot: 'bg-purple-500' },
  'Meeting': { color: 'bg-[#E8604C]', lightColor: 'bg-[#FEF2F0] text-[#D4503D] border-[#E8604C]/30', emoji: '🤝', dot: 'bg-[#E8604C]' },
  'Other':   { color: 'bg-slate-500',   lightColor: 'bg-gray-50 text-gray-600 border-gray-200',     emoji: '📌', dot: 'bg-slate-400' },
};

export function CalendarView() {
  const isDark = useTheme();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const fetchEvents = async () => {
    try {
      const response = await fetch('/calendar.json?' + new Date().getTime());
      if (!response.ok) throw new Error('Failed to fetch calendar');
      const data: CalendarData = await response.json();
      setEvents(data.events);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching calendar:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 5000);
    return () => clearInterval(interval);
  }, []);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const jumpToToday = () => { const t = new Date(); setCurrentDate(t); setSelectedDate(t); };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getDayEvents = (day: Date) => events.filter(e => isSameDay(parseISO(e.date), day));
  const selectedDayEvents = selectedDate ? getDayEvents(selectedDate) : [];

  // Stats
  const scheduled = events.filter(e => e.status === 'Scheduled').length;
  const completed = events.filter(e => e.status === 'Completed').length;
  const taskEvents = events.filter(e => e.type === 'Task').length;
  const meetingEvents = events.filter(e => e.type === 'Meeting').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* Stats Overview */}
      <div className={`rounded-2xl border p-5 ${isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white border-gray-200 shadow-sm'}`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Events', value: events.length, icon: CalendarIcon, color: isDark ? 'text-blue-400' : 'text-blue-500', bg: isDark ? 'bg-blue-500/10' : 'bg-blue-50' },
            { label: 'Scheduled', value: scheduled, icon: Timer, color: isDark ? 'text-amber-400' : 'text-amber-500', bg: isDark ? 'bg-amber-500/10' : 'bg-amber-50' },
            { label: 'Completed', value: completed, icon: Zap, color: isDark ? 'text-[#F2816F]' : 'text-[#E8604C]', bg: isDark ? 'bg-[#E8604C]/10' : 'bg-[#FEF2F0]' },
            { label: 'Meetings', value: meetingEvents, icon: Users, color: isDark ? 'text-purple-400' : 'text-purple-500', bg: isDark ? 'bg-purple-500/10' : 'bg-purple-50' },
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

      {/* Calendar + Side panel */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Calendar Grid */}
        <div className={`flex-1 rounded-2xl p-6 flex flex-col border ${
          isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white border-gray-200 shadow-sm'
        }`}>
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className={`text-xl font-bold flex items-center gap-3 ${isDark ? 'text-white' : 'text-gray-800'}`}>
              <span className="text-lg">📅</span>
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <div className="flex gap-2">
              <button onClick={jumpToToday} className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                isDark ? 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300' : 'bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-600'
              }`}>Today</button>
              <div className={`flex rounded-lg border ${isDark ? 'bg-white/5 border-white/5' : 'bg-gray-100 border-gray-200'}`}>
                <button onClick={prevMonth} className={`p-1.5 rounded-l-lg transition-colors ${isDark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-gray-200 text-gray-600'}`}>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className={`w-[1px] ${isDark ? 'bg-white/5' : 'bg-gray-200'}`} />
                <button onClick={nextMonth} className={`p-1.5 rounded-r-lg transition-colors ${isDark ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-gray-200 text-gray-600'}`}>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className={`text-center text-[10px] font-bold uppercase tracking-wider py-2 ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Body */}
          <div className="flex-1 grid grid-cols-7 gap-1.5">
            {calendarDays.map((day) => {
              const dayEvents = getDayEvents(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isMonth = isSameMonth(day, monthStart);
              const isTodayDate = isToday(day);

              return (
                <div 
                  key={day.toString()} 
                  onClick={() => setSelectedDate(day)}
                  className={`
                    relative min-h-[72px] p-1.5 rounded-xl transition-all cursor-pointer border
                    ${!isMonth 
                      ? isDark ? 'bg-transparent text-slate-700 border-transparent opacity-40' : 'bg-transparent text-gray-300 border-transparent opacity-40'
                      : isDark ? 'bg-white/[0.02] text-slate-300 border-white/[0.03] hover:bg-white/[0.05]' : 'bg-white text-gray-700 border-gray-100 hover:bg-gray-50'
                    }
                    ${isSelected 
                      ? isDark ? 'ring-2 ring-[#E8604C]/50 bg-[#E8604C]/5 z-10 !opacity-100' : 'ring-2 ring-[#E8604C]/40 bg-[#FEF2F0] z-10 !opacity-100'
                      : ''
                    }
                    ${isTodayDate 
                      ? isDark ? '!bg-blue-500/10 !border-blue-500/20' : '!bg-blue-50 !border-blue-200'
                      : ''
                    }
                  `}
                >
                  <div className="flex justify-between items-start">
                    <span className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${
                      isTodayDate 
                        ? isDark ? 'bg-blue-500 text-white' : 'bg-blue-500 text-white'
                        : ''
                    }`}>
                      {format(day, 'd')}
                    </span>
                  </div>
                  <div className="mt-0.5 space-y-0.5">
                    {dayEvents.slice(0, 2).map((event, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <div className={`w-1 h-1 rounded-full flex-shrink-0 ${eventTypeConfig[event.type].dot}`} />
                        <span className={`text-[9px] truncate leading-tight ${isDark ? 'text-slate-400' : 'text-gray-500'}`}>
                          {event.title}
                        </span>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className={`text-[8px] font-bold pl-2 ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>+{dayEvents.length - 2}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className={`mt-4 pt-4 border-t flex flex-wrap gap-4 ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
            {(['Task', 'Cron', 'Meeting', 'Other'] as EventType[]).map(type => (
              <div key={type} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${eventTypeConfig[type].dot}`} />
                <span className={`text-[10px] font-medium ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>{eventTypeConfig[type].emoji} {type}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Side Panel */}
        <div className={`w-full lg:w-80 rounded-2xl p-6 flex flex-col border ${
          isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white border-gray-200 shadow-sm'
        }`}>
          <div className={`mb-5 pb-5 border-b ${isDark ? 'border-white/5' : 'border-gray-100'}`}>
            <h3 className={`text-lg font-bold mb-0.5 ${isDark ? 'text-white' : 'text-gray-800'}`}>
              {selectedDate ? format(selectedDate, 'EEEE') : 'Select a date'}
            </h3>
            <p className={`text-sm ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
              {selectedDate ? format(selectedDate, 'MMMM do, yyyy') : ''} • {selectedDayEvents.length} events
            </p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {loading ? (
              <div className="flex items-center justify-center h-20">
                <Loader2 className={`w-6 h-6 animate-spin ${isDark ? 'text-[#E8604C]' : 'text-[#E8604C]'}`} />
              </div>
            ) : selectedDayEvents.length > 0 ? (
              selectedDayEvents.map(event => {
                const config = eventTypeConfig[event.type];
                return (
                  <div key={event.id} className={`group relative p-3.5 rounded-xl border transition-all overflow-hidden ${
                    isDark ? 'bg-white/[0.03] border-white/[0.05] hover:bg-white/[0.06] hover:border-white/10' : 'bg-gray-50/80 border-gray-100 hover:bg-gray-50 hover:border-gray-200'
                  }`}>
                    {/* Left accent */}
                    <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${config.dot} opacity-60 rounded-l-xl`} />
                    <div className="pl-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isDark ? `${config.color}/20 text-white/80` : config.lightColor
                        }`}>
                          {config.emoji} {event.type}
                        </span>
                        <span className={`text-[10px] font-mono ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                          {format(parseISO(event.date), 'HH:mm')}
                        </span>
                      </div>
                      <h4 className={`text-sm font-semibold mb-1.5 ${isDark ? 'text-slate-200 group-hover:text-white' : 'text-gray-700 group-hover:text-gray-900'}`}>
                        {event.title}
                      </h4>
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          event.status === 'Scheduled' ? 'bg-blue-400 animate-pulse' : 
                          event.status === 'Completed' ? 'bg-[#F2816F]' : 
                          event.status === 'Failed' ? 'bg-red-400' : 'bg-slate-400'
                        }`} />
                        <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>{event.status}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className={`flex flex-col items-center justify-center h-40 text-center ${isDark ? 'text-slate-600' : 'text-gray-400'}`}>
                <div className={`p-4 rounded-full mb-3 ${isDark ? 'bg-white/[0.03]' : 'bg-gray-50'}`}>
                  <Clock className="w-8 h-8 opacity-30" />
                </div>
                <p className="text-sm font-medium">No events</p>
                <p className={`text-xs mt-1 ${isDark ? 'text-slate-700' : 'text-gray-300'}`}>This day is clear</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
