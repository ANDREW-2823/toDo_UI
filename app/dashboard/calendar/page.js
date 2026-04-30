"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
  Clock, CheckCircle2, AlertCircle, Plus,
  PauseCircle, StickyNote, Save, X, Loader2, Trash2
} from "lucide-react";
import { todoService } from "@/lib/todoService";
import { memoryService } from "@/lib/memoryService";
import { useToast } from "@/context/ToastContext";
import { ToastMessages, ToastErrors } from "@/lib/toastConstants";
import TaskModal from "@/components/TaskModal";

const STATUS_CONFIG = {
  not_started: { icon: PauseCircle, color: "text-gray-500" },
  pending: { icon: Clock, color: "text-yellow-400" },
  in_progress: { icon: AlertCircle, color: "text-orange-500" },
  completed: { icon: CheckCircle2, color: "text-emerald-500" },
};

const DATE_COLORS = [
  { border: "border-emerald-500", bg: "bg-emerald-500/10", text: "text-emerald-500", glow: "rgba(16,185,129,0.2)" },
  { border: "border-red-500", bg: "bg-red-500/10", text: "text-red-500", glow: "rgba(239,68,68,0.2)" },
  { border: "border-yellow-400", bg: "bg-yellow-400/10", text: "text-yellow-400", glow: "rgba(253,224,71,0.2)" },
  { border: "border-orange-500", bg: "bg-orange-500/10", text: "text-orange-500", glow: "rgba(249,115,22,0.2)" },
  { border: "border-lime-500", bg: "bg-lime-500/10", text: "text-lime-500", glow: "rgba(132,204,22,0.2)" },
  { border: "border-blue-500", bg: "bg-blue-500/10", text: "text-blue-500", glow: "rgba(59,130,246,0.2)" },
];

