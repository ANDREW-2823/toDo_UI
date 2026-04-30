"use client";
import React from "react";
import { X, Bell, Calendar, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { useNotifications } from "@/context/NotificationContext";

const NotificationCenter = () => {
  const { reminders, showReminders, setShowReminders } = useNotifications();

  if (!showReminders) return null;

  const formatDate = (dt) => {
    if (!dt) return "";
    return new Date(dt).toLocaleDateString("en-US", {
      month: "short", day: "numeric"
    });
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-400';
      default: return 'bg-emerald-500';
    }
  };

  return (
    <div className="fixed top-[70px] right-6 w-80 z-[1000] flex flex-col gap-3 pointer-events-none">
      {reminders.map((task, i) => (
        <div 
          key={task.id}
          className="pointer-events-auto bg-[#0a0a0f]/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-in slide-in-from-right-full duration-500 ease-out fill-mode-forwards"
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${getPriorityStyle(task.priority)} animate-pulse`} />
              <span className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em]">Urgent Reminder</span>
            </div>
            <button 
              onClick={() => {
                // For now, just dismiss the whole center if needed, or we could add individual dismiss
                if (reminders.length === 1) setShowReminders(false);
              }}
              className="text-gray-600 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <h4 className="text-sm font-black text-white mb-1 leading-tight">{task.title}</h4>
          <p className="text-[11px] text-gray-400 line-clamp-2 mb-3 leading-relaxed font-medium">
            {task.description || "No additional details provided."}
          </p>

          <div className="flex items-center justify-between pt-3 border-t border-white/5">
            <div className="flex items-center gap-2 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
              <Clock size={12} />
              DUE {formatDate(task.due_date)}
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg text-[9px] font-black text-gray-500 uppercase">
              <AlertCircle size={10} />
              {task.priority.toUpperCase()}
            </div>
          </div>

          {/* Progress bar simulation */}
          <div className="absolute bottom-0 left-0 h-0.5 bg-yellow-400 rounded-full animate-progress" style={{ width: '100%' }} />
        </div>
      ))}
      
      {reminders.length > 0 && (
        <button 
          onClick={() => setShowReminders(false)}
          className="pointer-events-auto mt-2 text-center text-[9px] font-black text-gray-600 hover:text-yellow-400 uppercase tracking-[0.3em] transition-all"
        >
          Clear All Notifications
        </button>
      )}
    </div>
  );
};

export default NotificationCenter;
