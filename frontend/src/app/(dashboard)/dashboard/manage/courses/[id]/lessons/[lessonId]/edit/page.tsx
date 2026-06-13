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
  { value: "VIDEO", label: "Video", icon: Video, color: "border-purple-500/40 bg-purple-500/5 text-purple-300" },
  { value: "PDF",   label: "PDF",   icon: FileText, color: "border-red-500/40 bg-red-500/5 text-red-300" },
  { value: "TEXT",  label: "Văn bản", icon: Type,  color: "border-blue-500/40 bg-blue-500/5 text-blue-300" },
] as const;

export default function EditLessonPage() {
  const { id, lessonId } = useParams<{ id: string; lessonId: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<LessonForm>({
    resolver: zodResolver(schema),
    defaultValues: { contentType: "VIDEO", isFree: false, duration: 0 },
  });

  const contentType = watch("contentType");
  const videoUrl = watch("videoUrl");
  const isFree = watch("isFree");

  useEffect(() => {
    async function load() {
      try {
        const [courseRes, lessonRes] = await Promise.all([
          courseService.getCourseById(Number(id)),
          lessonService.getLessonById(Number(lessonId)),
        ]);
        const c = courseRes.data.data;
        if (user && user.role !== "ADMIN" && user.id !== c.teacherId) {
          toast.error("Bạn không có quyền chỉnh sửa bài giảng này");
          router.push("/dashboard/manage");
          return;
        }
        const l = lessonRes.data.data;
        reset({
          title: l.title,
          description: l.description || "",
          contentType: l.contentType,
          videoUrl: l.videoUrl || "",
          pdfUrl: l.pdfUrl || "",
          textContent: l.textContent || "",
          duration: l.duration,
          orderNumber: l.orderNumber,
          isFree: l.isFree,
        });
      } catch {
        router.push(`/dashboard/manage/courses/${id}/lessons`);
      } finally {
        setLoading(false);
      }
    }
    if (user) load();
  }, [id, lessonId, user, router, reset]);

  const onSubmit = async (data: LessonForm) => {
    setSaving(true);
    try {
      await lessonService.updateLesson(Number(lessonId), {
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
      toast.success("Đã cập nhật bài giảng!");
      router.push(`/dashboard/manage/courses/${id}/lessons`);
    } catch {
      // handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all";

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
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/manage/courses/${id}/lessons`} className="p-2 rounded-xl hover:bg-slate-800 transition-colors">
          <ChevronLeft className="h-5 w-5 text-slate-400" />
        </Link>
        <h1 className="text-xl font-bold text-white">Chỉnh sửa Bài giảng</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Content type selector */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-white">Loại nội dung</label>
          <div className="flex gap-3">
            {CONTENT_TYPES.map(ct => (
              <button
                key={ct.value}
                type="button"
                onClick={() => setValue("contentType", ct.value)}
                className={`flex-1 p-3 rounded-xl border-2 flex items-center justify-center gap-2 text-sm font-medium transition-all ${
                  contentType === ct.value ? ct.color : "border-slate-700 bg-surface-900 text-slate-500 hover:border-slate-600"
                }`}
              >
                <ct.icon className="h-4 w-4" /> {ct.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Tiêu đề bài giảng *</label>
          <input {...register("title")} className={inputClass} placeholder="Tiêu đề bài giảng" />
          {errors.title && <p className="text-red-400 text-xs">{errors.title.message}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Mô tả ngắn</label>
          <textarea {...register("description")} rows={2} className={`${inputClass} resize-none`} placeholder="Mô tả bài giảng..." />
        </div>

        {contentType === "VIDEO" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Đường dẫn video</label>
              <input {...register("videoUrl")} className={inputClass} placeholder="https://youtube.com/watch?v=... hoặc cloudinary URL" />
              {errors.videoUrl && <p className="text-red-400 text-xs">{errors.videoUrl.message}</p>}
            </div>
            {videoUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-700/50">
                {getYouTubeEmbed(videoUrl)
                  ? <iframe src={getYouTubeEmbed(videoUrl)!} className="w-full aspect-video" allowFullScreen title="Preview" />
                  : <video src={videoUrl} controls className="w-full aspect-video bg-black" />
                }
              </div>
            )}
          </div>
        )}

        {contentType === "PDF" && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Đường dẫn PDF</label>
              <input {...register("pdfUrl")} className={inputClass} placeholder="https://res.cloudinary.com/.../file.pdf" />
            </div>
            <div className="flex items-start gap-2 p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
              <AlertCircle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-300">Upload file PDF lên Cloudinary, copy Delivery URL và dán vào đây.</p>
            </div>
          </div>
        )}

        {contentType === "TEXT" && (
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Nội dung bài đọc</label>
            <textarea {...register("textContent")} rows={12} className={`${inputClass} resize-y font-mono text-xs`}
              placeholder="Nhập nội dung... (hỗ trợ HTML: <h2>, <p>, <ul>, <strong>, <em>)" />
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Thời lượng (giây)</label>
            <input {...register("duration")} type="number" min={0} className={inputClass} placeholder="600" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Số thứ tự</label>
            <input {...register("orderNumber")} type="number" min={1} className={inputClass} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Truy cập</label>
            <button
              type="button"
              onClick={() => setValue("isFree", !isFree)}
              className={`w-full h-[46px] rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                isFree ? "border-green-500/40 bg-green-500/10 text-green-400" : "border-slate-700 bg-surface-900 text-slate-400 hover:border-slate-600"
              }`}
            >
              {isFree ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {isFree ? "Miễn phí" : "Chỉ thành viên"}
            </button>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={saving} size="lg" className="flex-1">Lưu thay đổi</Button>
          <Link href={`/dashboard/manage/courses/${id}/lessons`}>
            <Button type="button" variant="outline" size="lg">Hủy</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
