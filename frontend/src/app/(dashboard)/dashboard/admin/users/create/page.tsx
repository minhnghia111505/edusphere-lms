"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { adminUserService } from "@/services/adminUserService";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft, Shield, UserCog, GraduationCap, Eye, EyeOff,
} from "lucide-react";
import toast from "react-hot-toast";

const schema = z.object({
  fullName: z.string().min(2, "Tên phải có ít nhất 2 ký tự").max(100),
  email: z.string().email("Địa chỉ email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  role: z.enum(["STUDENT", "TEACHER", "ADMIN"]),
});

type CreateUserForm = z.infer<typeof schema>;

const ROLES = [
  { value: "STUDENT",  label: "Học viên",       desc: "Có thể đăng ký và học các khóa học",           icon: GraduationCap, color: "border-green-500/40  bg-green-500/5  text-green-300" },
  { value: "TEACHER",  label: "Giảng viên",     desc: "Tạo và quản lý khóa học của mình",             icon: UserCog,       color: "border-purple-500/40 bg-purple-500/5 text-purple-300" },
  { value: "ADMIN",    label: "Quản trị viên",  desc: "Toàn quyền quản lý hệ thống và người dùng",    icon: Shield,        color: "border-red-500/40    bg-red-500/5    text-red-300" },
] as const;

export default function CreateUserPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CreateUserForm>({
    resolver: zodResolver(schema),
    defaultValues: { role: "STUDENT" },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data: CreateUserForm) => {
    setSaving(true);
    try {
      await adminUserService.createUser(data);
      toast.success(`Đã tạo tài khoản cho ${data.fullName}!`);
      router.push("/dashboard/admin/users");
    } catch { /* handled by interceptor */ }
    finally { setSaving(false); }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all";

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/admin/users" className="p-2 rounded-xl hover:bg-slate-800 transition-colors">
          <ChevronLeft className="h-5 w-5 text-slate-400" />
        </Link>
        <div>
          <p className="text-xs text-slate-500">Quản lý người dùng</p>
          <h1 className="text-xl font-bold text-white">Thêm người dùng mới</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* Role selector */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-white">Vai trò *</label>
          <div className="grid grid-cols-3 gap-2">
            {ROLES.map(r => (
              <button
                key={r.value}
                type="button"
                onClick={() => setValue("role", r.value)}
                className={`p-3 rounded-2xl border-2 text-left transition-all ${
                  selectedRole === r.value
                    ? r.color + " scale-[1.02]"
                    : "border-slate-700/50 bg-surface-900 text-slate-400 hover:border-slate-600"
                }`}
              >
                <r.icon className="h-5 w-5 mb-2" />
                <p className="text-xs font-bold">{r.label}</p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">{r.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Full name */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Họ và tên *</label>
          <input
            {...register("fullName")}
            className={inputClass}
            placeholder="Nguyễn Văn A"
            autoComplete="off"
          />
          {errors.fullName && <p className="text-red-400 text-xs">{errors.fullName.message}</p>}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Địa chỉ email *</label>
          <input
            {...register("email")}
            type="email"
            className={inputClass}
            placeholder="example@email.com"
            autoComplete="off"
          />
          {errors.email && <p className="text-red-400 text-xs">{errors.email.message}</p>}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Mật khẩu *</label>
          <div className="relative">
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              className={`${inputClass} pr-12`}
              placeholder="Tối thiểu 6 ký tự"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-xs">{errors.password.message}</p>}
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={saving} size="lg" className="flex-1">
            Tạo tài khoản
          </Button>
          <Link href="/dashboard/admin/users">
            <Button type="button" variant="outline" size="lg">Hủy</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
