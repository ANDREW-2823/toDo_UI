"use client";
import { useState, useEffect, useRef } from "react";
import { X, Check, Calendar, Type, AlignLeft, Flag, Clock } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { ToastErrors, ToastMessages } from "@/lib/toastConstants";
import CustomDatePicker from "@/components/CustomDatePicker";
import CustomSelect from "@/components/CustomSelect";
import { categoryService } from "@/lib/categoryService";

const PRIORITY_OPTIONS = [
  { value: "low", label: "LOW" },
  { value: "medium", label: "MEDIUM" },
  { value: "high", label: "HIGH" },
];

const STATUS_OPTIONS = [
  { value: "not_started", label: "NOT STARTED" },
  { value: "pending", label: "PENDING" },
  { value: "in_progress", label: "ONGOING" },
  { value: "completed", label: "COMPLETED" },
];

export default function TaskModal({ isOpen, onClose, onSave, initialData, defaultCategoryId }) {
  const modalRef = useRef(null);
  const toast = useToast();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
    due_date: "",
    category_id: "",
  });

  const [categories, setCategories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await categoryService.getAll();
        console.log("DEBUG: Modal Categories Response:", res);
        const cats = res.data || [];
        setCategories(cats.map(c => ({ value: c.id, label: c.name.toUpperCase() })));
      } catch (err) {
        console.error("Failed to load categories in modal", err);
      }
    };
    if (isOpen) fetchCats();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          title: initialData.title || "",
          description: initialData.description || "",
          priority: initialData.priority || "medium",
          status: initialData.status || "pending",
          due_date: initialData.due_date ? initialData.due_date.split("T")[0] : "",
          category_id: initialData.category_id || "",
        });
      } else {
        setFormData({
          title: "",
          description: "",
          priority: "medium",
          status: "not_started",
          due_date: "",
          category_id: defaultCategoryId || "",
        });
      }
      document.body.style.overflow = "hidden";
    }

    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, initialData, onClose]);

  const handleOverlayClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = true;
    if (!formData.due_date) newErrors.due_date = true;
    if (!formData.priority) newErrors.priority = true;
    if (!formData.status) newErrors.status = true;
    if (!formData.category_id && formData.category_id !== 0) newErrors.category_id = true;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error("Please fill in all mandatory fields");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const dataToSave = { ...formData };
      if (dataToSave.category_id === "") dataToSave.category_id = null;
      if (dataToSave.due_date === "") dataToSave.due_date = null;
      
      await onSave(dataToSave);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const isEditing = !!initialData;

  return (
    <div 
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={handleOverlayClick}
    >
      <div 
        ref={modalRef}
        className="relative w-full max-w-[500px] bg-[#0a0a0f] border border-white/10 rounded-[32px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] animate-in zoom-in-95 duration-300 flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5 bg-[#111118]">
          <h2 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-yellow-400/10 text-yellow-400 flex items-center justify-center">
              {isEditing ? <Check size={16} /> : <Type size={16} />}
            </div>
            {isEditing ? "Edit Task" : "New Task"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          <form id="task-form" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Title Input */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <Type size={12} /> Task Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="What needs to be done?"
                className={`w-full h-14 px-4 bg-[#111118] border rounded-xl text-white outline-none transition-all focus:border-yellow-400 focus:bg-[#1a1a24] text-sm font-medium ${
                  errors.title ? "border-red-500/50 bg-red-500/5" : "border-white/10"
                }`}
                autoFocus
              />
            </div>

            {/* Description Input */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                <AlignLeft size={12} /> Description (Optional)
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Add more details about this task..."
                rows={3}
                className="w-full p-4 bg-[#111118] border border-white/10 rounded-xl text-white outline-none transition-all focus:border-yellow-400 focus:bg-[#1a1a24] text-sm font-medium resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Priority Select */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <Flag size={12} /> Priority <span className="text-red-500">*</span>
                </label>
                <CustomSelect
                  value={formData.priority}
                  onChange={(val) => {
                    setFormData((prev) => ({ ...prev, priority: val }));
                    if (errors.priority) setErrors(prev => ({ ...prev, priority: false }));
                  }}
                  options={PRIORITY_OPTIONS}
                  className={`w-full h-14 ${errors.priority ? "border-red-500/50 rounded-xl" : ""}`}
                />
              </div>

              {/* Status Select */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <Clock size={12} /> Status <span className="text-red-500">*</span>
                </label>
                <CustomSelect
                  value={formData.status}
                  onChange={(val) => {
                    setFormData((prev) => ({ ...prev, status: val }));
                    if (errors.status) setErrors(prev => ({ ...prev, status: false }));
                  }}
                  options={STATUS_OPTIONS}
                  className={`w-full h-14 ${errors.status ? "border-red-500/50 rounded-xl" : ""}`}
                />
              </div>
            </div>

            {/* Due Date & Category */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <Calendar size={12} /> Due Date <span className="text-red-500">*</span>
                </label>
                <div className={errors.due_date ? "border border-red-500/50 rounded-xl overflow-hidden" : ""}>
                  <CustomDatePicker
                    value={formData.due_date}
                    onChange={(val) => {
                      setFormData((prev) => ({ ...prev, due_date: val }));
                      if (errors.due_date) setErrors(prev => ({ ...prev, due_date: false }));
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <AlignLeft size={12} /> Category <span className="text-red-500">*</span>
                </label>
                <CustomSelect
                  value={formData.category_id}
                  onChange={(val) => {
                    setFormData((prev) => ({ ...prev, category_id: val }));
                    if (errors.category_id) setErrors(prev => ({ ...prev, category_id: false }));
                  }}
                  options={[{ value: "", label: "SELECT CATEGORY" }, ...categories]}
                  className={`w-full h-14 ${errors.category_id ? "border-red-500/50 rounded-xl" : ""}`}
                />
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/5 bg-[#111118] flex gap-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-14 bg-white/[0.03] border border-white/10 text-gray-400 rounded-2xl text-xs font-black uppercase tracking-widest hover:text-white hover:bg-white/[0.08] transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="task-form"
            disabled={isSubmitting}
            className="flex-1 h-14 bg-yellow-400 text-black rounded-2xl text-xs font-black uppercase tracking-widest transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(253,224,71,0.2)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            ) : (
              <>
                <Check size={16} />
                <span>{isEditing ? "Save Changes" : "Create Task"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
