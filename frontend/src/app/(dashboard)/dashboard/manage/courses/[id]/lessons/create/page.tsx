"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { courseService } from "@/services/courseService";
import { lessonService } from "@/services/lessonService";
import { useAuthStore } from "@/store/authStore";
import { Course } from "@/types";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft, Video, FileText, Type, Eye, EyeOff,
  Loader2, AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";

const schema = z.object({
  title: z.string().min(3, "Tiêu đề phải có ít nhất 3 ký tự").max(200),
  description: z.string().max(1000).optional().or(z.literal("")),
  contentType: z.enum(["VIDEO", "PDF", "TEXT"]),
  videoUrl: z.string().url("URL không hợp lệ").optional().or(z.literal("")),
  pdfUrl: z.string().url("URL không hợp lệ").optional().or(z.literal("")),
  textContent: z.string().optional().or(z.literal("")),
  duration: z.coerce.number().min(0).max(86400),
  orderNumber: z.coerce.number().min(1).optional(),
  isFree: z.boolean(),
});

type LessonForm = z.infer<typeof schema>;

const CONTENT_TYPES = [
  { value: "VIDEO", label: "Video bài giảng", icon: Video, desc: "YouTube, Cloudinary hoặc URL video trực tiếp", color: "border-purple-500/40 bg-purple-500/5 text-purple-300" },
  { value: "PDF",   label: "Tài liệu PDF",     icon: FileText, desc: "Upload lên Cloudinary rồi dán link vào đây", color: "border-red-500/40 bg-red-500/5 text-red-300" },
  { value: "TEXT",  label: "Nội dung văn bản", icon: Type,     desc: "Bài đọc, ghi chú, hướng dẫn viết tay",     color: "border-blue-500/40 bg-blue-500/5 text-blue-300" },
] as const;

