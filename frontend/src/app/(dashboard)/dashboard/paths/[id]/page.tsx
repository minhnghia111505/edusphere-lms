"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { learningPathService } from "@/services/learningPathService";
import { LearningPath, LearningPathCourseItem } from "@/types";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChevronLeft, Loader2, BookOpen, CheckCircle2, Lock,
  Play, ArrowRight, Users, Map, Sparkles
} from "lucide-react";
import toast from "react-hot-toast";

export default function LearningPathDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [path, setPath] = useState<LearningPath | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const loadPath = () => {
    setLoading(true);
    learningPathService.getById(Number(id))
      .then(res => setPath(res.data.data))
      .catch(() => {
        toast.error("Không tìm thấy lộ trình");
        router.push("/dashboard/paths");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadPath(); }, [id]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await learningPathService.enroll(Number(id));
      toast.success("🎉 Đăng ký lộ trình thành công! Tất cả khóa học đã được thêm vào danh sách học của bạn.");
      loadPath(); // reload để cập nhật trạng thái enroll
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "Đăng ký thất bại");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  if (!path) return null;

  const progress = path.progressPercent ?? 0;
  const isEnrolled = (path.completedCourses !== undefined && path.completedCourses !== null) ||
    path.courses.some(c => c.isEnrolled);
  const isCompleted = progress >= 100;

  // Tìm khóa học tiếp theo chưa hoàn thành
  const nextCourse = path.courses.find(c => c.isEnrolled && !c.isCompleted)
    ?? path.courses.find(c => !c.isEnrolled)
    ?? path.courses[0];

  return (
    <div className="animate-fade-in space-y-6 max-w-4xl mx-auto">
      {/* Back */}
      <Link
        href="/dashboard/paths"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
      >
        <ChevronLeft className="h-4 w-4" /> Quay lại Lộ trình
      </Link>

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-700/50 bg-surface-900">
        {path.thumbnailUrl && (
          <div className="absolute inset-0">
            <img src={path.thumbnailUrl} alt={path.title} className="w-full h-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-r from-surface-900 via-surface-900/90 to-surface-900/60" />
          </div>
        )}
        <div className="relative z-10 p-8">
          <div className="flex items-center gap-2 text-brand-400 text-sm font-medium mb-3">
            <Map className="h-4 w-4" />
            Lộ trình học tập
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">{path.title}</h1>
          {path.description && (
            <p className="text-slate-400 mb-6 max-w-2xl leading-relaxed">{path.description}</p>
          )}

          <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-6">
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-brand-400" />
              {path.totalCourses} khóa học
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-brand-400" />
              Tạo bởi {path.creatorName}
            </span>
            {isEnrolled && (
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-green-400" />
                <span className="text-green-400">{path.completedCourses}/{path.totalCourses} khóa hoàn thành</span>
              </span>
            )}
          </div>

          {/* Progress bar (chỉ khi đã enroll) */}
          {isEnrolled && (
            <div className="mb-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Tiến độ tổng thể</span>
                <span className={isCompleted ? "text-green-400 font-semibold" : "text-brand-400 font-semibold"}>
                  {progress}%
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* CTA */}
          <div className="flex gap-3 flex-wrap">
            {!isEnrolled ? (
              <Button
                onClick={handleEnroll}
                disabled={enrolling}
                size="lg"
                className="gap-2 shadow-lg shadow-brand-500/25"
              >
                {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {enrolling ? "Đang đăng ký..." : "Đăng ký lộ trình (1 click)"}
              </Button>
            ) : nextCourse && !isCompleted ? (
              <Link href={`/dashboard/courses/${nextCourse.courseId}`}>
                <Button size="lg" className="gap-2">
                  <Play className="h-4 w-4" />
                  {nextCourse.isEnrolled ? "Tiếp tục học" : "Bắt đầu học"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : isCompleted ? (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 font-semibold">
                <CheckCircle2 className="h-5 w-5" />
                Bạn đã hoàn thành lộ trình này! 🎉
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Timeline của các khóa học */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Các khóa học trong lộ trình</h2>
        <div className="space-y-3">
          {path.courses.map((course, index) => (
            <CourseTimelineItem
              key={course.courseId}
              course={course}
              index={index}
              isLast={index === path.courses.length - 1}
              isEnrolled={isEnrolled}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CourseTimelineItem({
  course, index, isLast, isEnrolled
}: {
  course: LearningPathCourseItem;
  index: number;
  isLast: boolean;
  isEnrolled: boolean;
}) {
  const isAccessible = course.isEnrolled;

  return (
    <div className="flex gap-4">
      {/* Timeline connector */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 font-bold text-sm transition-all ${
          course.isCompleted
            ? "bg-green-500/20 border-green-500 text-green-400"
            : course.isEnrolled
            ? "bg-brand-500/20 border-brand-500 text-brand-400"
            : "bg-slate-800 border-slate-700 text-slate-500"
        }`}>
          {course.isCompleted ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
        </div>
        {!isLast && (
          <div className={`w-0.5 flex-1 my-1 min-h-[24px] ${
            course.isCompleted ? "bg-green-500/30" : "bg-slate-700/50"
          }`} />
        )}
      </div>

      {/* Course Card */}
      <Card className={`flex-1 mb-1 transition-all ${
        course.isCompleted
          ? "border-green-500/20 bg-green-500/5"
          : course.isEnrolled
          ? "border-brand-500/20"
          : "opacity-75"
      }`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            {/* Thumbnail */}
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-800 flex-shrink-0">
              {course.courseThumbnailUrl ? (
                <img src={course.courseThumbnailUrl} alt={course.courseTitle} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-slate-600" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-white truncate">{course.courseTitle}</h3>
                {course.isCompleted && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs flex-shrink-0">
                    ✓ Hoàn thành
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-2">{course.teacherName}</p>
              {course.isEnrolled && course.progressPercent > 0 && !course.isCompleted && (
                <Progress value={course.progressPercent} className="h-1 w-32" />
              )}
            </div>

            {/* Action */}
            <div className="flex-shrink-0">
              {isAccessible ? (
                <Link href={`/dashboard/courses/${course.courseId}`}>
                  <Button size="sm" variant={course.isCompleted ? "outline" : "default"} className="gap-1.5">
                    {course.isCompleted ? (
                      <><CheckCircle2 className="h-3.5 w-3.5" /> Xem lại</>
                    ) : (
                      <><Play className="h-3.5 w-3.5" /> Vào học</>
                    )}
                  </Button>
                </Link>
              ) : (
                <div className="flex items-center gap-1.5 text-slate-600 text-sm px-3 py-2">
                  <Lock className="h-3.5 w-3.5" />
                  <span className="text-xs">Đăng ký trước</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
