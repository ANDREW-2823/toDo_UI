"use client";
import { useState, useEffect, useCallback } from "react";
import { 
  CheckCircle2, Clock, AlertCircle, 
  Plus, Trash2, Edit3, Calendar,
  PauseCircle, Search, LayoutGrid, List
} from "lucide-react";
import { todoService } from "@/lib/todoService";
import { useToast } from "@/context/ToastContext";
import { ToastMessages, ToastErrors } from "@/lib/toastConstants";
import DeleteModal from "@/components/DeleteModal";
import TaskModal from "@/components/TaskModal";

const STATUS_CONFIG = {
  not_started: { label: "NOT STARTED", icon: PauseCircle, color: "text-gray-400", bg: "bg-gray-400/10", border: "border-gray-400/20" },
  pending: { label: "PENDING", icon: Clock, color: "text-yellow-400", bg: "bg-yellow-400/10", border: "border-yellow-400/20" },
  in_progress: { label: "ONGOING", icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20" },
  completed: { label: "COMPLETED", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
};

export default function TasksPage() {
  const toast = useToast();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState("not_started");
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTodo, setEditTodo] = useState(null);
  const [deleteTodo, setDeleteTodo] = useState(null);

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

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleDelete = async () => {
    if (!deleteTodo) return;
    try {
      await todoService.delete(deleteTodo.id);
      toast.success(ToastMessages.TODO_DELETED);
      setDeleteTodo(null);
      fetchTodos();
    } catch {
      toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
    }
  };

  const handleSaveTask = async (data) => {
    try {
      if (editTodo) {
        await todoService.update(editTodo.id, data);
        toast.success(ToastMessages.TODO_UPDATED);
      } else {
        await todoService.create(data);
        toast.success(ToastMessages.TODO_CREATED);
      }
      fetchTodos();
    } catch {
      toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
      throw new Error("Failed to save task");
    }
  };

  const filteredTodos = todos.filter(t => 
    t.status === activeStatus && 
    (t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     (t.description || "").toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const statusCounts = {
    not_started: todos.filter(t => t.status === "not_started").length,
    pending: todos.filter(t => t.status === "pending").length,
    in_progress: todos.filter(t => t.status === "in_progress").length,
    completed: todos.filter(t => t.status === "completed").length,
  };

  const ActiveIcon = STATUS_CONFIG[activeStatus].icon;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tighter">My Workspace</h1>
          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-1">Manage and track your daily operations</p>
        </div>
        <button
          onClick={() => { setEditTodo(null); setShowModal(true); }}
          className="flex items-center justify-center gap-2 px-6 h-12 bg-yellow-400 text-black rounded-2xl text-sm font-black transition-all hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(253,224,71,0.2)] w-full md:w-auto"
        >
          <Plus size={18} /> NEW OPERATION
        </button>
      </div>

      {/* Toolbar & Filter Section */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 p-2 bg-white/[0.03] border border-white/5 rounded-[20px]">
          {Object.entries(STATUS_CONFIG).map(([status, config]) => (
            <button
              key={status}
              onClick={() => setActiveStatus(status)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeStatus === status 
                ? `${config.bg} ${config.color} border ${config.border}` 
                : "text-gray-500 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <config.icon size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">{config.label}</span>
              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                activeStatus === status ? "bg-white/10" : "bg-white/5"
              }`}>
                {statusCounts[status]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder={`Search ${STATUS_CONFIG[activeStatus].label.toLowerCase()} tasks...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-white/[0.03] border border-white/5 rounded-2xl text-white outline-none focus:border-yellow-400/50 transition-all text-sm font-medium"
          />
        </div>
      </div>

      {/* Tasks Content */}
      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[300px] gap-3">
            <div className="w-8 h-8 border-2 border-yellow-400/10 border-t-yellow-400 rounded-full animate-spin" />
            <p className="text-[10px] text-yellow-400 font-black uppercase tracking-widest">Loading operations...</p>
          </div>
        ) : filteredTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] border border-dashed border-white/5 rounded-[32px] bg-white/[0.01]">
            <div className="w-16 h-16 rounded-full bg-white/[0.02] flex items-center justify-center mb-4">
              <ActiveIcon size={24} className="text-gray-700" />
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight">No Tasks Found</h3>
            <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mt-1">
              Your {STATUS_CONFIG[activeStatus].label.toLowerCase()} queue is empty
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className="group relative bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-[24px] p-5 transition-all hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-2 rounded-lg ${STATUS_CONFIG[activeStatus].bg}`}>
                    <ActiveIcon size={14} className={STATUS_CONFIG[activeStatus].color} />
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => { setEditTodo(todo); setShowModal(true); }}
                      className="p-2 text-gray-500 hover:text-white rounded-xl hover:bg-white/5 transition-all"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button 
                      onClick={() => setDeleteTodo(todo)}
                      className="p-2 text-gray-500 hover:text-red-500 rounded-xl hover:bg-red-500/5 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-white mb-2 leading-tight group-hover:text-yellow-400 transition-colors">
                  {todo.title}
                </h3>
                
                {todo.description && (
                  <p className="text-xs text-gray-400 line-clamp-3 mb-6 leading-relaxed">
                    {todo.description}
                  </p>
                )}

                <div className="flex items-center justify-between pt-5 border-t border-white/5 mt-auto">
                  <div className="flex items-center gap-2 text-[10px] text-gray-500 font-black uppercase tracking-widest">
                    <Calendar size={12} className="text-yellow-400/50" />
                    {todo.due_date ? new Date(todo.due_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Unset"}
                  </div>
                  <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest ${
                    todo.priority === 'high' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                    todo.priority === 'medium' ? 'bg-yellow-400/10 text-yellow-400 border border-yellow-400/20' :
                    'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                  }`}>
                    {todo.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {deleteTodo && (
        <DeleteModal
          title={deleteTodo.title}
          onCancel={() => setDeleteTodo(null)}
          onConfirm={handleDelete}
        />
      )}

      <TaskModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditTodo(null); }}
        onSave={handleSaveTask}
        initialData={editTodo}
      />
    </div>
  );
}
