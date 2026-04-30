"use client"; // Fixed modal removal
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { ToastMessages, ToastErrors } from "@/lib/toastConstants";
import {
  Plus, CheckCircle2, Clock, AlertCircle,
  LayoutDashboard, Trash2, Edit3, Calendar, Search, Bell,
} from "lucide-react";
import { todoService } from "@/lib/todoService";
import { authService } from "@/lib/authService";
import DeleteModal from "@/components/DeleteModal";
import TaskModal from "@/components/TaskModal";
import CustomSelect from "@/components/CustomSelect";

const STATUS_OPTIONS = [
  { value: "", label: "ALL STATUS" },
  { value: "not_started", label: "NOT STARTED" },
  { value: "pending", label: "PENDING" },
  { value: "in_progress", label: "IN PROGRESS" },
  { value: "completed", label: "COMPLETED" },
];

import { useSearchParams } from "next/navigation";

import { useNotifications } from "@/context/NotificationContext";

export default function Dashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFilter = searchParams.get("category");
  
  const toast = useToast();
  const { reminders, showReminders, setShowReminders, fetchReminders } = useNotifications();
  const [user, setUser] = useState(null);
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTodo, setEditTodo] = useState(null);
  const [deleteTodo, setDeleteTodo] = useState(null);

  useEffect(() => {
    authService.getMe()
      .then(setUser)
      .catch(() => {}); // Removed redirect
  }, []);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await todoService.getAll({
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        category_id: categoryFilter || undefined,
      });
      setTodos(res.data || []);
    } catch {
      toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, categoryFilter]);

  useEffect(() => { 
    fetchTodos(); 
    fetchReminders();
  }, [fetchTodos, fetchReminders]);

  const handleDelete = async () => {
    if (!deleteTodo) return;
    try {
      const res = await todoService.delete(deleteTodo.id);
      toast.success(res.message || ToastMessages.TODO_DELETED);
      setDeleteTodo(null);
      fetchTodos();
      fetchReminders();
    } catch {
      toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
    }
  };

  const handleToggleComplete = async (todo) => {
    const newStatus = todo.status === "completed" ? "pending" : "completed";
    try {
      const res = await todoService.update(todo.id, { status: newStatus });
      toast.success(res.message || ToastMessages.TODO_UPDATED);
      fetchTodos();
      fetchReminders();
    } catch {
      toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
    }
  };

  const handleSaveTask = async (data) => {
    try {
      if (editTodo) {
        const res = await todoService.update(editTodo.id, data);
        toast.success(res.message || "Task updated successfully");
      } else {
        const res = await todoService.create(data);
        toast.success(res.message || ToastMessages.TODO_CREATED);
      }
      fetchTodos();
      fetchReminders();
    } catch (error) {
      const errorMsg = error.response?.data?.message || ToastErrors.INTERNAL_SERVER_ERROR;
      toast.error(errorMsg);
      throw new Error("Failed to save task");
    }
  };

  const filteredTodos = todos.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.description || "").toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: todos.length,
    notStarted: todos.filter((t) => t.status === "not_started").length,
    pending: todos.filter((t) => t.status === "pending").length,
    inProgress: todos.filter((t) => t.status === "in_progress").length,
    completed: todos.filter((t) => t.status === "completed").length,
  };

  // Bright SOLID Colors for Dark Background
  const priorityClass = { 
    high: "bg-red-500 text-white px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider", 
    medium: "bg-yellow-400 text-black px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider", 
    low: "bg-emerald-500 text-white px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider" 
  };
  
  const statusClass = {
    not_started: "border border-gray-500 text-gray-500 px-2 py-0.5 rounded-md text-[10px] font-black",
    pending: "border border-yellow-400 text-yellow-400 px-2 py-0.5 rounded-md text-[10px] font-black",
    in_progress: "border border-orange-500 text-orange-500 px-2 py-0.5 rounded-md text-[10px] font-black",
    completed: "bg-emerald-500 text-black px-2 py-0.5 rounded-md text-[10px] font-black",
  };
  
  const statusLabel = { not_started: "Not Started", pending: "Pending", in_progress: "In Progress", completed: "Completed" };

  const formatDate = (dt) => {
    if (!dt) return "—";
    return new Date(dt).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    });
  };

  return (
    <>

      <div className="fade-in space-y-4">
        {/* Reminders Banner */}
        {showReminders && reminders.length > 0 && (
          <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-2xl p-4 flex items-center justify-between animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-yellow-400 text-black flex items-center justify-center shadow-[0_0_20px_rgba(253,224,71,0.3)]">
                <AlertCircle size={20} />
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight">You have {reminders.length} urgent tasks!</h4>
                <p className="text-[10px] text-yellow-400/80 font-black uppercase tracking-widest">Tasks due tomorrow or recently overdue</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowReminders(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="fade-in space-y-4 pt-1">
        {/* Stats Grid - SOLID BRIGHT COLORS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Tasks", value: stats.total, icon: LayoutDashboard, color: "text-blue-400" },
            { label: "Not Started", value: stats.notStarted, icon: Clock, color: "text-gray-400" },
            { label: "In Progress", value: stats.inProgress, icon: AlertCircle, color: "text-orange-500" },
            { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "text-emerald-500" },
          ].map((s) => (
            <div key={s.label} className="bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-2xl p-4 transition-all hover:bg-white/[0.08] group">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{s.label}</span>
                <div className={`p-2 rounded-lg bg-white/5`}>
                  <s.icon size={14} className={s.color} />
                </div>
              </div>
              <p className={`text-3xl font-black ${s.color} leading-none`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="relative z-40 flex flex-wrap items-center gap-3 p-4 bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-2xl overflow-visible">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="w-full h-10 px-4 pl-10 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none transition-all focus:border-yellow-400"
            />
          </div>

          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_OPTIONS}
            className="w-[180px] h-10"
          />

          <button
            onClick={() => { setEditTodo(null); setShowModal(true); }}
            className="flex items-center justify-center gap-2 px-6 h-10 bg-yellow-400 text-black rounded-xl text-sm font-black transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus size={16} /> NEW TASK
          </button>
        </div>

        {/* Todo List */}
        <div className="space-y-3">
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-8 h-8 border-2 border-yellow-400/10 border-t-yellow-400 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-[10px] text-yellow-400 font-black uppercase tracking-widest">Loading Workspace...</p>
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 border-dashed rounded-2xl py-16 text-center">
              <h3 className="text-lg font-black text-white mb-1 uppercase tracking-tighter">No Tasks Found</h3>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Everything is clear</p>
            </div>
          ) : (
            filteredTodos.map((todo, i) => (
              <div
                key={todo.id}
                className="bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-2xl flex items-start gap-4 py-3 px-4 group transition-all hover:bg-white/[0.08] fade-in"
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                <button
                  onClick={() => handleToggleComplete(todo)}
                  className={`mt-1 w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center shrink-0 ${
                    todo.status === "completed" 
                      ? "bg-emerald-500 border-emerald-500 text-black" 
                      : "border-gray-800 hover:border-yellow-400"
                  }`}
                >
                  {todo.status === "completed" && <CheckCircle2 size={12} />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className={`text-sm font-black tracking-tight truncate ${todo.status === "completed" ? "text-gray-700 line-through" : "text-white"}`}>
                      {todo.title}
                    </h3>
                    <div className="flex gap-2 shrink-0">
                      <span className={priorityClass[todo.priority]}>{todo.priority}</span>
                      <span className={statusClass[todo.status]}>{statusLabel[todo.status]}</span>
                    </div>
                  </div>
                  {todo.description && (
                    <p className="text-xs text-gray-400 line-clamp-1 mb-2 leading-relaxed font-medium">
                      {todo.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-[10px] text-gray-500 font-black uppercase tracking-widest">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={10} /> {formatDate(todo.due_date)}
                    </span>
                    <span>CREATED {formatDate(todo.created_at)}</span>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditTodo(todo); setShowModal(true); }}
                    className="p-2 bg-white/5 border border-white/10 rounded-lg text-yellow-400 hover:bg-yellow-400 hover:text-black"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteTodo(todo)}
                    className="p-2 bg-white/5 border border-white/10 rounded-lg text-red-500 hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        {/* End of fade-in container */}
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
        defaultCategoryId={categoryFilter}
      />
    </>
  );
}
