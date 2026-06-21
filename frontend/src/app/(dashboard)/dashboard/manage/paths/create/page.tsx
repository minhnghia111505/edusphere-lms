"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { learningPathService } from "@/services/learningPathService";
import { courseService } from "@/services/courseService";
import { Course } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft, Loader2, Plus, Trash2, GripVertical,
  BookOpen, ArrowUp, ArrowDown, Map
} from "lucide-react";
import toast from "react-hot-toast";

const schema = z.object({
  title: z.string().min(1, "Vui lòng nhập tiêu đề lộ trình"),
  description: z.string().optional(),
  thumbnailUrl: z.string().url("URL không hợp lệ").optional().or(z.literal("")),
  isPublished: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CreatePathPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [searchCourse, setSearchCourse] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { isPublished: false },
  });

  useEffect(() => {
    courseService.getMyCourses({ size: 100 })
      .then(res => setAllCourses(res.data.data.content))
      .catch(() => toast.error("Không thể tải danh sách khóa học"))
      .finally(() => setLoadingCourses(false));
  }, []);

  const availableCourses = allCourses.filter(c =>
    !selectedCourses.find(s => s.id === c.id) &&
    c.title.toLowerCase().includes(searchCourse.toLowerCase())
  );

  const addCourse = (course: Course) => {
    setSelectedCourses(prev => [...prev, course]);
    setSearchCourse("");
  };

  const removeCourse = (courseId: number) => {
    setSelectedCourses(prev => prev.filter(c => c.id !== courseId));
  };

  const moveCourse = (index: number, direction: "up" | "down") => {
    const arr = [...selectedCourses];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= arr.length) return;
    [arr[index], arr[target]] = [arr[target], arr[index]];
    setSelectedCourses(arr);
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      await learningPathService.create({
        title: data.title,
        description: data.description,
        thumbnailUrl: data.thumbnailUrl || undefined,
        isPublished: data.isPublished,
        courseIds: selectedCourses.map(c => c.id),
      });
      toast.success("Tạo lộ trình thành công!");
      router.push("/dashboard/manage/paths");
    } catch {
      toast.error("Tạo lộ trình thất bại");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-sm";

  return (
    <div className="animate-fade-in max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/manage/paths">
          <Button variant="ghost" size="sm" className="gap-2 text-slate-400">
            <ChevronLeft className="h-4 w-4" /> Quay lại
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Tạo lộ trình mới</h1>
          <p className="text-slate-500 text-sm">Ghép các khóa học thành một lộ trình học tập hoàn chỉnh</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardContent className="p-6 space-y-5">
            <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Map className="h-4 w-4 text-brand-400" /> Thông tin lộ trình
            </h2>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Tiêu đề lộ trình *</label>
              <input {...register("title")} className={inputClass} placeholder="VD: Lộ trình lập trình Web từ 0 đến Hero" />
              {errors.title && <p className="text-red-400 text-xs">{errors.title.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Mô tả</label>
              <textarea
                {...register("description")}
                rows={3}
                className={inputClass + " resize-none"}
                placeholder="Mô tả ngắn về những gì học viên sẽ đạt được sau khi hoàn thành lộ trình này..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">URL ảnh thumbnail</label>
              <input {...register("thumbnailUrl")} className={inputClass} placeholder="https://..." />
              {errors.thumbnailUrl && <p className="text-red-400 text-xs">{errors.thumbnailUrl.message}</p>}
            </div>

            <label className="flex items-center gap-3 cursor-pointer group">
              <input type="checkbox" {...register("isPublished")} className="w-4 h-4 rounded accent-brand-500" />
              <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                Công khai lộ trình ngay sau khi tạo
              </span>
            </label>
          </CardContent>
        </Card>

        {/* Course Builder */}
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-brand-400" /> Khóa học trong lộ trình
                <Badge variant="secondary">{selectedCourses.length}</Badge>
              </h2>
            </div>

            {/* Search & add course */}
            <div className="relative">
              <input
                value={searchCourse}
                onChange={e => setSearchCourse(e.target.value)}
                className={inputClass}
                placeholder="🔍 Tìm khóa học để thêm vào lộ trình..."
              />
              {searchCourse && availableCourses.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-surface-800 border border-slate-700 rounded-xl overflow-hidden z-10 shadow-xl max-h-60 overflow-y-auto">
                  {availableCourses.slice(0, 8).map(course => (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => addCourse(course)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700/50 transition-colors text-left"
                    >
                      {course.thumbnailUrl ? (
                        <img src={course.thumbnailUrl} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0">
                          <BookOpen className="h-4 w-4 text-slate-500" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm text-white truncate">{course.title}</p>
                        <p className="text-xs text-slate-500">{course.teacherName}</p>
                      </div>
                      <Plus className="h-4 w-4 text-brand-400 flex-shrink-0 ml-auto" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected courses list */}
            {selectedCourses.length === 0 ? (
              <div className="text-center py-8 text-slate-600 border border-dashed border-slate-700 rounded-xl">
                <GripVertical className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Chưa có khóa học nào. Tìm và thêm khóa học ở trên.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {selectedCourses.map((course, index) => (
                  <div key={course.id} className="flex items-center gap-3 p-3 bg-slate-800/50 border border-slate-700/50 rounded-xl">
                    <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {index + 1}
                    </span>
                    {course.thumbnailUrl ? (
                      <img src={course.thumbnailUrl} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-4 w-4 text-slate-500" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate font-medium">{course.title}</p>
                      <p className="text-xs text-slate-500">{course.teacherName}</p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Button type="button" variant="ghost" size="sm" onClick={() => moveCourse(index, "up")} disabled={index === 0} className="h-7 w-7 p-0 text-slate-500">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => moveCourse(index, "down")} disabled={index === selectedCourses.length - 1} className="h-7 w-7 p-0 text-slate-500">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeCourse(course.id)} className="h-7 w-7 p-0 text-slate-500 hover:text-red-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex gap-3 justify-end">
          <Link href="/dashboard/manage/paths">
            <Button type="button" variant="outline">Hủy</Button>
          </Link>
          <Button type="submit" disabled={saving} className="gap-2 shadow-lg shadow-brand-500/25">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {saving ? "Đang tạo..." : "Tạo lộ trình"}
          </Button>
        </div>
      </form>
    </div>
  );
}
