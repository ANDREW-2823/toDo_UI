"use client";
import React, { useState, useEffect, useRef } from "react";
import { User, Mail, Shield, Calendar, Edit3, Save, Loader2, Camera, CheckCircle2, LayoutDashboard, Lock, Zap, Download, ShieldCheck, CheckCircle, Mail as MailIcon } from "lucide-react";
import { authService } from "@/lib/authService";
import { todoService } from "@/lib/todoService";
import { useToast } from "@/context/ToastContext";
import { ToastErrors, ToastMessages } from "@/lib/toastConstants";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "@/lib/cropImage";
import { useTheme } from "@/context/ThemeContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function ProfilePage() {
  const toast = useToast();
  const { theme } = useTheme();
  const fileInputRef = useRef(null);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ total: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState(null);
  
  const [imageToCrop, setImageToCrop] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [showAudit, setShowAudit] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await authService.getMe();
        setUser(userData);
        setFormData({
          full_name: userData.full_name || "",
          email: userData.email || "",
          password: "",
          confirmPassword: ""
        });

        const todosRes = await todoService.getAll();
        const todos = todosRes.data || [];
        setStats({
          total: todos.length,
          completed: todos.filter(t => t.status === "completed").length
        });
      } catch (error) {
        toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setImageToCrop(reader.result);
      setShowCropper(true);
    };
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleCropConfirm = async () => {
    try {
      const croppedImageBlob = await getCroppedImg(imageToCrop, croppedAreaPixels);
      const file = new File([croppedImageBlob], "profile_crop.jpg", { type: "image/jpeg" });
      const previewUrl = URL.createObjectURL(croppedImageBlob);
      setPendingPhoto({ file, previewUrl });
      setShowCropper(false);
      setImageToCrop(null);
      toast.success("Adjustment complete. Ready to synchronize.");
    } catch (e) {
      toast.error("Failed to process image adjustment");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsSaving(true);
    try {
      let updatedUser = null;
      if (pendingPhoto) {
        setIsUploading(true);
        updatedUser = await authService.uploadPhoto(pendingPhoto.file);
        setIsUploading(false);
        setPendingPhoto(null);
      }

      const payload = {
        full_name: formData.full_name,
        email: formData.email
      };
      if (formData.password) payload.password = formData.password;

      const response = await authService.updateMe(payload);
      setUser(response.data || updatedUser || user);
      setFormData(prev => ({ ...prev, password: "", confirmPassword: "" }));
      toast.success(response.message || "Identity and visual synchronized successfully");
    } catch (error) {
      const errorDetail = error.response?.data?.detail;
      toast.error(typeof errorDetail === "string" ? errorDetail : ToastErrors.INTERNAL_SERVER_ERROR);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      toast.success("Preparing identity report...");
      const res = await todoService.getAll();
      const todos = res.data || [];
      const dataStr = JSON.stringify({
        user: { username: user.username, full_name: user.full_name, email: user.email },
        stats: { total: stats.total, completed: stats.completed },
        tasks: todos
      }, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `report_${user.username}.json`;
      link.click();
      toast.success("Identity report exported successfully");
    } catch (error) {
      toast.error("Failed to export data");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <div className={`w-10 h-10 border-2 border-t-yellow-400 rounded-full animate-spin ${theme === 'dark' ? 'border-yellow-400/10' : 'border-slate-200'}`} />
        <p className="text-[10px] text-yellow-400 font-black uppercase tracking-widest">Accessing Profile...</p>
      </div>
    );
  }

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const profileImageUrl = pendingPhoto?.previewUrl || (user?.profile_image ? `${API_URL}${user.profile_image}` : null);

  return (
    <div className={`max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 transition-colors duration-500`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className={`text-5xl font-black uppercase tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Account Profile</h1>
          <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>Manage your identity and synchronization settings</p>
        </div>
        <div className="flex gap-12">
          <div className="text-center">
            <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>Total Operations</p>
            <p className={`text-3xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{stats.total}</p>
          </div>
          <div className="text-center">
            <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>Efficiency Rate</p>
            <p className="text-3xl font-black text-emerald-500">{completionRate}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Identity Card */}
        <div className={`lg:col-span-4 p-10 rounded-[48px] border transition-all duration-500 ${theme === 'dark' ? 'bg-[#111118] border-white/5' : 'bg-white border-slate-200 shadow-xl'}`}>
          <div className="flex flex-col items-center text-center space-y-8">
            <div className="relative group">
              <div className="w-48 h-48 rounded-[64px] overflow-hidden border-4 border-yellow-400/20 p-2 group-hover:border-yellow-400 transition-all duration-500">
                <div className="w-full h-full rounded-[48px] overflow-hidden bg-white/5">
                  {isUploading ? <Loader2 size={32} className="animate-spin text-yellow-400" /> : profileImageUrl ? <img src={profileImageUrl} alt="Profile" className="w-full h-full object-cover" /> : <User size={64} className="text-gray-500" />}
                </div>
              </div>
              <button onClick={() => fileInputRef.current.click()} className="absolute bottom-2 right-2 w-12 h-12 bg-yellow-400 text-black rounded-2xl flex items-center justify-center shadow-lg hover:scale-110 transition-all"><Camera size={20} /></button>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoSelect} />
            </div>
            <div className="space-y-2">
              <h2 className={`text-3xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.full_name || user?.username}</h2>
              <p className={`text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-gray-500' : 'text-slate-500'}`}>@{user?.username}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              <div className={`p-4 rounded-3xl border ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                <p className="text-[8px] font-black text-gray-500 uppercase mb-2">Rank</p>
                <div className="flex items-center justify-center gap-1.5 text-yellow-400 text-[10px] font-black uppercase"><Shield size={10} /> Pro</div>
              </div>
              <div className={`p-4 rounded-3xl border ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                <p className="text-[8px] font-black text-gray-500 uppercase mb-2">Since</p>
                <p className={`text-[10px] font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.created_at ? new Date(user.created_at).getFullYear() : 2026}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Form */}
        <div className={`lg:col-span-8 p-10 rounded-[48px] border transition-all duration-500 ${theme === 'dark' ? 'bg-[#111118] border-white/5' : 'bg-white border-slate-200 shadow-xl'}`}>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}><User size={12} className="text-emerald-500" /> Identity</label>
                <input type="text" value={formData.full_name} onChange={(e) => setFormData(p => ({ ...p, full_name: e.target.value }))} className={`w-full h-14 border rounded-2xl px-6 text-sm font-medium outline-none transition-all ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-500'}`} />
              </div>
              <div className="space-y-3">
                <label className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}><MailIcon size={12} className="text-blue-500" /> Email</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} className={`w-full h-14 border rounded-2xl px-6 text-sm font-medium outline-none transition-all ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500'}`} />
              </div>
              <div className="space-y-3">
                <label className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}><Lock size={12} className="text-orange-500" /> New Password</label>
                <input type="password" value={formData.password} onChange={(e) => setFormData(p => ({ ...p, password: e.target.value }))} className={`w-full h-14 border rounded-2xl px-6 text-sm font-medium outline-none transition-all ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:border-orange-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-orange-500'}`} placeholder="Leave blank to keep current" />
              </div>
              <div className="space-y-3">
                <label className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}><Shield size={12} className="text-orange-500" /> Confirm Password</label>
                <input type="password" value={formData.confirmPassword} onChange={(e) => setFormData(p => ({ ...p, confirmPassword: e.target.value }))} className={`w-full h-14 border rounded-2xl px-6 text-sm font-medium outline-none transition-all ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:border-orange-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-orange-500'}`} />
              </div>
            </div>
            <div className={`flex flex-col md:flex-row items-center justify-between gap-6 pt-8 border-t ${theme === 'dark' ? 'border-white/5' : 'border-slate-100'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-white/5 text-gray-500' : 'bg-slate-50 text-slate-400'}`}><Calendar size={18} /></div>
                <div>
                  <p className={`text-[8px] font-black uppercase ${theme === 'dark' ? 'text-gray-600' : 'text-slate-400'}`}>Synchronized</p>
                  <p className={`text-[10px] font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.updated_at ? new Date(user.updated_at).toLocaleDateString() : "Pending"}</p>
                </div>
              </div>
              <button type="submit" disabled={isSaving} className="w-full md:w-auto h-14 px-10 bg-yellow-400 text-black font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50">
                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />} Update Identity
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Tools */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className={`p-8 rounded-[40px] border transition-all group cursor-pointer ${theme === 'dark' ? 'bg-white/5 border-white/5 hover:bg-white/[0.08]' : 'bg-white border-slate-200 shadow-md hover:border-blue-300'}`} onClick={handleExportData}>
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500"><Download size={24} /></div>
            <div>
              <h4 className={`text-sm font-black uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Export Data</h4>
              <p className={`text-[10px] font-black uppercase mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>Download task history</p>
            </div>
          </div>
        </div>
        <div className={`p-8 rounded-[40px] border transition-all group cursor-pointer ${theme === 'dark' ? 'bg-white/5 border-white/5 hover:bg-white/[0.08]' : 'bg-white border-slate-200 shadow-md hover:border-emerald-300'}`} onClick={() => setShowAudit(true)}>
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500"><ShieldCheck size={24} /></div>
            <div>
              <h4 className={`text-sm font-black uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Security Audit</h4>
              <p className={`text-[10px] font-black uppercase mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>Review sync activity</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCropper && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowCropper(false)} />
          <div className="relative w-full max-w-lg bg-[#111118] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="p-6 border-b border-white/5 text-center">
              <h2 className="text-xl font-black text-white uppercase">Adjust Identity Visual</h2>
            </div>
            <div className="relative h-[400px] bg-black">
              <Cropper image={imageToCrop} crop={crop} zoom={zoom} aspect={1} cropShape="round" showGrid={false} onCropChange={setCrop} onCropComplete={onCropComplete} onZoomChange={setZoom} />
            </div>
            <div className="p-8 space-y-6">
              <input type="range" value={zoom} min={1} max={3} step={0.1} onChange={(e) => setZoom(parseFloat(e.target.value))} className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-yellow-400" />
              <div className="flex gap-4">
                <button onClick={() => setShowCropper(false)} className="flex-1 h-14 bg-white/5 text-gray-400 rounded-2xl text-[10px] font-black uppercase">Cancel</button>
                <button onClick={handleCropConfirm} className="flex-1 h-14 bg-yellow-400 text-black rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-yellow-400/20">Apply</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAudit && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowAudit(false)} />
          <div className="relative w-full max-w-lg bg-[#111118] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="p-8 border-b border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center"><Shield size={24} /></div>
              <div>
                <h2 className="text-xl font-black text-white uppercase">Security Audit</h2>
                <p className="text-[10px] text-gray-500 font-black uppercase mt-1">Operational integrity report</p>
              </div>
            </div>
            <div className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-3"><CheckCircle size={16} className="text-emerald-500" /><span className="text-xs font-bold text-white uppercase">Account Status</span></div>
                  <span className="text-[10px] font-black text-emerald-500 uppercase px-3 py-1 bg-emerald-500/10 rounded-full">Active</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-3"><Calendar size={16} className="text-blue-500" /><span className="text-xs font-bold text-white uppercase">Identity Created</span></div>
                  <span className="text-[10px] font-black text-gray-400 uppercase">{new Date(user?.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="p-6 bg-emerald-500/5 rounded-[24px] border border-emerald-500/10">
                <p className="text-[10px] text-emerald-500/70 font-bold uppercase leading-relaxed">All systems are operational. Your identity is currently synchronized across the secure network.</p>
              </div>
              <button onClick={() => setShowAudit(false)} className="w-full h-14 bg-white/5 text-white rounded-2xl text-[10px] font-black uppercase hover:bg-white/10 transition-all">Close Audit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
