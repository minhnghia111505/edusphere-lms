"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { courseService } from "@/services/courseService";
import { useAuthStore } from "@/store/authStore";
import { Category, Course } from "@/types";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Image as ImageIcon, DollarSign, Loader2 } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

const schema = z.object({
  title: z.string().min(5, "Tiêu đề phải có ít nhất 5 ký tự").max(200),
  description: z.string().min(20, "Mô tả phải có ít nhất 20 ký tự").max(2000),
  price: z.coerce.number().min(0, "Giá tiền không hợp lệ"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  categoryId: z.coerce.number().min(1, "Vui lòng chọn danh mục"),
  thumbnailUrl: z.string().url("Đường dẫn không hợp lệ").optional().or(z.literal("")),
});

type EditCourseForm = z.infer<typeof schema>;

export default function EditCoursePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [course, setCourse] = useState<Course | null>(null);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<EditCourseForm>({
    resolver: zodResolver(schema),
  });

  const thumbnailUrl = watch("thumbnailUrl");
  const title = watch("title");

  useEffect(() => {
    async function loadData() {
      try {
        const [courseRes, categoriesRes] = await Promise.all([
          courseService.getCourseById(Number(id)),
          courseService.getCategories()
        ]);
        
        const fetchedCourse = courseRes.data.data;
        
        // Authorization check
        if (user && user.role !== "ADMIN" && user.id !== fetchedCourse.teacherId) {
          toast.error("Bạn không có quyền sửa khóa học này");
          router.push(`/dashboard/courses/${id}`);
          return;
        }

        setCourse(fetchedCourse);
        setCategories(categoriesRes.data.data);
        
        // Pre-fill form
        reset({
          title: fetchedCourse.title,
          description: fetchedCourse.description,
          price: fetchedCourse.price,
          level: fetchedCourse.level as "BEGINNER" | "INTERMEDIATE" | "ADVANCED",
          categoryId: fetchedCourse.categoryId || 1,
          thumbnailUrl: fetchedCourse.thumbnailUrl || "",
        });
      } catch {
        toast.error("Không tìm thấy khóa học");
        router.push("/dashboard/courses");
      } finally {
        setLoading(false);
      }
    }
    
    if (user) {
      loadData();
    }
  }, [id, user, router, reset]);

  const onSubmit = async (data: EditCourseForm) => {
    setSaving(true);
    try {
      await courseService.updateCourse(Number(id), {
        ...data,
        thumbnailUrl: data.thumbnailUrl || undefined,
      });
      toast.success("Cập nhật khóa học thành công!");
      router.push(`/dashboard/courses/${id}`);
    } catch {
      // toast is handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <Link href={`/dashboard/courses/${id}`} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
        <ChevronLeft className="h-4 w-4" /> Quay lại Chi tiết Khóa học
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white">Chỉnh sửa Khóa học</h1>
        <p className="text-slate-400 mt-1">Cập nhật thông tin chi tiết cho khóa học của bạn</p>
      </div>

      {/* Thumbnail preview */}
      <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-700/50 bg-gradient-to-br from-brand-900/30 to-purple-900/30 flex items-center justify-center">
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />
        ) : (
          <div className="text-center">
            <ImageIcon className="h-10 w-10 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-500 text-sm">Xem trước ảnh bìa</p>
          </div>
        )}
        {title && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-5">
            <p className="text-white font-semibold line-clamp-2">{title}</p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Tiêu đề khóa học *</label>
          <input {...register("title")} className={inputClass} placeholder="Ví dụ: Khóa học lập trình Spring Boot từ A-Z" />
          {errors.title && <p className="text-red-400 text-xs">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Mô tả khóa học *</label>
          <textarea
            {...register("description")}
            rows={4}
            placeholder="Mô tả những gì học viên sẽ học được..."
            className={`${inputClass} resize-none`}
          />
          {errors.description && <p className="text-red-400 text-xs">{errors.description.message}</p>}
        </div>

        {/* Row: Level + Category */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Cấp độ *</label>
            <select {...register("level")} className={inputClass}>
              <option value="BEGINNER">Cơ bản</option>
              <option value="INTERMEDIATE">Trung bình</option>
              <option value="ADVANCED">Nâng cao</option>
            </select>
            {errors.level && <p className="text-red-400 text-xs">{errors.level.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Danh mục *</label>
            <select {...register("categoryId")} className={inputClass}>
              <option value="">Chọn danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.categoryId && <p className="text-red-400 text-xs">{errors.categoryId.message}</p>}
          </div>
        </div>

        {/* Price */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Giá tiền (VND) — nhập 0 nếu miễn phí</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              {...register("price")}
              type="number"
              min={0}
              className={`${inputClass} pl-9`}
              placeholder="0"
            />
          </div>
          {errors.price && <p className="text-red-400 text-xs">{errors.price.message}</p>}
        </div>

        {/* Thumbnail URL */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-300">Đường dẫn ảnh bìa (không bắt buộc)</label>
          <input
            {...register("thumbnailUrl")}
            className={inputClass}
            placeholder="https://res.cloudinary.com/..."
          />
          {errors.thumbnailUrl && <p className="text-red-400 text-xs">{errors.thumbnailUrl.message}</p>}
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={saving} size="lg" className="flex-1">
            Lưu thay đổi
          </Button>
          <Link href={`/dashboard/courses/${id}`}>
            <Button type="button" variant="outline" size="lg">Hủy</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
