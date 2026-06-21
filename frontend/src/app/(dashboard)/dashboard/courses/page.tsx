"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { courseService } from "@/services/courseService";
import { Course, Category, PageResponse } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, formatPrice } from "@/lib/utils";
import { Search, SlidersHorizontal, BookOpen, Users, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

const LEVEL_COLORS = {
  BEGINNER:     "success",
  INTERMEDIATE: "warning",
  ADVANCED:     "destructive",
} as const;

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER: "Cơ bản",
  INTERMEDIATE: "Trung bình",
  ADVANCED: "Nâng cao"
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<PageResponse<Course> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await courseService.getPublishedCourses({
        keyword: search || undefined,
        categoryId,
        page,
        size: 12,
      });
      setCourses(res.data.data);
    } catch {/* */}
    finally { setLoading(false); }
  }, [search, categoryId, page]);

  useEffect(() => {
    courseService.getCategories().then((r) => setCategories(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const debounce = setTimeout(fetchCourses, 400);
    return () => clearTimeout(debounce);
  }, [fetchCourses]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Khám phá khóa học</h1>
        <p className="text-slate-400 mt-1">Khám phá và đăng ký các khóa học để nâng cao kỹ năng</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Tìm kiếm khóa học..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => { setCategoryId(undefined); setPage(0); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${!categoryId ? "bg-brand-500 text-white" : "bg-slate-800 text-slate-400 hover:text-white"}`}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setCategoryId(cat.id); setPage(0); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${categoryId === cat.id ? "bg-brand-500 text-white" : "bg-slate-800 text-slate-400 hover:text-white"}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      {courses && (
        <p className="text-sm text-slate-500">
          Tìm thấy {courses.totalElements} khóa học
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl shimmer" />
          ))}
        </div>
      ) : courses?.content.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 text-lg font-medium">Không tìm thấy khóa học nào</p>
          <p className="text-slate-500 text-sm mt-1">Hãy thử thay đổi từ khóa hoặc bộ lọc</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {courses?.content.map((course) => (
            <Link key={course.id} href={`/dashboard/courses/${course.id}`}>
              <Card className="hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-1 group cursor-pointer h-full">
                {/* Thumbnail */}
                <div className="relative h-36 rounded-t-2xl overflow-hidden bg-gradient-to-br from-brand-900/50 to-purple-900/50">
                  {course.thumbnailUrl ? (
                    <Image
                      src={course.thumbnailUrl}
                      alt={course.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BookOpen className="h-10 w-10 text-brand-500/50" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant={LEVEL_COLORS[course.level]}>
                      {LEVEL_LABEL[course.level] || course.level}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-4">
                  <h3 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-brand-300 transition-colors mb-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">{course.teacherName}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Users className="h-3 w-3" />
                      {course.enrollmentCount.toLocaleString()} học viên
                    </div>
                    <span className={`text-sm font-bold ${course.price === 0 ? "text-green-400" : "text-white"}`}>
                      {formatPrice(course.price)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {courses && courses.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-slate-400">
            Trang {page + 1} / {courses.totalPages}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setPage(page + 1)}
            disabled={courses.last}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
