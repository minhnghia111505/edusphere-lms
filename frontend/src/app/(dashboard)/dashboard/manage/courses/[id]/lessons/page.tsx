"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { courseService } from "@/services/courseService";
import { lessonService } from "@/services/lessonService";
import { useAuthStore } from "@/store/authStore";
import { Course, Lesson } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  ChevronLeft, PlusCircle, Video, FileText, Type,
  Edit2, Trash2, GripVertical, Eye, EyeOff, Loader2,
  BookOpen, Clock
} from "lucide-react";

const CONTENT_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  VIDEO: Video,
  PDF: FileText,
  TEXT: Type,
};

const CONTENT_COLOR: Record<string, string> = {
  VIDEO: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  PDF:   "text-red-400 bg-red-500/10 border-red-500/20",
  TEXT:  "text-blue-400 bg-blue-500/10 border-blue-500/20",
};

export default function ManageLessonsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [courseRes, lessonsRes] = await Promise.all([
          courseService.getCourseById(Number(id)),
          lessonService.getLessonsByCourse(Number(id)),
        ]);
        const c = courseRes.data.data;
        // Permission check
        if (user && user.role !== "ADMIN" && user.id !== c.teacherId) {
          toast.error("Bạn không có quyền quản lý khóa học này");
          router.push("/dashboard/manage");
          return;
        }
        setCourse(c);
        setLessons(lessonsRes.data.data);
      } catch {
        router.push("/dashboard/manage");
      } finally {
        setLoading(false);
      }
    }
    if (user) load();
  }, [id, user, router]);

  const handleDelete = async (lessonId: number, title: string) => {
    if (!confirm(`Xóa bài giảng "${title}"? Hành động này không thể hoàn tác.`)) return;
    setDeletingId(lessonId);
    try {
      await lessonService.deleteLesson(lessonId);
      setLessons(prev => prev.filter(l => l.id !== lessonId));
      toast.success("Đã xóa bài giảng!");
    } catch {
      // handled by interceptor
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
    </div>
  );

  if (!course) return null;

  const totalDuration = lessons.reduce((s, l) => s + l.duration, 0);

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard/manage" className="p-2 rounded-xl hover:bg-slate-800 transition-colors">
          <ChevronLeft className="h-5 w-5 text-slate-400" />
        </Link>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 mb-0.5">Quản lý khóa học</p>
          <h1 className="text-xl font-bold text-white truncate">{course.title}</h1>
        </div>
        <Link href={`/dashboard/manage/courses/${id}/lessons/create`}>
          <Button className="gap-2 flex-shrink-0">
            <PlusCircle className="h-4 w-4" />
            Thêm bài giảng
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Số bài giảng", value: lessons.length, icon: BookOpen, color: "text-brand-400" },
          { label: "Tổng thời lượng", value: formatDuration(totalDuration), icon: Clock, color: "text-purple-400" },
          { label: "Miễn phí", value: lessons.filter(l => l.isFree).length + " bài", icon: Eye, color: "text-green-400" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={`h-5 w-5 ${s.color} flex-shrink-0`} />
              <div>
                <div className="text-lg font-bold text-white">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Lesson list */}
      {lessons.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <BookOpen className="h-14 w-14 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-300 text-lg font-medium mb-2">Chưa có bài giảng nào</p>
            <p className="text-slate-500 text-sm mb-6">Thêm bài giảng đầu tiên để học viên có thể bắt đầu học</p>
            <Link href={`/dashboard/manage/courses/${id}/lessons/create`}>
              <Button className="gap-2"><PlusCircle className="h-4 w-4" /> Thêm bài giảng</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {lessons.map((lesson, index) => {
            const Icon = CONTENT_ICON[lesson.contentType] || BookOpen;
            return (
              <Card key={lesson.id} className="hover:border-brand-500/20 transition-all group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {/* Drag handle (visual only) */}
                    <div className="text-slate-700 group-hover:text-slate-500 transition-colors cursor-grab flex-shrink-0">
                      <GripVertical className="h-5 w-5" />
                    </div>

                    {/* Order number */}
                    <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-400 flex-shrink-0">
                      {index + 1}
                    </div>

                    {/* Content type icon */}
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${CONTENT_COLOR[lesson.contentType]}`}>
                      <Icon className="h-4 w-4" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="text-sm font-semibold text-white truncate">{lesson.title}</span>
                        <Badge variant="secondary" className="text-[10px] px-1.5">{lesson.contentType}</Badge>
                        {lesson.isFree && <Badge variant="success" className="text-[10px] px-1.5">Miễn phí</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatDuration(lesson.duration)}
                        </span>
                        {lesson.description && (
                          <span className="truncate max-w-[200px]">{lesson.description}</span>
                        )}
                      </div>
                    </div>

                    {/* Free/Paid indicator */}
                    <div className="flex-shrink-0" title={lesson.isFree ? "Học viên có thể xem miễn phí" : "Chỉ dành cho học viên đã đăng ký"}>
                      {lesson.isFree
                        ? <Eye className="h-4 w-4 text-green-400" />
                        : <EyeOff className="h-4 w-4 text-slate-600" />
                      }
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Link href={`/dashboard/lessons/${lesson.id}`}>
                        <Button size="icon-sm" variant="ghost" title="Xem trước">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/dashboard/manage/courses/${id}/lessons/${lesson.id}/edit`}>
                        <Button size="icon-sm" variant="ghost" title="Chỉnh sửa">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                        onClick={() => handleDelete(lesson.id, lesson.title)}
                        loading={deletingId === lesson.id}
                        title="Xóa bài giảng"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Quick links */}
      <div className="flex gap-3 pt-2">
        <Link href={`/dashboard/manage/courses/${id}/quiz`} className="flex-1">
          <Button variant="outline" className="w-full gap-2">
            Quản lý Quiz của khóa học này
          </Button>
        </Link>
        <Link href={`/dashboard/courses/${id}`} className="flex-1">
          <Button variant="ghost" className="w-full gap-2">
            <Eye className="h-4 w-4" /> Xem như Student
          </Button>
        </Link>
      </div>
    </div>
  );
}
