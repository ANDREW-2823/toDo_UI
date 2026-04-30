"use client";
import { useEffect, useRef } from "react";
import { AlertTriangle, X, Trash2 } from "lucide-react";

export default function DeleteModal({ title, onCancel, onConfirm }) {
  const modalRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handleEsc = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [onCancel]);

  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onCancel();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={handleOverlayClick}
    >
      <div 
        ref={modalRef}
        className="relative w-full max-w-[400px] bg-[#0a0a0f] border border-white/10 rounded-[32px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] overflow-hidden animate-in zoom-in-95 duration-300 p-8 text-center"
      >
        {/* Warning Icon */}
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 mx-auto mb-6">
          <AlertTriangle className="text-red-500" size={32} />
        </div>

        <h2 className="text-xl font-black text-white uppercase tracking-tight mb-2">
          Delete Task?
        </h2>
        <p className="text-sm text-gray-500 leading-relaxed mb-8">
          Are you sure you want to delete <span className="text-white font-bold">"{title}"</span>? This action is permanent and cannot be undone.
        </p>

        <div className="flex gap-4">
          <button
            onClick={onCancel}
            className="flex-1 h-14 bg-white/[0.03] border border-white/10 text-gray-400 rounded-2xl text-xs font-black uppercase tracking-widest hover:text-white hover:bg-white/[0.08] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-14 bg-red-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(239,68,68,0.2)] active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <Trash2 size={16} />
            <span>Delete</span>
          </button>
        </div>

        {/* Close Button Top Right */}
        <button
          onClick={onCancel}
          className="absolute top-6 right-6 p-2 text-gray-600 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}
