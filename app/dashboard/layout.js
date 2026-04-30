"use client";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import NotificationCenter from "@/components/NotificationCenter";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/lib/authService";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { NotificationProvider } from "@/context/NotificationContext";

function DashboardContent({ children }) {
  const { theme } = useTheme();
  
  return (
    <div className={`flex min-h-screen relative transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0a0a0f] text-white' : 'bg-[#f8fafc] text-slate-900'}`}>
      <Sidebar />
      <div className="flex-1 ml-[220px] flex flex-col">
        <Header />
        <main className="mt-[60px] p-6 overflow-visible">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    setAuthorized(true);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      document.body.style.setProperty("--mouse-x", `${e.clientX}px`);
      document.body.style.setProperty("--mouse-y", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (!authorized) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0a0a0f] text-gray-400 font-bold uppercase tracking-widest text-[10px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500/10 border-t-emerald-500 rounded-full animate-spin" />
          Synchronizing Workspace...
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <NotificationProvider>
        <DashboardContent>{children}</DashboardContent>
      </NotificationProvider>
    </ThemeProvider>
  );
}
