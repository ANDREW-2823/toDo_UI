"use client";
import React, { useState, useEffect } from "react";
import { Bell, User } from "lucide-react";
import { authService } from "@/lib/authService";
import { todoService } from "@/lib/todoService";
import { useTheme } from "@/context/ThemeContext";
import { useNotifications } from "@/context/NotificationContext";

import { useToast } from "@/context/ToastContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const Header = () => {
  const [user, setUser] = useState(null);
  const toast = useToast();
  const { reminders, toggleReminders } = useNotifications();
  const { theme } = useTheme();

  useEffect(() => {
    authService.getMe().then(setUser).catch(() => {});
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "GOOD MORNING";
    if (hour < 17) return "GOOD AFTERNOON";
    return "GOOD EVENING";
  };

  const profileImageUrl = user?.profile_image ? `${API_URL}${user.profile_image}` : null;

  return (
    <header className={`backdrop-blur-xl border-b h-[60px] fixed top-0 right-0 left-[220px] flex items-center justify-between px-8 z-[90] transition-all duration-500 ${
      theme === 'dark' 
        ? 'bg-[#0a0a0f]/40 border-white/5' 
        : 'bg-white/80 border-slate-200 shadow-sm'
    }`}>
      {/* User Greeting */}
      <div>
        <h2 className={`text-xl font-black tracking-tighter uppercase transition-colors ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          {getGreeting()}, <span className="text-yellow-400">{user?.full_name?.split(" ")[0] || "USER"}!</span>
        </h2>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-6">
        <button 
          onClick={() => {
            toggleReminders();
            if (Notification.permission === "default") {
              Notification.requestPermission();
            }
          }}
          className="text-gray-400 hover:text-yellow-400 transition-colors relative flex"
        >
          <Bell size={20} />
          {reminders.length > 0 && (
            <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-[#0a0a0f] animate-bounce">
              {reminders.length}
            </span>
          )}
        </button>

        <div className={`flex items-center gap-4 pl-6 border-l ${theme === 'dark' ? 'border-white/10' : 'border-slate-200'}`}>
          <div className="text-right">
            <p className={`text-[11px] font-black leading-none mb-1 uppercase tracking-widest ${theme === 'dark' ? 'text-white' : 'text-slate-700'}`}>
              {user?.full_name?.split(" ")[0] || user?.username || "USER"}
            </p>
            <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest leading-none">
              ADMIN
            </p>
          </div>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-yellow-400 overflow-hidden border transition-all ${
            theme === 'dark' 
              ? 'bg-white/5 border-white/10' 
              : 'bg-slate-100 border-slate-200'
          }`}>
            {profileImageUrl ? (
              <img src={profileImageUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User size={18} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
