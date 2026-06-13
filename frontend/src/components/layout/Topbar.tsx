"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { notificationService } from "@/services/notificationService";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { getInitials } from "@/lib/utils";

interface TopbarProps {
  title?: string;
}

export function Topbar({ title }: TopbarProps) {
  const { user } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationService.getUnreadCount()
      .then((res) => setUnreadCount(res.data.data.count))
      .catch(() => {});
  }, []);

  return (
    <header className="h-16 border-b border-slate-700/50 bg-surface-900/80 backdrop-blur-md sticky top-0 z-30 flex items-center px-6 gap-4">
      {/* Title */}
      {title && (
        <h1 className="text-lg font-semibold text-white hidden sm:block">{title}</h1>
      )}

      {/* Search */}
      <div className="flex-1 max-w-xs relative hidden md:block ml-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <Input
          placeholder="Tìm kiếm khóa học..."
          className="pl-9 h-9 bg-surface-800/60 border-slate-700/50 text-sm"
        />
      </div>

      <div className="flex items-center gap-3 ml-auto">
        {/* Notifications */}
        <Link
          href="/dashboard/notifications"
          className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>

        {/* Avatar */}
        <Link href="/dashboard/profile">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity shadow-lg shadow-brand-500/20">
            {user ? getInitials(user.fullName) : "?"}
          </div>
        </Link>
      </div>
    </header>
  );
}
