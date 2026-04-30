"use client";
import React, { useState, useEffect } from "react";
import { 
  Settings, 
  Moon, 
  Sun, 
  Bell, 
  Mail, 
  Shield, 
  Power,
  ToggleLeft,
  ToggleRight,
  Loader2,
  Lock,
  Globe,
  Database
} from "lucide-react";
import { authService } from "@/lib/authService";
import { useToast } from "@/context/ToastContext";
import { ToastErrors } from "@/lib/toastConstants";
import { useTheme } from "@/context/ThemeContext";

export default function SettingsPage() {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingField, setSavingField] = useState(null);
  const { theme, toggleTheme } = useTheme();

  const [emailInput, setEmailInput] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await authService.getMe();
        setUser(userData);
        setEmailInput(userData.email || "");
      } catch (error) {
        toast.error(ToastErrors.INTERNAL_SERVER_ERROR);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [toast]);

  const handleUpdateSetting = async (field, value) => {
    setSavingField(field);
    try {
      const response = await authService.updateMe({ [field]: value });
      setUser(response.data);
      if (field === "theme") toggleTheme(value);
      toast.success(response.message || `${field.replace("_", " ").toUpperCase()} updated successfully`);
    } catch (error) {
      const errorDetail = error.response?.data?.detail;
      toast.error(typeof errorDetail === "string" ? errorDetail : `Failed to update ${field}`);
    } finally {
      setSavingField(null);
    }
  };

  if (loading) {
// ... existing loading logic ...
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <div className={`w-10 h-10 border-2 border-t-blue-500 rounded-full animate-spin ${theme === 'dark' ? 'border-blue-500/10' : 'border-slate-200'}`} />
        <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest">Loading Preferences...</p>
      </div>
    );
  }

  const SettingRow = ({ icon: Icon, label, description, children, field }) => (
    <div className={`flex items-center justify-between p-6 rounded-3xl group transition-all duration-500 border ${
      theme === 'dark' 
        ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04]' 
        : 'bg-white border-slate-200 hover:border-blue-200 shadow-sm'
    }`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
          theme === 'dark' ? 'bg-white/5 text-gray-400 group-hover:text-blue-400' : 'bg-slate-100 text-slate-400 group-hover:text-blue-500'
        }`}>
          <Icon size={20} />
        </div>
        <div>
          <h3 className={`text-sm font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{label}</h3>
          <p className={`text-[10px] font-black uppercase tracking-widest mt-0.5 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>{description}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {savingField === field && <Loader2 size={16} className="animate-spin text-blue-500" />}
        {children}
      </div>
    </div>
  );

  return (
    <div className={`max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 transition-colors duration-500`}>
      {/* Header */}
      <div className="flex items-center gap-6 mb-12">
        <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shadow-xl transition-all ${
          theme === 'dark' ? 'bg-blue-500/10 text-blue-500 shadow-blue-500/10' : 'bg-blue-500 text-white shadow-blue-500/20'
        }`}>
          <Settings size={32} />
        </div>
        <div>
          <h1 className={`text-4xl font-black uppercase tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            System Settings
          </h1>
          <p className={`text-[10px] font-black uppercase tracking-[0.2em] mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
            Operational Preferences & Identity Management
          </p>
        </div>
      </div>

      {/* Main Settings Grid */}
      <div className="space-y-4">
        
        {/* Account Section */}
        <div className="pt-4 pb-2 px-4">
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">Account Identity</p>
        </div>
        
        <SettingRow 
          icon={Mail} 
          label="Communication Line" 
          description="Exchange your primary sync email"
          field="email"
        >
          <div className="flex items-center gap-2">
            <input 
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className={`h-10 px-4 rounded-xl text-[11px] font-bold outline-none transition-all w-[200px] border ${
                theme === 'dark' 
                  ? 'bg-white/5 border-white/10 text-white focus:border-blue-500' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500'
              }`}
            />
            <button
              onClick={() => handleUpdateSetting("email", emailInput)}
              disabled={emailInput === user?.email || savingField === "email"}
              className="h-10 px-4 bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-600 disabled:opacity-30 disabled:grayscale transition-all active:scale-95"
            >
              Exchange
            </button>
          </div>
        </SettingRow>

        <SettingRow 
          icon={Power} 
          label="Account Status" 
          description="Toggle account operational state"
          field="is_active"
        >
          <button 
            onClick={() => handleUpdateSetting("is_active", !user?.is_active)}
            className={`transition-all hover:scale-110 active:scale-95 ${user?.is_active ? 'text-emerald-500' : 'text-red-500'}`}
          >
            {user?.is_active ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
          </button>
        </SettingRow>

        {/* Interface Section */}
        <div className="pt-8 pb-2 px-4">
          <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.3em]">Interface Preferences</p>
        </div>

        <SettingRow 
          icon={user?.theme === 'dark' ? Moon : Sun} 
          label="Visual Protocol" 
          description="Switch between Light and Dark mode"
          field="theme"
        >
          <div className={`flex p-1 rounded-2xl border transition-all ${
            theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-100 border-slate-200 shadow-inner'
          }`}>
            <button 
              onClick={() => handleUpdateSetting("theme", "light")}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                user?.theme === 'light' ? 'bg-blue-500 text-white shadow-lg' : theme === 'dark' ? 'text-gray-500 hover:text-white' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Light
            </button>
            <button 
              onClick={() => handleUpdateSetting("theme", "dark")}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                user?.theme === 'dark' ? 'bg-blue-500 text-white shadow-lg' : theme === 'dark' ? 'text-gray-500 hover:text-white' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Dark
            </button>
          </div>
        </SettingRow>

        <SettingRow 
          icon={Bell} 
          label="Sync Notifications" 
          description="Real-time operational alerts"
          field="notifications_enabled"
        >
          <button 
            onClick={() => handleUpdateSetting("notifications_enabled", !user?.notifications_enabled)}
            className={`transition-all hover:scale-110 active:scale-95 ${user?.notifications_enabled ? 'text-blue-500' : 'text-gray-400'}`}
          >
            {user?.notifications_enabled ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
          </button>
        </SettingRow>
      </div>

      {/* Security Info Placeholder (Functional) */}
      <div className={`mt-12 p-8 border border-dashed rounded-[32px] transition-all duration-500 ${
        theme === 'dark' ? 'border-white/5 bg-white/[0.01]' : 'border-slate-200 bg-slate-50/50 shadow-sm'
      }`}>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-100 text-emerald-600'}`}>
            <Shield size={20} />
          </div>
          <div>
            <h4 className={`text-sm font-black uppercase tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Operational Security</h4>
            <p className={`text-xs font-medium leading-relaxed ${theme === 'dark' ? 'text-gray-500' : 'text-slate-500'}`}>
              Your preferences are synchronized securely across our encrypted network. Changes made to Account Status or Visual Protocols are applied instantly to your session and backed up to the main database.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
