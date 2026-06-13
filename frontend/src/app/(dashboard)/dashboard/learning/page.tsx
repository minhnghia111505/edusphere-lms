"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Enrollment, Lesson } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import apiClient from "@/lib/apiClient";
import { lessonService } from "@/services/lessonService";
import {
  BookOpen, CheckCircle2, Clock, PlayCircle, ArrowRight,
  Award, Loader2, Trophy, GraduationCap
} from "lucide-react";

export default function MyLearningPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [lessonMaps, setLessonMaps] = useState<Record<number, Lesson[]>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  useEffect(() => {
    apiClient.get<{ data: { content: Enrollment[] } }>("/api/enrollments/my?size=50")
      .then(async (r) => {
        const enrs = r.data.data.content || [];
        setEnrollments(enrs);
        // Load lessons for each course to find "next lesson"
        const maps: Record<number, Lesson[]> = {};
        await Promise.allSettled(
          enrs.map(async (e) => {
            try {
              const res = await lessonService.getLessonsByCourse(e.course.id);
              maps[e.course.id] = res.data.data;
            } catch { /* ignore */ }
          })
        );
        setLessonMaps(maps);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = enrollments.filter((e) => {
    if (filter === "active")    return !e.completedAt;
    if (filter === "completed") return !!e.completedAt;
    return true;
  });

  const completed = enrollments.filter((e) => e.completedAt).length;
  const inProgress = enrollments.filter((e) => !e.completedAt && e.progress > 0).length;
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
    : 0;

  const getNextLesson = (courseId: number) => {
    const lessons = lessonMaps[courseId] || [];
    return lessons.find(l => !l.isCompleted) || lessons[0];
  };

  const FILTER_LABELS: Record<string, string> = { all: "Tất cả", active: "Đang học", completed: "Hoàn thành" };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Khóa học của tôi</h1>
        <p className="text-slate-400 mt-1">Theo dõi tiến độ học tập của bạn</p>
      </div>

      {/* Stats bar */}
      {!loading && enrollments.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Đã đăng ký",  value: enrollments.length, icon: BookOpen,      color: "text-brand-400",  bg: "bg-brand-500/10" },
            { label: "Hoàn thành",  value: completed,           icon: Trophy,        color: "text-green-400",  bg: "bg-green-500/10" },
            { label: "Trung bình",  value: `${avgProgress}%`,   icon: GraduationCap, color: "text-purple-400", bg: "bg-purple-500/10" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0`}>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <div>
                  <div className="text-lg font-bold text-white">{s.value}</div>
                  <div className="text-xs text-slate-500">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-surface-800 border border-slate-700/50 w-fit">
        {(["all", "active", "completed"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === f ? "bg-brand-500 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            {FILTER_LABELS[f]}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-300 text-lg font-medium mb-2">
              {filter === "completed" ? "Chưa có khóa học nào hoàn thành" : "Bạn chưa đăng ký khóa học nào"}
            </p>
            <p className="text-slate-500 text-sm mb-6">
              {filter === "completed" ? "Hoàn thành một khóa học để nhận chứng chỉ" : "Tìm kiếm và đăng ký khóa học để bắt đầu học"}
            </p>
            <Link href="/dashboard/courses">
              <Button>Khám phá khóa học</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((enrollment) => {
            const nextLesson = getNextLesson(enrollment.course.id);
            const isCompleted = !!enrollment.completedAt;
            const courseLessons = lessonMaps[enrollment.course.id] || [];
            const completedCount = courseLessons.filter(l => l.isCompleted).length;

            return (
              <Card key={enrollment.id} className="hover:border-brand-500/20 transition-all group overflow-hidden">
                <CardContent className="p-0">
                  {/* Progress indicator bar at top */}
                  <div className="h-1 bg-slate-800">
                    <div
                      className={`h-full transition-all ${isCompleted ? "bg-green-500" : "bg-gradient-to-r from-brand-500 to-purple-500"}`}
                      style={{ width: `${enrollment.progress}%` }}
                    />
                  </div>

                  <div className="p-5">
                    {/* Course icon + status */}
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isCompleted
                          ? "bg-green-500/10 border border-green-500/20"
                          : "bg-gradient-to-br from-brand-600/20 to-purple-600/20 border border-brand-500/20"
                      }`}>
                        {isCompleted
                          ? <Award className="h-5 w-5 text-yellow-400" />
                          : <BookOpen className="h-5 w-5 text-brand-400" />
                        }
                      </div>
                      <Badge variant={isCompleted ? "success" : enrollment.progress > 0 ? "default" : "secondary"}>
                        {isCompleted ? "✓ Hoàn thành" : enrollment.progress > 0 ? `${enrollment.progress}%` : "Mới"}
                      </Badge>
                    </div>

                    <h3 className="text-sm font-semibold text-white mb-1 line-clamp-2 group-hover:text-brand-300 transition-colors">
                      {enrollment.course.title}
                    </h3>

                    {/* Lesson count progress */}
                    {courseLessons.length > 0 && (
                      <p className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-green-400" />
                        {completedCount}/{courseLessons.length} bài giảng
                      </p>
                    )}

                    <p className="text-xs text-slate-600 mb-3 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Đăng ký {formatDate(enrollment.enrolledAt)}
                    </p>

                    <Progress value={enrollment.progress} className="h-1.5 mb-4" />

                    {/* Action button */}
                    {isCompleted ? (
                      <Link href={`/dashboard/courses/${enrollment.course.id}`}>
                        <Button size="sm" variant="outline" className="w-full gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-400" />
                          Xem chứng chỉ
                        </Button>
                      </Link>
                    ) : nextLesson ? (
                      <Link href={`/dashboard/lessons/${nextLesson.id}`}>
                        <Button size="sm" className="w-full gap-2">
                          <PlayCircle className="h-3.5 w-3.5" />
                          {enrollment.progress > 0 ? "Tiếp tục học" : "Bắt đầu học"}
                          <ArrowRight className="h-3.5 w-3.5 ml-auto" />
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/dashboard/courses/${enrollment.course.id}`}>
                        <Button size="sm" variant="outline" className="w-full gap-2">
                          Xem khóa học
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
