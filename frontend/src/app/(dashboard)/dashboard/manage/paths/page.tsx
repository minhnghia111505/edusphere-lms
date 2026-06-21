"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { learningPathService } from "@/services/learningPathService";
import { LearningPath } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus, Pencil, Trash2, Loader2, Map, BookOpen,
  Eye, EyeOff, ArrowRight
} from "lucide-react";
import toast from "react-hot-toast";

export default function ManagePathsPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  const load = () => {
    learningPathService.getManagePaths()
      .then(res => setPaths(res.data.data))
      .catch(() => toast.error("Không thể tải danh sách lộ trình"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Bạn có chắc muốn xóa lộ trình "${title}"?`)) return;
    setDeleting(id);
    try {
      await learningPathService.delete(id);
      toast.success("Xóa lộ trình thành công");
      setPaths(prev => prev.filter(p => p.id !== id));
    } catch {
      toast.error("Xóa thất bại");
    } finally {
      setDeleting(null);
    }
  };

  const handleTogglePublish = async (path: LearningPath) => {
    try {
      await learningPathService.update(path.id, { isPublished: !path.isPublished });
      toast.success(path.isPublished ? "Đã ẩn lộ trình" : "Đã công khai lộ trình");
      load();
    } catch {
      toast.error("Thao tác thất bại");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Quản lý Lộ trình</h1>
          <p className="text-slate-400 text-sm mt-1">Tạo và quản lý các lộ trình học tập của bạn</p>
        </div>
        <Link href="/dashboard/manage/paths/create">
          <Button className="gap-2 shadow-lg shadow-brand-500/25">
            <Plus className="h-4 w-4" />
            Tạo lộ trình mới
          </Button>
        </Link>
      </div>

      {/* List */}
      {paths.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Map className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg mb-4">Bạn chưa tạo lộ trình học tập nào.</p>
          <Link href="/dashboard/manage/paths/create">
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Tạo lộ trình đầu tiên
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {paths.map(path => (
            <Card key={path.id} className="hover:border-slate-600 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  {/* Thumbnail */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-800 flex-shrink-0">
                    {path.thumbnailUrl ? (
                      <img src={path.thumbnailUrl} alt={path.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Map className="h-8 w-8 text-slate-600" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-white truncate">{path.title}</h3>
                      <Badge variant={path.isPublished ? "success" : "secondary"} className="flex-shrink-0 text-xs">
                        {path.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    {path.description && (
                      <p className="text-slate-500 text-sm line-clamp-1 mb-2">{path.description}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5" />
                        {path.totalCourses} khóa học
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link href={`/dashboard/paths/${path.id}`}>
                      <Button variant="ghost" size="sm" className="gap-1.5 text-slate-400 hover:text-white">
                        <ArrowRight className="h-4 w-4" />
                        Xem
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleTogglePublish(path)}
                      className="gap-1.5 text-slate-400 hover:text-white"
                      title={path.isPublished ? "Ẩn lộ trình" : "Công khai"}
                    >
                      {path.isPublished ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Link href={`/dashboard/manage/paths/${path.id}/edit`}>
                      <Button variant="ghost" size="sm" className="gap-1.5 text-slate-400 hover:text-brand-400">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(path.id, path.title)}
                      disabled={deleting === path.id}
                      className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                    >
                      {deleting === path.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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
