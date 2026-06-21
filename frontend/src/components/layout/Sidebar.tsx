"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { cn, getInitials } from "@/lib/utils";
import {
  LayoutDashboard, BookOpen, GraduationCap, Bell,
  MessageSquare, Award, Settings, LogOut, Menu, X,
  ChevronLeft, Users, BarChart3, PlusCircle, Map
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: string[];
  badge?: number;
}

const navItems: NavItem[] = [
  { label: "Tổng quan",     href: "/dashboard",          icon: LayoutDashboard },
  { label: "Khóa học",       href: "/dashboard/courses",   icon: BookOpen },
  { label: "Đang học",   href: "/dashboard/learning",  icon: GraduationCap, roles: ["STUDENT"] },
  { label: "Lộ trình",    href: "/dashboard/paths",     icon: Map, roles: ["STUDENT"] },
  { label: "Thông báo", href: "/dashboard/notifications", icon: Bell },
  { label: "Trợ lý AI",  href: "/dashboard/chatbot",   icon: MessageSquare },
  { label: "Chứng chỉ",  href: "/dashboard/certificates", icon: Award, roles: ["STUDENT"] },
  { label: "Quản lý",href: "/dashboard/manage",    icon: BarChart3, roles: ["TEACHER", "ADMIN"] },
  { label: "Lộ trình",  href: "/dashboard/manage/paths", icon: Map, roles: ["TEACHER", "ADMIN"] },
  { label: "Người dùng",  href: "/dashboard/admin/users", icon: Users, roles: ["ADMIN"] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const filtered = navItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role))
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700/50">
        <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-500/30">
          <span className="text-white font-black text-lg">E</span>
        </div>
        {!collapsed && (
          <span className="text-lg font-bold text-white">
            Edu<span className="text-brand-400">Sphere</span>
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {filtered.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
                isActive
                  ? "bg-brand-500/15 text-brand-400 border border-brand-500/20"
                  : "text-slate-400 hover:bg-slate-800/70 hover:text-white"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-500 rounded-r-full" />
              )}
              <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive ? "text-brand-400" : "text-slate-500 group-hover:text-slate-300")} />
              {!collapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Quick action */}
      {!collapsed && (user?.role === "TEACHER" || user?.role === "ADMIN") && (
        <div className="px-3 pb-3">
          <Link
            href="/dashboard/courses/create"
            className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 hover:bg-brand-500/20 transition-all text-sm font-medium"
          >
            <PlusCircle className="h-4 w-4" />
            Tạo khóa học
          </Link>
        </div>
      )}

      {/* User card */}
      <div className="border-t border-slate-700/50 p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center flex-shrink-0 text-white text-sm font-bold shadow-lg">
            {user ? getInitials(user.fullName) : "?"}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.fullName}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role?.toLowerCase()}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => setShowLogoutModal(true)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
              title="Đăng xuất"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex flex-col h-screen sticky top-0 bg-surface-900 border-r border-slate-700/50 transition-all duration-300 z-40",
        collapsed ? "w-[70px]" : "w-[240px]"
      )}>
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-surface-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-md"
        >
          <ChevronLeft className={cn("h-3 w-3 transition-transform", collapsed && "rotate-180")} />
        </button>
      </aside>

      {/* Mobile: hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-surface-800 border border-slate-700 text-slate-400 hover:text-white"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile: overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[240px] bg-surface-900 border-r border-slate-700/50 h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Logout Confirm Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setShowLogoutModal(false)} 
          />
          <div className="relative bg-surface-900 border border-slate-700/50 p-6 rounded-2xl shadow-2xl w-full max-w-sm animate-fade-in mx-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 flex-shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Xác nhận đăng xuất</h3>
            </div>
            <p className="text-sm text-slate-400 mb-6 pl-13">Bạn có chắc chắn muốn đăng xuất khỏi hệ thống EduSphere?</p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-surface-800 hover:text-white transition-all border border-slate-700/50"
              >
                Hủy bỏ
              </button>
              <button 
                onClick={() => {
                  logout().then(() => {
                    window.location.href = "/login";
                  });
                }}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition-all shadow-lg shadow-red-500/20 flex items-center gap-2"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
