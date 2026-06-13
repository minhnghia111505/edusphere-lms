"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { courseService } from "@/services/courseService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Enrollment, Course } from "@/types";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import Link from "next/link";
import {
  BookOpen, GraduationCap, Award, TrendingUp,
  Clock, PlayCircle, ArrowRight, Sparkles
} from "lucide-react";
import apiClient from "@/lib/apiClient";

interface DashboardStats {
  enrolledCourses: number;
  completedCourses: number;
  certificates: number;
  totalProgress: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({ enrolledCourses: 0, completedCourses: 0, certificates: 0, totalProgress: 0 });
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // Use allSettled so one failure doesn't crash the whole dashboard
        const [enrollRes, coursesRes] = await Promise.allSettled([
          apiClient.get<{ data: { content: Enrollment[] } }>("/api/enrollments/my?size=6"),
          courseService.getPublishedCourses({ size: 4 }),
        ]);

        const myEnrollments =
          enrollRes.status === "fulfilled"
            ? (enrollRes.value.data.data?.content ?? [])
            : [];

        const featured =
          coursesRes.status === "fulfilled"
            ? (coursesRes.value.data.data?.content ?? [])
            : [];

        setEnrollments(myEnrollments);
        setFeaturedCourses(featured);

        const completed = myEnrollments.filter((e) => e.completedAt).length;
        const avgProgress = myEnrollments.length
          ? Math.round(myEnrollments.reduce((s, e) => s + e.progress, 0) / myEnrollments.length)
          : 0;

        setStats({
          enrolledCourses: myEnrollments.length,
          completedCourses: completed,
          certificates: completed,
          totalProgress: avgProgress,
        });
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const statCards = [
    { label: "Đã đăng ký", value: stats.enrolledCourses, icon: BookOpen,     color: "text-brand-400",  bg: "bg-brand-500/10",  border: "border-brand-500/20" },
    { label: "Hoàn thành",        value: stats.completedCourses, icon: GraduationCap, color: "text-green-400",  bg: "bg-green-500/10",  border: "border-green-500/20" },
    { label: "Chứng chỉ",     value: stats.certificates,     icon: Award,         color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
    { label: "Tiến độ TB",     value: `${stats.totalProgress}%`, icon: TrendingUp,  color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900/80 via-brand-800/60 to-purple-900/80 border border-brand-700/30 p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-brand-300 text-sm font-medium mb-2">
            <Sparkles className="h-4 w-4" />
            Chào mừng trở lại!
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Chào {user?.fullName?.split(" ")[0]} 👋
          </h1>
          <p className="text-slate-400 mb-6 max-w-md">
            Tiếp tục hành trình học tập. Bạn có {stats.enrolledCourses - stats.completedCourses} khóa học đang dang dở.
          </p>
          <Link href="/dashboard/courses">
            <Button className="gap-2">
              Khám phá khóa học <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-0.5">
            <CardContent className="p-5">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} border ${stat.border} flex items-center justify-center mb-4`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-sm text-slate-500 mt-0.5">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Continue Learning */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Tiếp tục học</h2>
            <Link href="/dashboard/learning" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
              Xem tất cả
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 rounded-2xl shimmer" />
              ))}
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
              {enrollments.map((enrollment) => (
                <Card key={enrollment.id} className="hover:border-brand-500/20 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-600/30 to-purple-600/30 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-6 w-6 text-brand-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="text-sm font-semibold text-white truncate">
                            {enrollment.course.title}
                          </h3>
                          <Badge variant={enrollment.completedAt ? "success" : "default"} className="flex-shrink-0">
                            {enrollment.completedAt ? "Xong" : `${enrollment.progress}%`}
                          </Badge>
                        </div>
                        <Progress value={enrollment.progress} className="h-1.5 mb-1" />
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatRelativeTime(enrollment.enrolledAt)}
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

        {/* Recommended Courses */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Đề xuất</h2>
          <div className="space-y-3">
            {featuredCourses.map((course) => (
              <Link key={course.id} href={`/dashboard/courses/${course.id}`}>
                <Card className="hover:border-brand-500/30 transition-all cursor-pointer group">
                  <CardContent className="p-4">
                    <div className="text-sm font-medium text-white group-hover:text-brand-300 transition-colors line-clamp-2 mb-2">
                      {course.title}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{course.teacherName}</span>
                      <Badge variant={course.price === 0 ? "success" : "outline"}>
                        {course.price === 0 ? "Miễn phí" : `${course.price}đ`}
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
