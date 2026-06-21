"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { courseService } from "@/services/courseService";
import { lessonService } from "@/services/lessonService";
import { paymentService } from "@/services/paymentService";
import { Course, Lesson, Quiz } from "@/types";
import apiClient from "@/lib/apiClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatPrice, formatDuration } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  BookOpen, Clock, Users, PlayCircle, CheckCircle2,
  Lock, Star, ChevronLeft, ArrowRight, Loader2, Edit2, Trophy, BarChart3
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [paying, setPaying] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [courseRes, lessonsRes, quizzesRes] = await Promise.all([
          courseService.getCourseById(Number(id)),
          lessonService.getLessonsByCourse(Number(id)),
          apiClient.get(`/api/courses/${id}/quizzes`)
        ]);
        setCourse(courseRes.data.data);
        setLessons(lessonsRes.data.data);
        setQuizzes(quizzesRes.data.data || []);
        // Check if some lessons have progress (enrolled indicator)
        setEnrolled(lessonsRes.data.data.some((l) => l.watchedSeconds > 0 || l.isCompleted));
      } catch {
        router.push("/dashboard/courses");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await courseService.enrollCourse(Number(id));
      setEnrolled(true);
      toast.success("Đăng ký thành công! Bắt đầu học ngay nhé.");
    } catch {/* handled */}
    finally { setEnrolling(false); }
  };

  const handleBuy = async () => {
    setPaying(true);
    try {
      const res = await paymentService.createPaymentUrl(Number(id));
      const url = res.data.data.paymentUrl;
      window.location.href = url; // Redirect sang VNPay
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "Không thể khởi tạo thanh toán");
      setPaying(false);
    }
  };

  const totalDuration = lessons.reduce((s, l) => s + l.duration, 0);
  const completedLessons = lessons.filter((l) => l.isCompleted).length;
  const progress = lessons.length ? Math.round((completedLessons / lessons.length) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Top Actions */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard/courses" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
          <ChevronLeft className="h-4 w-4" /> Quay lại danh sách
        </Link>
        {user && (user.role === "ADMIN" || user.id === course.teacherId) && (
          <Link href={`/dashboard/courses/${course.id}/edit`}>
            <Button variant="outline" className="gap-2 border-brand-500/50 text-brand-400 hover:bg-brand-500/10">
              <Edit2 className="h-4 w-4" /> Chỉnh sửa khóa học
            </Button>
          </Link>
        )}
      </div>

      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-brand-900/60 to-purple-900/60 border border-brand-700/30">
        {course.thumbnailUrl && (
          <div className="absolute inset-0 opacity-20">
            <Image src={course.thumbnailUrl} alt={course.title} fill className="object-cover" />
          </div>
        )}
        <div className="relative z-10 p-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="default">{course.level}</Badge>
            {course.categoryName && <Badge variant="secondary">{course.categoryName}</Badge>}
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">{course.title}</h1>
          <p className="text-slate-300 mb-6 max-w-2xl leading-relaxed">{course.description}</p>

          <div className="flex flex-wrap gap-5 text-sm text-slate-400 mb-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-brand-400" />
              {lessons.length} lessons
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-400" />
              {formatDuration(totalDuration)} total
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-brand-400" />
              {course.enrollmentCount.toLocaleString()} học viên
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-400" />
              Giảng viên: {course.teacherName}
            </div>
          </div>

          {/* Action area: only show Enroll to Students */}
          {user && (user.role === "ADMIN" || user.id === course.teacherId) ? (
            <div className="flex items-center gap-3">
              <Link href={`/dashboard/manage/courses/${course.id}/lessons`}>
                <Button variant="outline" className="gap-2 border-brand-500/40 text-brand-400 hover:bg-brand-500/10">
                  Quản lý bài giảng
                </Button>
              </Link>
              <Link href={`/dashboard/manage/courses/${course.id}/quiz`}>
                <Button variant="outline" className="gap-2">
                  Quản lý Quiz
                </Button>
              </Link>
            </div>
          ) : enrolled ? (
            <div className="space-y-3 max-w-sm">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Tiến độ học</span>
                <span className="text-brand-400 font-semibold">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              {lessons.length > 0 && (
                <Link href={`/dashboard/lessons/${lessons.find(l => !l.isCompleted)?.id || lessons[0].id}`}>
                  <Button className="w-full gap-2">
                    {completedLessons > 0 ? "Tiếp tục học" : "Bắt đầu học"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4 flex-wrap">
              {course.price > 0 ? (
                <>
                  <div className="text-left">
                    <p className="text-3xl font-bold text-white">{formatPrice(course.price)}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Thanh toán một lần, học mãi mãi</p>
                  </div>
                  <Button
                    onClick={handleBuy}
                    disabled={paying}
                    size="lg"
                    className="gap-2 shadow-lg shadow-brand-500/25"
                  >
                    {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>💳</span>}
                    {paying ? "Đang chuyển sang VNPay..." : "Mua khóa học"}
                  </Button>
                </>
              ) : (
                <>
                  <span className="text-3xl font-bold text-green-400">Miễn phí</span>
                  <Button onClick={handleEnroll} disabled={enrolling} size="lg" className="gap-2">
                    {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {enrolling ? "Đang đăng ký..." : "Đăng ký học ngay"}
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Lessons list */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Nội dung khóa học</span>
            <span className="text-sm font-normal text-slate-400">
              {completedLessons}/{lessons.length} hoàn thành
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {lessons.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              {user && (user.role === "ADMIN" || user.id === course.teacherId)
                ? (
                  <div>
                    <p className="mb-3">Chưa có bài giảng nào. Hãy thêm bài giảng!</p>
                    <Link href={`/dashboard/manage/courses/${course.id}/lessons/create`}>
                      <Button size="sm" className="gap-2">Thêm bài giảng</Button>
                    </Link>
                  </div>
                )
                : "Chưa có bài giảng nào."
              }
            </div>
          ) : (
            <div className="divide-y divide-slate-700/50">
              {lessons.map((lesson, index) => {
                const accessible = lesson.isFree || enrolled;
                return (
                  <div
                    key={lesson.id}
                    className={`flex items-center gap-4 px-6 py-4 transition-colors ${
                      accessible ? "hover:bg-slate-800/40 cursor-pointer group" : "opacity-60 cursor-not-allowed"
                    }`}
                    onClick={() => accessible && router.push(`/dashboard/lessons/${lesson.id}`)}
                  >
                    {/* Number / Status */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                      lesson.isCompleted
                        ? "bg-green-500/20 border border-green-500/30"
                        : "bg-slate-800 border border-slate-700"
                    }`}>
                      {lesson.isCompleted
                        ? <CheckCircle2 className="h-4 w-4 text-green-400" />
                        : accessible
                        ? <span className="text-slate-400 group-hover:text-brand-400 transition-colors">{index + 1}</span>
                        : <Lock className="h-3 w-3 text-slate-500" />
                      }
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={`text-sm font-medium ${lesson.isCompleted ? "text-green-400" : accessible ? "text-white" : "text-slate-500"}`}>
                          {lesson.title}
                        </span>
                        {lesson.isFree && <Badge variant="success" className="text-[10px] px-1.5">Free</Badge>}
                      </div>
                      <span className="text-xs text-slate-500">{lesson.contentType} · {formatDuration(lesson.duration)}</span>
                    </div>

                    {accessible && !lesson.isCompleted && (
                      <PlayCircle className="h-5 w-5 text-slate-600 group-hover:text-brand-400 transition-colors flex-shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quizzes list */}
      {quizzes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-brand-400" />
              Bài kiểm tra (Quiz)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-700/50">
              {quizzes.map((quiz, index) => {
                const accessible = enrolled;
                return (
                  <div
                    key={quiz.id}
                    className={`flex items-center gap-4 px-6 py-4 transition-colors ${
                      accessible ? "hover:bg-slate-800/40 cursor-pointer group" : "opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                      <BarChart3 className="h-5 w-5 text-brand-400" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm group-hover:text-brand-400 transition-colors">
                        {quiz.title}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {quiz.timeLimit || 30} phút</span>
                        <span className="flex items-center gap-1"><Trophy className="h-3 w-3" /> Điểm đỗ: {quiz.passScore}%</span>
                        <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {quiz.questionCount || 0} câu hỏi</span>
                      </div>
                    </div>

                    {accessible ? (
                      <Button onClick={() => router.push(`/dashboard/quiz/${quiz.id}`)} variant="outline" size="sm" className="gap-2 group-hover:bg-brand-500 group-hover:text-white group-hover:border-brand-500 transition-all">
                        Làm bài <ArrowRight className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Lock className="h-4 w-4 text-slate-500" />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
