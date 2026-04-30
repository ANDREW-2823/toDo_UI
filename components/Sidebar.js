import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  User,
  Settings,
  LogOut,
  Calendar,
  Layers,
  Plus,
  Trash2,
  Loader2,
  Tag
} from "lucide-react";
import Cookies from "js-cookie";
import { authService } from "@/lib/authService";
import { categoryService } from "@/lib/categoryService";
import { useToast } from "@/context/ToastContext";
import { ToastMessages } from "@/lib/toastConstants";
import { useTheme } from "@/context/ThemeContext";

const Sidebar = () => {
  const pathname = usePathname();
  const toast = useToast();
  const { theme } = useTheme();
  const [categories, setCategories] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [loadingCats, setLoadingCats] = useState(true);
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await categoryService.getAll();
      setCategories(res.data || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setLoadingCats(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      const res = await categoryService.create({ name: newCatName });
      setNewCatName("");
      setIsAdding(false);
      fetchCategories();
      toast.success(res.message);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.detail || "Failed to create category";
      toast.error(errorMsg);
    }
  };

  const handleDeleteCategory = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await categoryService.delete(id);
      fetchCategories();
      toast.success(res.message);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.detail || "Failed to remove category";
      toast.error(errorMsg);
    }
  };

  const handleLogout = () => {
    authService.logout();
    toast.success(ToastMessages.LOGOUT_SUCCESS);
    window.location.href = "/login";
  };

  const menuItems = [
    { name: "DASHBOARD", icon: LayoutDashboard, path: "/dashboard", activeColor: "bg-yellow-400 text-black" },
    { name: "MY TASKS", icon: CheckSquare, path: "/dashboard/tasks", activeColor: "bg-emerald-500 text-black" },
    { name: "CALENDAR", icon: Calendar, path: "/dashboard/calendar", activeColor: "bg-orange-500 text-black" },
    { name: "PROFILE", icon: User, path: "/dashboard/profile", activeColor: "bg-yellow-400 text-black" },
    { name: "SETTINGS", icon: Settings, path: "/dashboard/settings", activeColor: "bg-blue-500 text-white" },
  ];

  return (
    <aside className={`w-[220px] h-screen fixed left-0 top-0 flex flex-col py-6 px-3 z-[100] transition-all duration-500 border-r ${
      theme === 'dark' 
        ? 'bg-[#0a0a0f]/80 backdrop-blur-xl border-white/5' 
        : 'bg-white border-slate-200 shadow-sm'
    }`}>
      {/* Brand */}
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-8 h-8 rounded-md bg-yellow-400 flex items-center justify-center text-black font-black text-lg shadow-[0_0_15px_rgba(255,255,0,0.3)]">
          ✓
        </div>
        <span className={`text-xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          TODO <span className="text-yellow-400">PRO</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1.5 overflow-y-auto no-scrollbar pb-10">
        <p className={`text-[9px] font-black tracking-[0.3em] px-4 mb-2 uppercase ${theme === 'dark' ? 'text-gray-600' : 'text-slate-400'}`}>Primary Access</p>
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-[10px] font-black tracking-widest transition-all ${
                isActive 
                  ? item.activeColor
                  : theme === 'dark' 
                    ? "text-gray-500 hover:bg-white/5 hover:text-white"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <item.icon size={14} />
              {item.name}
            </Link>
          );
        })}

        {/* Categories Section */}
        <div className="mt-8 flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-4 mb-2">
            <p className={`text-[9px] font-black tracking-[0.3em] uppercase ${theme === 'dark' ? 'text-gray-600' : 'text-slate-400'}`}>Categories</p>
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="text-gray-500 hover:text-yellow-400 transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>

          <Link
            href="/dashboard"
            className={`flex items-center gap-3 px-4 py-1.5 rounded-lg text-[10px] font-black tracking-widest transition-all cursor-pointer ${
              !currentCategory 
                ? "bg-white/10 text-white" 
                : theme === 'dark' ? 'text-gray-500 hover:bg-white/5 hover:text-white' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Layers size={14} />
            ALL TASKS
          </Link>

          {isAdding && (
            <form onSubmit={handleAddCategory} className="px-2 mb-2">
              <input
                autoFocus
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Name..."
                className={`w-full h-8 px-3 rounded-md text-[10px] font-bold outline-none border transition-all ${
                  theme === 'dark' ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </form>
          )}

          {loadingCats ? (
            <div className="flex justify-center py-2"><Loader2 size={14} className="animate-spin text-gray-600" /></div>
          ) : (
            categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/dashboard?category=${cat.id}`}
                className={`group flex items-center justify-between px-4 py-1.5 rounded-lg text-[10px] font-black tracking-widest transition-all cursor-pointer ${
                  currentCategory === String(cat.id)
                    ? "bg-white/10 text-white"
                    : theme === 'dark' ? 'text-gray-500 hover:bg-white/5 hover:text-white' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.name.toUpperCase()}
                </div>
                <button 
                  onClick={(e) => handleDeleteCategory(cat.id, e)}
                  className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 transition-all"
                >
                  <Trash2 size={12} />
                </button>
              </Link>
            ))
          )}
        </div>
      </nav>

      {/* Footer */}
      <div className={`mt-auto pt-4 border-t ${theme === 'dark' ? 'border-white/10' : 'border-slate-100'}`}>
        <p className="text-[8px] text-center text-gray-600 font-black tracking-widest uppercase opacity-50">Operational Session Active</p>
      </div>
    </aside>
  );
};

export default Sidebar;
