"use client";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { ToastMessages, ToastErrors } from "@/lib/toastConstants";
import { Eye, EyeOff, Mail, Lock, User, UserPlus, Loader2, ArrowRight } from "lucide-react";
import { authService } from "@/lib/authService";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const passwordValue = watch("password");

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authService.register({
        full_name: data.full_name,
        username: data.username,
        email: data.email,
        password: data.password,
      });
      toast.success(ToastMessages.REGISTER_SUCCESS);
      router.push("/dashboard");
    } catch (err) {
      const errorDetail = err?.response?.data?.detail;
      const errorMessage = Array.isArray(errorDetail)
        ? errorDetail[0]?.msg
        : typeof errorDetail === "string"
        ? errorDetail
        : "Registration failed. Try again.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(16,185,129,0.1)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-[440px] fade-in relative z-10">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-[#10b981] to-[#059669] flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(16,185,129,0.3)] text-white text-2xl font-bold">
            ✓
          </div>
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">
            Join <span className="bg-linear-to-br from-[#10b981] to-emerald-400 bg-clip-text text-transparent">ToDo Pro</span>
          </h1>
          <p className="text-gray-500 text-sm font-medium">
            Start organizing your productivity today
          </p>
        </div>

        {/* Register Card */}
        <div className="bg-[#111118] border border-white/5 rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Full Name</label>
              <div className="relative group">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#10b981] transition-colors" />
                <input
                  {...register("full_name", { required: "Full name is required" })}
                  placeholder="John Doe"
                  className="w-full h-11 bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 text-sm text-white placeholder:text-gray-700 outline-none transition-all focus:border-[#10b981]/50 focus:ring-4 focus:ring-[#10b981]/10"
                />
              </div>
              {errors.full_name && <p className="text-[10px] text-red-500 font-bold ml-1 uppercase">{errors.full_name.message}</p>}
            </div>

            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Username</label>
              <div className="relative group">
                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#10b981] transition-colors" />
                <input
                  {...register("username", { required: "Username is required" })}
                  placeholder="johndoe"
                  className="w-full h-11 bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 text-sm text-white placeholder:text-gray-700 outline-none transition-all focus:border-[#10b981]/50 focus:ring-4 focus:ring-[#10b981]/10"
                />
              </div>
              {errors.username && <p className="text-[10px] text-red-500 font-bold ml-1 uppercase">{errors.username.message}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#10b981] transition-colors" />
                <input
                  {...register("email", { required: "Email is required" })}
                  type="email"
                  placeholder="you@example.com"
                  className="w-full h-11 bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 text-sm text-white placeholder:text-gray-700 outline-none transition-all focus:border-[#10b981]/50 focus:ring-4 focus:ring-[#10b981]/10"
                />
              </div>
              {errors.email && <p className="text-[10px] text-red-500 font-bold ml-1 uppercase">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Password</label>
              <div className="relative group">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#10b981] transition-colors" />
                <input
                  {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 chars" } })}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full h-11 bg-white/5 border border-white/10 rounded-xl pl-11 pr-11 text-sm text-white placeholder:text-gray-700 outline-none transition-all focus:border-[#10b981]/50 focus:ring-4 focus:ring-[#10b981]/10"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-[10px] text-red-500 font-bold ml-1 uppercase">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-600 uppercase tracking-widest ml-1">Confirm Password</label>
              <div className="relative group">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#10b981] transition-colors" />
                <input
                  {...register("confirmPassword", { 
                    required: "Please confirm your password",
                    validate: (v) => v === passwordValue || "Passwords do not match"
                  })}
                  type={showConfirm ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full h-11 bg-white/5 border border-white/10 rounded-xl pl-11 pr-11 text-sm text-white placeholder:text-gray-700 outline-none transition-all focus:border-[#10b981]/50 focus:ring-4 focus:ring-[#10b981]/10"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-[10px] text-red-500 font-bold ml-1 uppercase">{errors.confirmPassword.message}</p>}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-4 bg-linear-to-br from-[#10b981] to-[#059669] text-white rounded-xl font-bold text-sm shadow-lg shadow-[#10b981]/20 transition-all hover:-translate-y-0.5 hover:shadow-[#10b981]/40 active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  Create Account
                  <UserPlus size={18} className="group-hover:scale-110 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500 font-medium">
              Already have an account?{" "}
              <Link href="/login" className="text-emerald-500 font-bold hover:text-emerald-400 transition-colors">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