export default function CalendarPage() {
  const toast = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [memory, setMemory] = useState("");
  const [allMemories, setAllMemories] = useState([]);
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [loadingMemory, setLoadingMemory] = useState(false);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await todoService.getAll();
      setTodos(res.data || []);
    } catch {
      toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMemories = useCallback(async () => {
    try {
      const data = await memoryService.getAll();
      setAllMemories(data || []);
    } catch (error) {
      console.error("Failed to fetch all memories:", error);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
    fetchMemories();
  }, [fetchTodos, fetchMemories]);

  useEffect(() => {
    const fetchMemory = async () => {
      setLoadingMemory(true);
      try {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        const data = await memoryService.getByDate(dateStr);
        setMemory(data ? data.content : "");
      } catch (error) {
        console.error("Failed to fetch memory:", error);
      } finally {
        setLoadingMemory(false);
      }
    };
    fetchMemory();
  }, [selectedDate]);

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const days = daysInMonth(year, month);
    const firstDay = firstDayOfMonth(year, month);
    
    const prevMonthDays = daysInMonth(year, month - 1);
    const calendar = [];

    // Prev month days
    for (let i = firstDay - 1; i >= 0; i--) {
      calendar.push({ day: prevMonthDays - i, month: month - 1, year, isCurrentMonth: false });
    }

    // Current month days
    for (let i = 1; i <= days; i++) {
      calendar.push({ day: i, month, year, isCurrentMonth: true });
    }

    // Next month days
    const remaining = 42 - calendar.length;
    for (let i = 1; i <= remaining; i++) {
      calendar.push({ day: i, month: month + 1, year, isCurrentMonth: false });
    }

    return calendar;
  }, [currentDate]);

  const tasksByDate = useMemo(() => {
    const map = {};
    todos.forEach(todo => {
      if (!todo.due_date) return;
      const dateKey = new Date(todo.due_date).toDateString();
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push(todo);
    });
    return map;
  }, [todos]);

  const selectedColor = useMemo(() => {
    const day = selectedDate.getDate();
    const month = selectedDate.getMonth();
    return DATE_COLORS[(day + month) % DATE_COLORS.length];
  }, [selectedDate]);

  const selectedTasks = useMemo(() => {
    return tasksByDate[selectedDate.toDateString()] || [];
  }, [selectedDate, tasksByDate]);

  const memoriesByDate = useMemo(() => {
    const map = {};
    allMemories.forEach(m => {
      // Convert backend YYYY-MM-DD to local Date string for comparison
      const d = new Date(m.date);
      map[d.toDateString()] = m;
    });
    return map;
  }, [allMemories]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleSaveTask = async (data) => {
    try {
      const res = await todoService.create(data);
      toast.success(res.message || ToastMessages.TODO_CREATED);
      fetchTodos();
    } catch {
      toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
    }
  };

  const handleSaveMemory = async () => {
    try {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      await memoryService.save(dateStr, memory);
      toast.success("Memory archived successfully");
      fetchMemories(); // Refresh indicators
    } catch (error) {
      toast.error("Failed to archive memory");
    }
  };

  const handleDeleteMemory = async () => {
    try {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      await memoryService.deleteByDate(dateStr);
      toast.success("Memory purged successfully");
      setMemory("");
      fetchMemories();
    } catch (error) {
      toast.error("Failed to purge memory");
    }
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 h-full animate-in fade-in duration-700">
      {/* Main Calendar Section */}
      <div className="flex-1 bg-white/[0.03] backdrop-blur-xl border border-white/5 rounded-[32px] p-8 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter">
              {currentDate.toLocaleString('default', { month: 'long' })} <span className="text-yellow-400">{currentDate.getFullYear()}</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Operational Timeline History</p>
          </div>
          <div className="flex items-center gap-3 bg-white/5 p-1.5 rounded-2xl border border-white/5">
            <button onClick={handlePrevMonth} className="p-2 hover:bg-white/10 rounded-xl transition-all text-white">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-[10px] font-black text-white uppercase tracking-widest hover:bg-white/10 rounded-xl transition-all">
              Today
            </button>
            <button onClick={handleNextMonth} className="p-2 hover:bg-white/10 rounded-xl transition-all text-white">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 flex-1 min-h-[500px]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center py-4 text-[10px] font-black text-gray-600 uppercase tracking-widest">
              {day}
            </div>
          ))}
          {calendarData.map((item, idx) => {
            const date = new Date(item.year, item.month, item.day);
            const dateKey = date.toDateString();
            const hasTasks = tasksByDate[dateKey]?.length > 0;
            const isSelected = selectedDate.toDateString() === dateKey;
            const isToday = new Date().toDateString() === dateKey;

            const colorIndex = (item.day + item.month) % DATE_COLORS.length;
            const activeColor = DATE_COLORS[colorIndex];

            return (
              <div
                key={idx}
                onClick={() => setSelectedDate(date)}
                className={`relative min-h-[80px] p-3 rounded-2xl border transition-all cursor-pointer group flex flex-col ${
                  item.isCurrentMonth ? 'bg-white/[0.02]' : 'opacity-20 pointer-events-none'
                } ${
                  isSelected 
                    ? `${activeColor.border} ${activeColor.bg}` 
                    : 'border-white/5 hover:border-white/20 hover:bg-white/[0.05]'
                }`}
                style={isSelected ? { boxShadow: `0 0 30px ${activeColor.glow}` } : {}}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-black ${isSelected ? activeColor.text : isToday ? 'text-white' : 'text-gray-500'}`}>
                      {item.day}
                    </span>
                    {memoriesByDate[dateKey] && (
                      <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 shadow-[0_0_10px_rgba(253,224,71,0.6)]" />
                    )}
                  </div>
                  {isToday && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />}
                </div>
                
                <div className="flex flex-wrap gap-1">
                  {tasksByDate[dateKey]?.slice(0, 3).map(todo => {
                    const Config = STATUS_CONFIG[todo.status] || STATUS_CONFIG.pending;
                    return (
                      <div key={todo.id} className={`w-1.5 h-1.5 rounded-full ${Config.color.replace('text-', 'bg-')}`} />
                    );
                  })}
                  {tasksByDate[dateKey]?.length > 3 && (
                    <span className="text-[8px] font-black text-gray-600">+{tasksByDate[dateKey].length - 3}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task Details Sidebar Section */}
      <div className="w-full xl:w-[400px] flex flex-col gap-6">
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/5 rounded-[32px] p-8 flex flex-col h-full min-h-[400px]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className={`text-xl font-black ${selectedColor.text} uppercase tracking-tighter transition-colors`}>
                {selectedDate.toLocaleDateString('default', { day: 'numeric', month: 'short' })}
              </h2>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Historical Schedule</p>
            </div>
            <button 
              onClick={() => setShowModal(true)}
              className={`p-3 ${selectedColor.text.replace('text-', 'bg-').replace('-500', '-400')} text-black rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_${selectedColor.glow}]`}
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {/* Memory Preview */}
            {memoriesByDate[selectedDate.toDateString()] && (
              <div className="mb-6 p-4 bg-yellow-400/5 border border-yellow-400/20 rounded-2xl animate-in slide-in-from-top-2 duration-500 group/memory">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <StickyNote size={14} className="text-yellow-400" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Memory Log</span>
                  </div>
                  <button 
                    onClick={handleDeleteMemory}
                    className="opacity-0 group-hover/memory:opacity-100 p-1 hover:bg-red-500/20 text-gray-500 hover:text-red-500 rounded-md transition-all"
                    title="Purge Memory"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <p className="text-xs text-gray-300 font-medium leading-relaxed italic">
                  "{memoriesByDate[selectedDate.toDateString()].content}"
                </p>
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center h-40">
                <div className="w-6 h-6 border-2 border-yellow-400/10 border-t-yellow-400 rounded-full animate-spin" />
              </div>
            ) : selectedTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-10 border border-dashed border-white/5 rounded-2xl">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <CalendarIcon size={20} className="text-gray-700" />
                </div>
                <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">No activities recorded</p>
              </div>
            ) : (
              selectedTasks.map((todo) => {
                const Config = STATUS_CONFIG[todo.status] || STATUS_CONFIG.pending;
                return (
                  <div key={todo.id} className="group bg-white/[0.04] border border-white/5 rounded-2xl p-4 transition-all hover:bg-white/[0.08] hover:border-white/10">
                    <div className="flex items-start gap-3 mb-2">
                      <div className={`p-1.5 rounded-lg bg-white/5 ${Config.color}`}>
                        <Config.icon size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-white truncate group-hover:text-yellow-400 transition-colors">{todo.title}</h4>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{todo.status.replace('_', ' ')}</p>
                      </div>
                    </div>
                    {todo.description && (
                      <p className="text-xs text-gray-400 line-clamp-1 mb-2 font-medium">{todo.description}</p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <TaskModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        onSave={handleSaveTask}
        initialData={{ 
          due_date: `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}` 
        }}
      />

      {/* Sticky Note Symbol / Memory Panel */}
      <div className={`fixed bottom-8 right-8 z-[150] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isNoteOpen ? 'w-[320px] h-[400px]' : 'w-14 h-14'}`}>
        {!isNoteOpen ? (
          <button 
            onClick={() => setIsNoteOpen(true)}
            className="w-full h-full bg-yellow-400 text-black rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(253,224,71,0.3)] hover:scale-110 active:scale-95 transition-all group"
            title="Open Memories"
          >
            <StickyNote size={24} className="group-hover:rotate-12 transition-transform" />
          </button>
        ) : (
          <div className="w-full h-full bg-[#111116] border border-white/10 rounded-[32px] shadow-[0_30px_60px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in zoom-in-75 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-yellow-400/10 text-yellow-400">
                  <StickyNote size={18} />
                </div>
                <div>
                  <span className="block text-[10px] font-black text-white uppercase tracking-widest leading-none mb-1">Daily Memory</span>
                  <span className="block text-[8px] font-black text-gray-500 uppercase tracking-widest leading-none">Operational Log</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {memory && (
                  <button 
                    onClick={handleDeleteMemory}
                    className="p-2 hover:bg-red-500/10 rounded-xl text-gray-500 hover:text-red-500 transition-all"
                    title="Purge Memory"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
                <button 
                  onClick={() => setIsNoteOpen(false)} 
                  className="p-2 hover:bg-white/5 rounded-xl text-gray-500 hover:text-white transition-all"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            
            {/* Content Area */}
            <div className="flex-1 p-6 flex flex-col">
              <div className="mb-4">
                <p className="text-[10px] text-yellow-400 font-black uppercase tracking-[0.2em]">
                  {selectedDate.toLocaleDateString('default', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>

              {loadingMemory ? (
                <div className="flex-1 flex items-center justify-center">
                  <Loader2 size={24} className="text-yellow-400 animate-spin" />
                </div>
              ) : (
                <textarea 
                  value={memory}
                  onChange={(e) => setMemory(e.target.value)}
                  placeholder="Capture your thoughts or events for this date..."
                  className="flex-1 bg-transparent text-sm text-gray-300 outline-none resize-none custom-scrollbar font-medium placeholder:text-gray-800 leading-relaxed"
                  autoFocus
                />
              )}
            </div>

            {/* Footer */}
            <div className="p-6 pt-0">
              <button 
                onClick={handleSaveMemory}
                disabled={loadingMemory}
                className="w-full h-12 bg-yellow-400 text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-yellow-300 transition-all hover:shadow-[0_0_20px_rgba(253,224,71,0.4)] active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
              >
                <Save size={16} /> Synchronize Memory
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
