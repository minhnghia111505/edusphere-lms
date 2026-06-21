"use client";

import { useEffect, useState } from "react";
import { notificationService } from "@/services/notificationService";
import { Notification } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";
import { Bell, BookOpen, Award, CheckCheck, Trophy, Info, Loader2 } from "lucide-react";

const TYPE_ICONS = {
  COURSE:      { icon: BookOpen, color: "text-brand-400",  bg: "bg-brand-500/10"  },
  QUIZ:        { icon: Trophy,   color: "text-yellow-400", bg: "bg-yellow-500/10" },
  CERTIFICATE: { icon: Award,    color: "text-green-400",  bg: "bg-green-500/10"  },
  SYSTEM:      { icon: Info,     color: "text-slate-400",  bg: "bg-slate-700/50"  },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationService.getNotifications({ size: 50 })
      .then((res) => setNotifications(res.data.data.content))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleMarkOne = async (id: number) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Thông báo</h1>
          {unread > 0 && (
            <p className="text-sm text-slate-400 mt-1">{unread} chưa đọc</p>
          )}
        </div>
        {unread > 0 && (
          <Button variant="ghost" size="sm" onClick={handleMarkAll} className="gap-2">
            <CheckCheck className="h-4 w-4" /> Đánh dấu tất cả đã đọc
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 text-brand-400 animate-spin" />
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Bell className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">Chưa có thông báo nào</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => {
            const meta = TYPE_ICONS[notif.type] || TYPE_ICONS.SYSTEM;
            return (
              <div
                key={notif.id}
                onClick={() => !notif.isRead && handleMarkOne(notif.id)}
                className={`flex items-start gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                  notif.isRead
                    ? "border-slate-700/30 bg-surface-800/30 opacity-70"
                    : "border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/8"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <meta.icon className={`h-5 w-5 ${meta.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-white">{notif.title}</p>
                    {!notif.isRead && (
                      <div className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-sm text-slate-400 leading-relaxed">{notif.message}</p>
                  <p className="text-xs text-slate-600 mt-2">{formatRelativeTime(notif.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
