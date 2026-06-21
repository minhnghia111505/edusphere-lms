"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Enrollment, Course, User } from "@/types";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import apiClient from "@/lib/apiClient";
import {
  BookOpen, GraduationCap, Award, TrendingUp, Clock, PlayCircle,
  ArrowRight, Sparkles, Users, Shield, UserCog, BarChart3,
  PlusCircle, Globe, FileText, ListVideo, CheckCircle2,
  Eye, Loader2,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface AdminDashboard {
  totalUsers: number; totalAdmins: number; totalTeachers: number;
  totalStudents: number; newUsersThisMonth: number;
  totalCourses: number; publishedCourses: number; draftCourses: number;
  totalEnrollments: number;
  recentUsers: User[];
  recentCourses: Course[];
}

interface TeacherDashboard {
  totalCourses: number; publishedCourses: number;
  draftCourses: number; totalStudents: number;
  courses: Course[];
}

// ─── Shared helpers ───────────────────────────────────────────────────────────

function WelcomeBanner({ user, subtitle, cta }: {
  user: User | null;
  subtitle: string;
  cta?: { label: string; href: string };
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900/80 via-brand-800/60 to-purple-900/80 border border-brand-700/30 p-8">
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 text-brand-300 text-sm font-medium mb-2">
          <Sparkles className="h-4 w-4" />
          Chào mừng trở lại!
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Chào {user?.fullName?.split(" ").pop()} 👋
        </h1>
        <p className="text-slate-400 mb-6 max-w-lg">{subtitle}</p>
        {cta && (
          <Link href={cta.href}>
            <Button className="gap-2">{cta.label} <ArrowRight className="h-4 w-4" /></Button>
          </Link>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, bg, border, sub }: {
  label: string; value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string; bg: string; border: string; sub?: string;
}) {
  return (
    <Card className={`hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-0.5 border ${border}`}>
      <CardContent className="p-5">
        <div className={`w-10 h-10 rounded-xl ${bg} border ${border} flex items-center justify-center mb-4`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-sm text-slate-500 mt-0.5">{label}</div>
        {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
      </CardContent>
    </Card>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════

function AdminDashboardView({ user }: { user: User | null }) {
  const [data, setData] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get<{ data: AdminDashboard }>("/api/dashboard/admin")
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const ROLE_META: Record<string, { label: string; color: string }> = {
    ADMIN:   { label: "Admin",       color: "text-red-400 bg-red-500/10 border-red-500/20" },
    TEACHER: { label: "Giảng viên",  color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
    STUDENT: { label: "Học viên",    color: "text-green-400 bg-green-500/10 border-green-500/20" },
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <WelcomeBanner
        user={user}
        subtitle={`Hệ thống đang vận hành với ${data?.totalUsers ?? "..."} người dùng và ${data?.totalCourses ?? "..."} khóa học.`}
        cta={{ label: "Quản lý người dùng", href: "/dashboard/admin/users" }}
      />

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-7 w-7 text-brand-400 animate-spin" /></div>
      ) : data && (
        <>
          {/* Stats: Users */}
          <div>
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">👥 Người dùng</h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <StatCard label="Tổng người dùng"   value={data.totalUsers}       icon={Users}        color="text-brand-400"  bg="bg-brand-500/10"  border="border-brand-500/20" />
              <StatCard label="Quản trị viên"     value={data.totalAdmins}      icon={Shield}       color="text-red-400"    bg="bg-red-500/10"    border="border-red-500/20" />
              <StatCard label="Giảng viên"         value={data.totalTeachers}    icon={UserCog}      color="text-purple-400" bg="bg-purple-500/10" border="border-purple-500/20" />
              <StatCard label="Học viên"           value={data.totalStudents}    icon={GraduationCap} color="text-green-400" bg="bg-green-500/10"  border="border-green-500/20" />
              <StatCard label="Mới tháng này"      value={data.newUsersThisMonth} icon={TrendingUp}  color="text-amber-400"  bg="bg-amber-500/10"  border="border-amber-500/20" />
            </div>
          </div>

          {/* Stats: Courses + Enrollments */}
          <div>
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">📚 Khóa học & Đăng ký</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard label="Tổng khóa học"   value={data.totalCourses}     icon={BookOpen}    color="text-brand-400"  bg="bg-brand-500/10"  border="border-brand-500/20" />
              <StatCard label="Đã xuất bản"      value={data.publishedCourses} icon={Globe}       color="text-green-400"  bg="bg-green-500/10"  border="border-green-500/20" />
              <StatCard label="Nháp"             value={data.draftCourses}     icon={FileText}    color="text-slate-400"  bg="bg-slate-500/10"  border="border-slate-500/20" />
              <StatCard label="Tổng lượt đăng ký" value={data.totalEnrollments} icon={BarChart3}  color="text-purple-400" bg="bg-purple-500/10" border="border-purple-500/20" />
            </div>
          </div>

          {/* Recent activity grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Users */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  Người dùng mới nhất
                  <Link href="/dashboard/admin/users" className="text-xs text-brand-400 hover:text-brand-300 font-normal">Xem tất cả →</Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                {data.recentUsers.map(u => {
                  const meta = ROLE_META[u.role];
                  const initials = u.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
                  return (
                    <div key={u.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/40 transition-colors">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500/30 to-purple-500/30 border border-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-300 flex-shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{u.fullName}</p>
                        <p className="text-xs text-slate-500 truncate">{u.email}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${meta.color}`}>{meta.label}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Recent Courses */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  Khóa học mới nhất
                  <Link href="/dashboard/manage" className="text-xs text-brand-400 hover:text-brand-300 font-normal">Xem tất cả →</Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                {data.recentCourses.map(c => (
                  <Link key={c.id} href={`/dashboard/courses/${c.id}`}>
                    <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/40 transition-colors group">
                      <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-4 w-4 text-brand-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate group-hover:text-brand-300 transition-colors">{c.title}</p>
                        <p className="text-xs text-slate-500">{c.teacherName} · {c.enrollmentCount} học viên</p>
                      </div>
                      <Badge variant={c.status === "PUBLISHED" ? "success" : "secondary"} className="text-[10px] flex-shrink-0">
                        {c.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/admin/users/create">
              <Button variant="outline" className="gap-2"><PlusCircle className="h-4 w-4" /> Thêm người dùng</Button>
            </Link>
            <Link href="/dashboard/courses/create">
              <Button variant="outline" className="gap-2"><PlusCircle className="h-4 w-4" /> Tạo khóa học</Button>
            </Link>
            <Link href="/dashboard/admin/users">
              <Button variant="ghost" className="gap-2"><Users className="h-4 w-4" /> Quản lý người dùng</Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEACHER DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════

function TeacherDashboardView({ user }: { user: User | null }) {
  const [data, setData] = useState<TeacherDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get<{ data: TeacherDashboard }>("/api/dashboard/teacher")
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      <WelcomeBanner
        user={user}
        subtitle={
          data
            ? `Bạn có ${data.totalCourses} khóa học với ${data.totalStudents} học viên đang theo học.`
            : "Đang tải dữ liệu..."
        }
        cta={{ label: "Tạo khóa học mới", href: "/dashboard/courses/create" }}
      />

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-7 w-7 text-brand-400 animate-spin" /></div>
      ) : data && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Tổng khóa học"    value={data.totalCourses}     icon={BookOpen}    color="text-brand-400"  bg="bg-brand-500/10"  border="border-brand-500/20" />
            <StatCard label="Tổng học viên"    value={data.totalStudents}    icon={Users}       color="text-green-400"  bg="bg-green-500/10"  border="border-green-500/20" />
            <StatCard label="Đã xuất bản"      value={data.publishedCourses} icon={Globe}       color="text-purple-400" bg="bg-purple-500/10" border="border-purple-500/20" />
            <StatCard label="Bản nháp"          value={data.draftCourses}     icon={FileText}    color="text-amber-400"  bg="bg-amber-500/10"  border="border-amber-500/20" />
          </div>

          {/* My Courses */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Khóa học của tôi</h2>
              <Link href="/dashboard/manage" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
                Quản lý tất cả →
              </Link>
            </div>

            {data.courses.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400 mb-4">Bạn chưa tạo khóa học nào</p>
                  <Link href="/dashboard/courses/create">
                    <Button className="gap-2"><PlusCircle className="h-4 w-4" /> Tạo khóa học đầu tiên</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {data.courses.map(course => (
                  <Card key={course.id} className="hover:border-brand-500/20 transition-all">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* Thumbnail / icon */}
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-600/20 to-purple-600/20 border border-brand-500/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {course.thumbnailUrl
                            ? <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                            : <BookOpen className="h-6 w-6 text-brand-400" />
                          }
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-sm font-semibold text-white truncate">{course.title}</span>
                            <Badge variant={course.status === "PUBLISHED" ? "success" : "secondary"} className="text-[10px]">
                              {course.status === "PUBLISHED" ? "Đã xuất bản" : "Bản nháp"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course.enrollmentCount} học viên</span>
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {formatDate(course.createdAt)}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Link href={`/dashboard/manage/courses/${course.id}/lessons`}>
                            <Button size="sm" variant="outline" className="gap-1.5 text-brand-400 border-brand-500/30 hover:bg-brand-500/10">
                              <ListVideo className="h-3.5 w-3.5" /> Bài giảng
                            </Button>
                          </Link>
                          <Link href={`/dashboard/courses/${course.id}`}>
                            <Button size="icon-sm" variant="ghost" title="Xem">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STUDENT DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════

function StudentDashboardView({ user }: { user: User | null }) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [certificates, setCertificates] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [enrollRes, coursesRes, certRes] = await Promise.allSettled([
        apiClient.get<{ data: { content: Enrollment[] } }>("/api/enrollments/my?size=6"),
        apiClient.get<{ data: { content: Course[] } }>("/api/courses?size=4"),
        apiClient.get<{ data: unknown[] }>("/api/certificates/my"),
      ]);

      const myEnrollments = enrollRes.status === "fulfilled"
        ? (enrollRes.value.data.data?.content ?? []) : [];
      const featured = coursesRes.status === "fulfilled"
        ? (coursesRes.value.data.data?.content ?? []) : [];
      const certs = certRes.status === "fulfilled"
        ? (certRes.value.data.data?.length ?? 0) : 0;

      setEnrollments(myEnrollments);
      setFeaturedCourses(featured);
      setCertificates(certs);
      setLoading(false);
    }
    load();
  }, []);

  const completed = enrollments.filter(e => e.completedAt).length;
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length) : 0;
  const inProgress = enrollments.filter(e => !e.completedAt && e.progress > 0).length;

  return (
    <div className="space-y-8 animate-fade-in">
      <WelcomeBanner
        user={user}
        subtitle={
          enrollments.length > 0
            ? `Bạn có ${inProgress} khóa học đang học. Hãy tiếp tục hành trình của mình!`
            : "Bắt đầu hành trình học tập của bạn ngay hôm nay!"
        }
        cta={{ label: "Khám phá khóa học", href: "/dashboard/courses" }}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Đã đăng ký"   value={enrollments.length} icon={BookOpen}    color="text-brand-400"  bg="bg-brand-500/10"  border="border-brand-500/20" />
        <StatCard label="Hoàn thành"   value={completed}          icon={CheckCircle2} color="text-green-400"  bg="bg-green-500/10"  border="border-green-500/20" />
        <StatCard label="Chứng chỉ"    value={certificates}       icon={Award}        color="text-yellow-400" bg="bg-yellow-500/10" border="border-yellow-500/20" />
        <StatCard label="Tiến độ TB"   value={`${avgProgress}%`}  icon={TrendingUp}   color="text-purple-400" bg="bg-purple-500/10" border="border-purple-500/20" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Continue learning */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Tiếp tục học</h2>
            <Link href="/dashboard/learning" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
              Xem tất cả
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-24 rounded-2xl shimmer" />)}
            </div>
          ) : enrollments.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <BookOpen className="h-10 w-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 mb-4">Chưa đăng ký khóa học nào</p>
                <Link href="/dashboard/courses">
                  <Button size="sm">Tìm khóa học</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {enrollments.map(enrollment => (
                <Card key={enrollment.id} className="hover:border-brand-500/20 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-600/30 to-purple-600/30 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-6 w-6 text-brand-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="text-sm font-semibold text-white truncate">{enrollment.course.title}</h3>
                          <Badge variant={enrollment.completedAt ? "success" : "default"} className="flex-shrink-0">
                            {enrollment.completedAt ? "✓ Xong" : `${enrollment.progress}%`}
                          </Badge>
                        </div>
                        <Progress value={enrollment.progress} className="h-1.5 mb-1" />
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {formatRelativeTime(enrollment.enrolledAt)}
                          </span>
                        </div>
                      </div>
                      <Link href={`/dashboard/courses/${enrollment.course.id}`}>
                        <button className="p-2 rounded-xl text-brand-400 hover:bg-brand-500/10 transition-all flex-shrink-0">
                          <PlayCircle className="h-5 w-5" />
                        </button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recommended */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Đề xuất</h2>
          <div className="space-y-3">
            {featuredCourses.map(course => (
              <Link key={course.id} href={`/dashboard/courses/${course.id}`}>
                <Card className="hover:border-brand-500/30 transition-all cursor-pointer group">
                  <CardContent className="p-4">
                    <div className="text-sm font-medium text-white group-hover:text-brand-300 transition-colors line-clamp-2 mb-2">
                      {course.title}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{course.teacherName}</span>
                      <Badge variant={course.price === 0 ? "success" : "outline"}>
                        {course.price === 0 ? "Miễn phí" : `${course.price.toLocaleString()}đ`}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <Link href="/dashboard/courses">
            <Button variant="outline" className="w-full gap-2">
              Tất cả khóa học <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE — Role Router
// ═══════════════════════════════════════════════════════════════════════════════

export default function DashboardPage() {
  const { user } = useAuthStore();

  if (!user) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
    </div>
  );

  if (user.role === "ADMIN")   return <AdminDashboardView user={user} />;
  if (user.role === "TEACHER") return <TeacherDashboardView user={user} />;
  return <StudentDashboardView user={user} />;
}
