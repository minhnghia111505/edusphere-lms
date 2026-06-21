"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/store/authStore";
import { adminUserService } from "@/services/adminUserService";
import { User, UserStats, PageResponse } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  Users, UserCheck, GraduationCap, BookOpen, TrendingUp,
  Search, PlusCircle, Edit2, Trash2, ShieldCheck, ShieldOff,
  Loader2, ChevronLeft, ChevronRight, X, Shield, UserCog,
} from "lucide-react";

// ─── Helpers ────────────────────────────────────────────────────────────────

const ROLE_META: Record<string, { label: string; variant: "default" | "success" | "secondary"; icon: React.ComponentType<{ className?: string }> }> = {
  ADMIN:   { label: "Admin",    variant: "default",   icon: Shield },
  TEACHER: { label: "Giảng viên", variant: "success", icon: UserCog },
  STUDENT: { label: "Học viên",  variant: "secondary", icon: GraduationCap },
};

const ROLE_FILTERS = [
  { value: "", label: "Tất cả" },
  { value: "ADMIN",   label: "Admin" },
  { value: "TEACHER", label: "Giảng viên" },
  { value: "STUDENT", label: "Học viên" },
];

function UserAvatar({ user }: { user: User }) {
  const initials = user.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  return user.avatarUrl ? (
    <Image src={user.avatarUrl} alt={user.fullName} width={36} height={36} className="w-9 h-9 rounded-full object-cover" />
  ) : (
    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500/30 to-purple-500/30 border border-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-300 flex-shrink-0">
      {initials}
    </div>
  );
}

// ─── Edit Modal ─────────────────────────────────────────────────────────────