export default function CreateLessonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<LessonForm>({
    resolver: zodResolver(schema),
    defaultValues: { contentType: "VIDEO", isFree: false, duration: 0 },
  });

  const contentType = watch("contentType");
  const videoUrl = watch("videoUrl");
  const isFree = watch("isFree");

  useEffect(() => {
    async function load() {
      try {
        const res = await courseService.getCourseById(Number(id));
        const c = res.data.data;
        if (user && user.role !== "ADMIN" && user.id !== c.teacherId) {
          toast.error("Bạn không có quyền thêm bài giảng vào khóa học này");
          router.push("/dashboard/manage");
          return;
        }
        setCourse(c);
      } catch {
        router.push("/dashboard/manage");
      } finally {
        setLoading(false);
      }
    }
    if (user) load();
  }, [id, user, router]);

  const onSubmit = async (data: LessonForm) => {
    setSaving(true);
    try {
      await lessonService.createLesson(Number(id), {
        title: data.title,
        description: data.description || undefined,
        contentType: data.contentType,
        videoUrl: data.contentType === "VIDEO" ? data.videoUrl || undefined : undefined,
        pdfUrl: data.contentType === "PDF" ? data.pdfUrl || undefined : undefined,
        textContent: data.contentType === "TEXT" ? data.textContent || undefined : undefined,
        duration: data.duration || 0,
        orderNumber: data.orderNumber,
        isFree: data.isFree,
      });
      toast.success("Bài giảng đã được tạo thành công!");
      router.push(`/dashboard/manage/courses/${id}/lessons`);
    } catch {
      // handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all";

  // Helper: convert YouTube URL to embed
  const getYouTubeEmbed = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
    if (url.includes("youtube.com/embed/")) return url;
    return null;
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/manage/courses/${id}/lessons`} className="p-2 rounded-xl hover:bg-slate-800 transition-colors">
          <ChevronLeft className="h-5 w-5 text-slate-400" />
        </Link>
        <div>
          <p className="text-xs text-slate-500">{course?.title}</p>
          <h1 className="text-xl font-bold text-white">Thêm Bài giảng mới</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* Step 1: Loại nội dung */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-white">Loại nội dung *</label>
          <div className="grid grid-cols-3 gap-3">
            {CONTENT_TYPES.map(ct => (
              <button
                key={ct.value}
                type="button"
                onClick={() => setValue("contentType", ct.value)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  contentType === ct.value
                    ? ct.color + " scale-[1.02]"
                    : "border-slate-700/50 bg-surface-900 hover:border-slate-600"
                }`}
              >
                <ct.icon className="h-6 w-6 mb-2" />
                <p className="text-sm font-semibold">{ct.label}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug">{ct.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Tiêu đề bài giảng *</label>
          <input {...register("title")} className={inputClass} placeholder="Ví dụ: Giới thiệu về Spring Boot" />
          {errors.title && <p className="text-red-400 text-xs">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Mô tả ngắn <span className="text-slate-600">(tùy chọn)</span></label>
          <textarea {...register("description")} rows={2} className={`${inputClass} resize-none`} placeholder="Học viên sẽ học được gì trong bài này..." />
        </div>

        {/* Content input based on type */}
        {contentType === "VIDEO" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Đường dẫn video *</label>
              <input
                {...register("videoUrl")}
                className={inputClass}
                placeholder="https://www.youtube.com/watch?v=... hoặc https://res.cloudinary.com/..."
              />
              {errors.videoUrl && <p className="text-red-400 text-xs">{errors.videoUrl.message}</p>}
              <p className="text-xs text-slate-600">Hỗ trợ YouTube, Cloudinary video URL</p>
            </div>
            {/* Preview */}
            {videoUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-700/50">
                {getYouTubeEmbed(videoUrl) ? (
                  <iframe
                    src={getYouTubeEmbed(videoUrl)!}
                    className="w-full aspect-video"
                    allowFullScreen
                    title="Video preview"
                  />
                ) : (
                  <video src={videoUrl} controls className="w-full aspect-video bg-black" />
                )}
              </div>
            )}
          </div>
        )}

        {contentType === "PDF" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Đường dẫn PDF *</label>
              <input {...register("pdfUrl")} className={inputClass} placeholder="https://res.cloudinary.com/.../document.pdf" />
              {errors.pdfUrl && <p className="text-red-400 text-xs">{errors.pdfUrl.message}</p>}
            </div>
            <div className="flex items-start gap-2 p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
              <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-300">Upload file PDF lên Cloudinary trước, sau đó copy link "Delivery URL" vào đây.</p>
            </div>
          </div>
        )}

        {contentType === "TEXT" && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Nội dung bài đọc *</label>
            <textarea
              {...register("textContent")}
              rows={12}
              className={`${inputClass} resize-y font-mono text-xs`}
              placeholder="Nhập nội dung bài giảng... (hỗ trợ HTML cơ bản như <h2>, <p>, <ul>, <strong>)"
            />
            {errors.textContent && <p className="text-red-400 text-xs">{errors.textContent.message}</p>}
          </div>
        )}

        {/* Duration + Order + Free */}
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Thời lượng (giây)</label>
            <input {...register("duration")} type="number" min={0} className={inputClass} placeholder="600" />
            <p className="text-xs text-slate-600">Ví dụ: 600 = 10 phút</p>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Số thứ tự</label>
            <input {...register("orderNumber")} type="number" min={1} className={inputClass} placeholder="Tự động" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Truy cập</label>
            <button
              type="button"
              onClick={() => setValue("isFree", !isFree)}
              className={`w-full h-[46px] rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                isFree
                  ? "border-green-500/40 bg-green-500/10 text-green-400"
                  : "border-slate-700 bg-surface-900 text-slate-400 hover:border-slate-600"
              }`}
            >
              {isFree ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {isFree ? "Miễn phí" : "Chỉ thành viên"}
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={saving} size="lg" className="flex-1">
            Tạo bài giảng
          </Button>
          <Link href={`/dashboard/manage/courses/${id}/lessons`}>
            <Button type="button" variant="outline" size="lg">Hủy</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
