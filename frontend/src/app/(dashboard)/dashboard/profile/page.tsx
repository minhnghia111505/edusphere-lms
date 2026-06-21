"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getInitials, formatDate } from "@/lib/utils";
import apiClient from "@/lib/apiClient";
import toast from "react-hot-toast";
import { User, Lock, Camera, Save, Loader2 } from "lucide-react";

const profileSchema = z.object({
  fullName: z.string().min(2, "Tên phải có ít nhất 2 ký tự"),
  bio: z.string().max(300, "Giới thiệu tối đa 300 ký tự").optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: z
      .string()
      .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
      .regex(/[A-Z]/, "Phải có ít nhất một chữ hoa")
      .regex(/[a-z]/, "Phải có ít nhất một chữ thường")
      .regex(/\d/, "Phải có ít nhất một chữ số"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

const ROLE_BADGE: Record<string, "default" | "success" | "warning"> = {
  STUDENT: "default",
  TEACHER: "success",
  ADMIN:   "warning",
};

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName || "", bio: user?.bio || "" },
  });

  const passwordForm = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onSaveProfile = async (data: ProfileForm) => {
    setSavingProfile(true);
    try {
      const res = await apiClient.put("/api/users/profile", data);
      updateUser(res.data.data);
      toast.success("Đã cập nhật thông tin cá nhân!");
    } catch {/* handled */}
    finally { setSavingProfile(false); }
  };

  const onChangePassword = async (data: PasswordForm) => {
    setSavingPassword(true);
    try {
      await apiClient.put("/api/users/change-password", {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success("Đã đổi mật khẩu thành công!");
      passwordForm.reset();
    } catch {/* handled */}
    finally { setSavingPassword(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Hero card */}
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center gap-6">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-xl shadow-brand-500/20">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover rounded-2xl" />
                ) : (
                  getInitials(user?.fullName || "?")
                )}
              </div>
              <button className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="h-5 w-5 text-white" />
              </button>
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-white truncate">{user?.fullName}</h1>
              <p className="text-slate-400 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={ROLE_BADGE[user?.role || "STUDENT"]}>
                  {user?.role}
                </Badge>
                <span className="text-xs text-slate-500">
                  Thành viên từ {user?.createdAt ? formatDate(user.createdAt) : "—"}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-surface-800 border border-slate-700/50">
        {(["profile", "security"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab
                ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {tab === "profile" ? <User className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            {tab === "profile" ? "Thông tin" : "Bảo mật"}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {activeTab === "profile" && (
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cá nhân</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Họ và tên</label>
                <Input {...profileForm.register("fullName")} placeholder="Nhập họ và tên" />
                {profileForm.formState.errors.fullName && (
                  <p className="text-red-400 text-xs">{profileForm.formState.errors.fullName.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Email</label>
                <Input value={user?.email || ""} disabled className="opacity-50 cursor-not-allowed" />
                <p className="text-xs text-slate-500">Email không thể thay đổi</p>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Giới thiệu</label>
                <textarea
                  {...profileForm.register("bio")}
                  rows={3}
                  placeholder="Giới thiệu vài điều về bản thân..."
                  className="w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all resize-none"
                />
                {profileForm.formState.errors.bio && (
                  <p className="text-red-400 text-xs">{profileForm.formState.errors.bio.message}</p>
                )}
              </div>

              <Button type="submit" loading={savingProfile} className="gap-2">
                <Save className="h-4 w-4" /> Lưu thay đổi
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Security tab */}
      {activeTab === "security" && (
        <Card>
          <CardHeader>
            <CardTitle>Đổi mật khẩu</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-5">
              {([
                { field: "currentPassword", label: "Mật khẩu hiện tại" },
                { field: "newPassword",     label: "Mật khẩu mới" },
                { field: "confirmPassword", label: "Xác nhận mật khẩu" },
              ] as const).map(({ field, label }) => (
                <div key={field} className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-300">{label}</label>
                  <Input
                    {...passwordForm.register(field)}
                    type="password"
                    placeholder="••••••••"
                  />
                  {passwordForm.formState.errors[field] && (
                    <p className="text-red-400 text-xs">
                      {passwordForm.formState.errors[field]?.message}
                    </p>
                  )}
                </div>
              ))}
              <Button type="submit" loading={savingPassword} className="gap-2">
                <Lock className="h-4 w-4" /> Cập nhật mật khẩu
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