function EditUserModal({
  user,
  currentUserId,
  onClose,
  onSaved,
}: {
  user: User;
  currentUserId: number;
  onClose: () => void;
  onSaved: (updated: User) => void;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [role, setRole] = useState(user.role);
  const [isActive, setIsActive] = useState(user.isActive);
  const [saving, setSaving] = useState(false);

  const isSelf = user.id === currentUserId;

  const handleSave = async () => {
    if (!fullName.trim()) { toast.error("Tên không được để trống"); return; }
    setSaving(true);
    try {
      const res = await adminUserService.updateUser(user.id, { fullName, role, isActive });
      onSaved(res.data.data);
      toast.success("Đã cập nhật người dùng!");
      onClose();
    } catch { /* handled by interceptor */ }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-surface-800 border border-slate-700 rounded-2xl shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700/60">
          <h2 className="text-base font-bold text-white">Chỉnh sửa người dùng</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Avatar + email preview */}
          <div className="flex items-center gap-3 p-3 bg-slate-800/60 rounded-xl">
            <UserAvatar user={user} />
            <div>
              <p className="text-sm font-medium text-white">{user.email}</p>
              <p className="text-xs text-slate-500">ID #{user.id}</p>
            </div>
          </div>

          {/* Full name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Họ và tên</label>
            <input
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-brand-500 transition-all"
            />
          </div>

          {/* Role */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Vai trò</label>
            <select
              value={role}
              onChange={e => setRole(e.target.value as User["role"])}
              disabled={isSelf}
              className="w-full px-4 py-2.5 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-brand-500 transition-all disabled:opacity-50"
            >
              <option value="STUDENT">Học viên (STUDENT)</option>
              <option value="TEACHER">Giảng viên (TEACHER)</option>
              <option value="ADMIN">Quản trị viên (ADMIN)</option>
            </select>
            {isSelf && <p className="text-xs text-amber-400">Bạn không thể thay đổi role của chính mình.</p>}
          </div>

          {/* Active status */}
          <div className="flex items-center justify-between p-3 bg-slate-800/60 rounded-xl">
            <div>
              <p className="text-sm font-medium text-white">Trạng thái tài khoản</p>
              <p className="text-xs text-slate-500">{isActive ? "Đang hoạt động" : "Đã bị vô hiệu hóa"}</p>
            </div>
            <button
              type="button"
              disabled={isSelf}
              onClick={() => setIsActive(v => !v)}
              className={`relative w-12 h-6 rounded-full transition-all disabled:opacity-50 ${isActive ? "bg-green-500" : "bg-slate-600"}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${isActive ? "left-7" : "left-1"}`} />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t border-slate-700/60">
          <Button onClick={handleSave} loading={saving} className="flex-1">Lưu thay đổi</Button>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const { user: currentUser } = useAuthStore();

  const [stats, setStats] = useState<UserStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState({ page: 0, totalPages: 1, totalElements: 0 });
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(0);

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Load stats once
  useEffect(() => {
    adminUserService.getStats()
      .then(r => setStats(r.data.data))
      .catch(() => {});
  }, []);

  // Load users whenever filter/page changes
  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminUserService.getUsers({
        keyword: keyword || undefined,
        role: roleFilter || undefined,
        page: currentPage,
        size: 10,
      });
      const pageData: PageResponse<User> = res.data.data;
      setUsers(pageData.content);
      setPagination({
        page: pageData.pageNumber,
        totalPages: pageData.totalPages,
        totalElements: pageData.totalElements,
      });
    } catch { /* handled */ }
    finally { setLoading(false); }
  }, [keyword, roleFilter, currentPage]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(searchInput);
    setCurrentPage(0);
  };

  const handleToggleStatus = async (user: User) => {
    if (user.id === currentUser?.id) { toast.error("Bạn không thể tự vô hiệu hóa tài khoản mình!"); return; }
    setTogglingId(user.id);
    try {
      const res = await adminUserService.toggleStatus(user.id);
      setUsers(prev => prev.map(u => u.id === user.id ? res.data.data : u));
      setStats(prev => prev ? { ...prev } : prev); // trigger re-fetch stats optionally
      toast.success(res.data.data.isActive ? "Đã kích hoạt tài khoản" : "Đã vô hiệu hóa tài khoản");
    } catch { /* handled */ }
    finally { setTogglingId(null); }
  };

  const handleDelete = async (user: User) => {
    if (user.id === currentUser?.id) { toast.error("Bạn không thể xóa tài khoản của chính mình!"); return; }
    if (!confirm(`Xóa tài khoản "${user.fullName}" (${user.email})?\nHành động này không thể hoàn tác!`)) return;
    setDeletingId(user.id);
    try {
      await adminUserService.deleteUser(user.id);
      setUsers(prev => prev.filter(u => u.id !== user.id));
      setPagination(p => ({ ...p, totalElements: p.totalElements - 1 }));
      toast.success("Đã xóa người dùng!");
    } catch { /* handled */ }
    finally { setDeletingId(null); }
  };

  const handleUserSaved = (updated: User) => {
    setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
  };

  const isSelf = (u: User) => u.id === currentUser?.id;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Quản lý Người dùng</h1>
          <p className="text-slate-400 mt-1 text-sm">Quản lý tất cả tài khoản trong hệ thống</p>
        </div>
        <Link href="/dashboard/admin/users/create">
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Thêm người dùng
          </Button>
        </Link>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Tổng người dùng",  value: stats.totalUsers,       icon: Users,          color: "text-brand-400",   bg: "bg-brand-500/10",   border: "border-brand-500/20" },
            { label: "Quản trị viên",    value: stats.totalAdmins,      icon: Shield,         color: "text-red-400",     bg: "bg-red-500/10",     border: "border-red-500/20" },
            { label: "Giảng viên",       value: stats.totalTeachers,    icon: UserCog,        color: "text-purple-400",  bg: "bg-purple-500/10",  border: "border-purple-500/20" },
            { label: "Học viên",         value: stats.totalStudents,    icon: GraduationCap,  color: "text-green-400",   bg: "bg-green-500/10",   border: "border-green-500/20" },
            { label: "Mới tháng này",    value: stats.newUsersThisMonth, icon: TrendingUp,    color: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/20" },
          ].map(s => (
            <Card key={s.label} className={`border ${s.border}`}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div>
                  <div className="text-xl font-bold text-white">{s.value}</div>
                  <div className="text-xs text-slate-500 leading-tight">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên hoặc email..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-surface-800 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-all"
            />
            {searchInput && (
              <button type="button" onClick={() => { setSearchInput(""); setKeyword(""); setCurrentPage(0); }} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="h-3.5 w-3.5 text-slate-500 hover:text-white transition-colors" />
              </button>
            )}
          </div>
          <Button type="submit" variant="outline" className="flex-shrink-0">Tìm kiếm</Button>
        </form>

        {/* Role filter tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-surface-800 border border-slate-700/50">
          {ROLE_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => { setRoleFilter(f.value); setCurrentPage(0); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                roleFilter === f.value ? "bg-brand-500 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-7 w-7 text-brand-400 animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="h-12 w-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 font-medium">Không tìm thấy người dùng nào</p>
              <p className="text-slate-600 text-sm mt-1">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Người dùng</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Vai trò</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Ngày tạo</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Trạng thái</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/30">
                  {users.map(user => {
                    const roleMeta = ROLE_META[user.role];
                    const self = isSelf(user);
                    return (
                      <tr key={user.id} className="hover:bg-slate-800/30 transition-colors group">
                        {/* User info */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <UserAvatar user={user} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-semibold text-white truncate">{user.fullName}</span>
                                {self && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/20 font-medium">Bạn</span>}
                              </div>
                              <span className="text-xs text-slate-500 truncate block">{user.email}</span>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <roleMeta.icon className="h-3.5 w-3.5 text-slate-400" />
                            <Badge variant={roleMeta.variant} className="text-[11px]">{roleMeta.label}</Badge>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3.5 hidden md:table-cell">
                          <span className="text-xs text-slate-500">{formatDate(user.createdAt)}</span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium ${
                            user.isActive
                              ? "bg-green-500/10 text-green-400 border border-green-500/20"
                              : "bg-red-500/10 text-red-400 border border-red-500/20"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? "bg-green-400" : "bg-red-400"}`} />
                            {user.isActive ? "Hoạt động" : "Vô hiệu"}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            {/* Toggle status */}
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              disabled={self || togglingId === user.id}
                              onClick={() => handleToggleStatus(user)}
                              title={user.isActive ? "Vô hiệu hóa" : "Kích hoạt"}
                              className={user.isActive
                                ? "text-slate-500 hover:text-amber-400 hover:bg-amber-500/10"
                                : "text-slate-500 hover:text-green-400 hover:bg-green-500/10"
                              }
                            >
                              {togglingId === user.id
                                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                : user.isActive
                                  ? <ShieldOff className="h-3.5 w-3.5" />
                                  : <ShieldCheck className="h-3.5 w-3.5" />
                              }
                            </Button>

                            {/* Edit */}
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              onClick={() => setEditingUser(user)}
                              title="Chỉnh sửa"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>

                            {/* Delete */}
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              disabled={self || deletingId === user.id}
                              onClick={() => handleDelete(user)}
                              title="Xóa"
                              className="text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                            >
                              {deletingId === user.id
                                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                : <Trash2 className="h-3.5 w-3.5" />
                              }
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Tổng <span className="font-semibold text-white">{pagination.totalElements}</span> người dùng
          </p>
          <div className="flex items-center gap-1">
            <Button
              size="icon-sm"
              variant="ghost"
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: pagination.totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                  i === currentPage
                    ? "bg-brand-500 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <Button
              size="icon-sm"
              variant="ghost"
              disabled={currentPage >= pagination.totalPages - 1}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editingUser && currentUser && (
        <EditUserModal
          user={editingUser}
          currentUserId={currentUser.id}
          onClose={() => setEditingUser(null)}
          onSaved={handleUserSaved}
        />
      )}
    </div>
  );
}
