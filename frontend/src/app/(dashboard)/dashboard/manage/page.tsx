"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { courseService } from "@/services/courseService";
import { Course } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  PlusCircle, BookOpen, Users, Eye, Edit2, Trash2,
  Globe, FileText, Loader2, BarChart3, TrendingUp, ListVideo
} from "lucide-react";

const STATUS_BADGE: Record<string, "default" | "success" | "secondary"> = {
  PUBLISHED: "success",
  DRAFT:     "secondary",
  ARCHIVED:  "secondary",
};

export default function ManageCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState<number | null>(null);

  useEffect(() => {
    courseService.getMyCourses({ size: 50 })
      .then((r) => setCourses(r.data.data.content))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handlePublish = async (id: number) => {
    setPublishing(id);
    try {
      const res = await courseService.publishCourse(id);
      setCourses((prev) => prev.map((c) => c.id === id ? { ...c, status: "PUBLISHED" } : c));
      toast.success("Course published successfully!");
    } catch {/* */}
    finally { setPublishing(null); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      await courseService.deleteCourse(id);
      setCourses((prev) => prev.filter((c) => c.id !== id));
      toast.success("Course deleted");
    } catch {/* */}
  };

  const totalStudents = courses.reduce((s, c) => s + c.enrollmentCount, 0);
  const published = courses.filter((c) => c.status === "PUBLISHED").length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Courses</h1>
          <p className="text-slate-400 mt-1">Create and manage your courses</p>
        </div>
        <Link href="/dashboard/courses/create">
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" /> New Course
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Courses",  value: courses.length,  icon: BookOpen,   color: "text-brand-400",  bg: "bg-brand-500/10" },
          { label: "Published",      value: published,        icon: Globe,      color: "text-green-400",  bg: "bg-green-500/10" },
          { label: "Total Students", value: totalStudents,    icon: Users,      color: "text-purple-400", bg: "bg-purple-500/10" },
        ].map((s) => (
          <Card key={s.label} className="hover:border-brand-500/20 transition-all">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-slate-500">{s.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Course list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
        </div>
      ) : courses.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <BookOpen className="h-14 w-14 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-300 text-lg font-medium mb-2">No courses yet</p>
            <p className="text-slate-500 text-sm mb-6">Create your first course to get started</p>
            <Link href="/dashboard/courses/create">
              <Button className="gap-2"><PlusCircle className="h-4 w-4" /> Create Course</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => (
            <Card key={course.id} className="hover:border-brand-500/20 transition-all group">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-600/20 to-purple-600/20 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="h-5 w-5 text-brand-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-sm font-semibold text-white truncate">{course.title}</h3>
                      <Badge variant={STATUS_BADGE[course.status]}>{course.status}</Badge>
                      <Badge variant="secondary">{course.level}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {course.enrollmentCount} students
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" /> Created {formatDate(course.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                    {course.status === "DRAFT" && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => handlePublish(course.id)}
                        loading={publishing === course.id}
                        className="gap-1.5"
                      >
                        <Globe className="h-3.5 w-3.5" /> Xuất bản
                      </Button>
                    )}
                    <Link href={`/dashboard/manage/courses/${course.id}/lessons`}>
                      <Button size="sm" variant="outline" className="gap-1.5 border-brand-500/30 text-brand-400 hover:bg-brand-500/10" title="Quản lý bài giảng">
                        <ListVideo className="h-3.5 w-3.5" /> Bài giảng
                      </Button>
                    </Link>
                    <Link href={`/dashboard/courses/${course.id}`}>
                      <Button size="icon-sm" variant="ghost" title="Xem khóa học">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={`/dashboard/courses/${course.id}/edit`}>
                      <Button size="icon-sm" variant="ghost" title="Sửa thông tin">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                      onClick={() => handleDelete(course.id)}
                      title="Xóa khóa học"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
