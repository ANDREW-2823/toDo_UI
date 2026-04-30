"use client";
import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";

const icons = {
  success: {
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
    color: "emerald",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    glow: "shadow-[0_0_20px_rgba(16,185,129,0.2)]",
    bar: "bg-emerald-500"
  },
  error: {
    icon: <AlertCircle className="w-5 h-5 text-rose-400" />,
    color: "rose",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
    glow: "shadow-[0_0_20px_rgba(244,63,94,0.2)]",
    bar: "bg-rose-500"
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
    color: "amber",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    glow: "shadow-[0_0_20px_rgba(245,158,11,0.2)]",
    bar: "bg-amber-500"
  },
  info: {
    icon: <Info className="w-5 h-5 text-sky-400" />,
    color: "sky",
    bg: "bg-sky-500/10",
    border: "border-sky-500/20",
    glow: "shadow-[0_0_20px_rgba(14,165,233,0.2)]",
    bar: "bg-sky-500"
  },
};

const Toast = ({ toast }) => {
  const { removeToast } = useToast();
  const [isClosing, setIsClosing] = useState(false);
  const config = icons[toast.type] || icons.info;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => removeToast(toast.id), 400);
  };

  return (
    <div
      className={`
        group relative flex items-center gap-4 min-w-[340px] max-w-md p-5 
        bg-[#0a0a0f]/90 backdrop-blur-2xl border ${config.border} rounded-[24px] 
        ${config.glow} shadow-2xl overflow-hidden
        transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1
        ${isClosing ? "animate-toast-out" : "animate-toast-in"}
        toast-shine
      `}
    >
      {/* Icon with background glow */}
      <div className={`flex-shrink-0 w-12 h-12 ${config.bg} rounded-2xl flex items-center justify-center relative overflow-hidden`}>
        <div className={`absolute inset-0 opacity-20 blur-xl ${config.bar}`} />
        <div className="relative z-10">{config.icon}</div>
      </div>

      <div className="flex-1 flex flex-col gap-0.5">
        <span className={`text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ${config.color === 'emerald' ? 'text-emerald-400' : config.color === 'rose' ? 'text-rose-400' : 'text-gray-400'}`}>
          {toast.type}
        </span>
        <div className="text-sm font-bold text-white/95 leading-snug">
          {toast.message}
        </div>
      </div>

      <button
        onClick={handleClose}
        className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-white/20 hover:text-white hover:bg-white/10 rounded-xl transition-all"
      >
        <X className="w-4 h-4" />
      </button>
      
      {/* Premium Progress Bar */}
      <div className="absolute bottom-0 left-0 h-[3px] bg-white/[0.03] w-full overflow-hidden rounded-b-[24px]">
        <div 
          className={`h-full ${config.bar} shadow-[0_0_10px_rgba(255,255,255,0.3)]`}
          style={{ 
            animation: `toast-progress ${toast.duration}ms linear forwards` 
          }}
        />
      </div>
    </div>
  );
};

export const ToastContainer = () => {
  const { toasts } = useToast();

  return (
    <div className="fixed top-8 right-8 z-[99999] flex flex-col gap-4">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
