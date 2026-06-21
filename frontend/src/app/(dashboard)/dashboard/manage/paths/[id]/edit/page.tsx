"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { learningPathService } from "@/services/learningPathService";
import { courseService } from "@/services/courseService";
import { Course, LearningPath } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft, Loader2, Plus, Trash2, ArrowUp, ArrowDown, BookOpen, Map
} from "lucide-react";
import toast from "react-hot-toast";

const schema = z.object({
  title: z.string().min(1, "Vui lòng nhập tiêu đề"),
  description: z.string().optional(),
  thumbnailUrl: z.string().url("URL không hợp lệ").optional().or(z.literal("")),
  isPublished: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

export default function EditPathPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [selectedCourses, setSelectedCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [searchCourse, setSearchCourse] = useState("");

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    Promise.all([
      learningPathService.getById(Number(id)),
      courseService.getMyCourses({ size: 100 }),
    ]).then(([pathRes, coursesRes]) => {
      const p = pathRes.data.data;
      setPath(p);
      reset({
        title: p.title,
        description: p.description ?? "",
        thumbnailUrl: p.thumbnailUrl ?? "",
        isPublished: p.isPublished,
      });
      // Pre-load existing courses
      const existing: Course[] = p.courses.map(c => ({
        id: c.courseId,
        title: c.courseTitle,
        thumbnailUrl: c.courseThumbnailUrl,
        teacherName: c.teacherName,
      } as unknown as Course));
      setSelectedCourses(existing);
      setAllCourses(coursesRes.data.data.content);
    }).catch(() => {
      toast.error("Không tải được dữ liệu");
      router.push("/dashboard/manage/paths");
    }).finally(() => setLoadingData(false));
  }, [id]);

  const availableCourses = allCourses.filter(c =>
    !selectedCourses.find(s => s.id === c.id) &&
    c.title.toLowerCase().includes(searchCourse.toLowerCase())
  );

  const addCourse = (course: Course) => { setSelectedCourses(prev => [...prev, course]); setSearchCourse(""); };
  const removeCourse = (courseId: number) => setSelectedCourses(prev => prev.filter(c => c.id !== courseId));
  const moveCourse = (index: number, dir: "up" | "down") => {
    const arr = [...selectedCourses];
    const t = dir === "up" ? index - 1 : index + 1;
    if (t < 0 || t >= arr.length) return;
    [arr[index], arr[t]] = [arr[t], arr[index]];
    setSelectedCourses(arr);
  };

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      await learningPathService.update(Number(id), {
        title: data.title,
        description: data.description,
        thumbnailUrl: data.thumbnailUrl || undefined,
        isPublished: data.isPublished,
      });
      // Reorder courses: sync via reorder API
      await learningPathService.reorder(Number(id), selectedCourses.map(c => c.id));
      toast.success("Cập nhật lộ trình thành công!");
      router.push("/dashboard/manage/paths");
    } catch {
      toast.error("Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-sm";

  if (loadingData) {
    return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="h-8 w-8 text-brand-400 animate-spin" /></div>;
  }

  return (
    <div className="animate-fade-in max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/manage/paths">
          <Button variant="ghost" size="sm" className="gap-2 text-slate-400"><ChevronLeft className="h-4 w-4" /> Quay lại</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Chỉnh sửa lộ trình</h1>
          <p className="text-slate-500 text-sm truncate max-w-xs">{path?.title}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardContent className="p-6 space-y-5">
            <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2"><Map className="h-4 w-4 text-brand-400" /> Thông tin lộ trình</h2>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Tiêu đề *</label>
              <input {...register("title")} className={inputClass} />
              {errors.title && <p className="text-red-400 text-xs">{errors.title.message}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Mô tả</label>
              <textarea {...register("description")} rows={3} className={inputClass + " resize-none"} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">URL ảnh thumbnail</label>
              <input {...register("thumbnailUrl")} className={inputClass} />
              {errors.thumbnailUrl && <p className="text-red-400 text-xs">{errors.thumbnailUrl.message}</p>}
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" {...register("isPublished")} className="w-4 h-4 rounded accent-brand-500" />
              <span className="text-sm text-slate-300">Công khai lộ trình</span>
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-5">
            <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-brand-400" /> Khóa học <Badge variant="secondary">{selectedCourses.length}</Badge>
            </h2>
            <div className="relative">
              <input value={searchCourse} onChange={e => setSearchCourse(e.target.value)} className={inputClass} placeholder="🔍 Thêm khóa học..." />
              {searchCourse && availableCourses.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-surface-800 border border-slate-700 rounded-xl z-10 shadow-xl max-h-52 overflow-y-auto">
                  {availableCourses.slice(0, 6).map(c => (
                    <button key={c.id} type="button" onClick={() => addCourse(c)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700/50 text-left">
                      <span className="text-sm text-white truncate flex-1">{c.title}</span>
                      <Plus className="h-4 w-4 text-brand-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            {selectedCourses.length === 0 ? (
              <p className="text-center text-slate-600 text-sm py-6">Chưa có khóa học nào</p>
            ) : (
              <div className="space-y-2">
                {selectedCourses.map((course, i) => (
                  <div key={course.id} className="flex items-center gap-3 p-3 bg-slate-800/50 border border-slate-700/50 rounded-xl">
                    <span className="w-6 h-6 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                    <span className="flex-1 text-sm text-white truncate">{course.title}</span>
                    <div className="flex gap-1">
                      <Button type="button" variant="ghost" size="sm" onClick={() => moveCourse(i, "up")} disabled={i === 0} className="h-7 w-7 p-0 text-slate-500"><ArrowUp className="h-3.5 w-3.5" /></Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => moveCourse(i, "down")} disabled={i === selectedCourses.length - 1} className="h-7 w-7 p-0 text-slate-500"><ArrowDown className="h-3.5 w-3.5" /></Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeCourse(course.id)} className="h-7 w-7 p-0 text-slate-500 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Link href="/dashboard/manage/paths"><Button type="button" variant="outline">Hủy</Button></Link>
          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      </form>
    </div>
  );
}
