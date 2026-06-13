"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { courseService } from "@/services/courseService";
import { Category } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChevronLeft, BookOpen, Image as ImageIcon, DollarSign } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200),
  description: z.string().min(20, "Description must be at least 20 characters").max(2000),
  price: z.coerce.number().min(0, "Price must be 0 or more"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  categoryId: z.coerce.number().min(1, "Please select a category"),
  thumbnailUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type CreateCourseForm = z.infer<typeof schema>;

export default function CreateCoursePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<CreateCourseForm>({
    resolver: zodResolver(schema),
    defaultValues: { price: 0, level: "BEGINNER" },
  });

  const thumbnailUrl = watch("thumbnailUrl");
  const title = watch("title");

  useEffect(() => {
    courseService.getCategories()
      .then((r) => setCategories(r.data.data))
      .catch(() => {});
  }, []);

  const onSubmit = async (data: CreateCourseForm) => {
    setSaving(true);
    try {
      const res = await courseService.createCourse({
        ...data,
        thumbnailUrl: data.thumbnailUrl || undefined,
      });
      toast.success("Course created successfully!");
      router.push(`/dashboard/courses/${res.data.data.id}`);
    } catch {/* */}
    finally { setSaving(false); }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all";

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <Link href="/dashboard/manage" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
        <ChevronLeft className="h-4 w-4" /> Quay lại Quản lý Khóa học
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white">Tạo Khóa học mới</h1>
        <p className="text-slate-400 mt-1">Điền thông tin chi tiết để tạo khóa học của bạn</p>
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
          <input {...register("title")} className={inputClass} placeholder="e.g. Complete Spring Boot Developer Course" />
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
            Tạo khóa học
          </Button>
          <Link href="/dashboard/manage">
            <Button type="button" variant="outline" size="lg">Hủy</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
