"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { learningPathService } from "@/services/learningPathService";
import { LearningPath } from "@/types";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BookOpen, ChevronRight, Loader2, Map, GraduationCap,
  CheckCircle2, Sparkles, ArrowRight
} from "lucide-react";
import toast from "react-hot-toast";

export default function LearningPathsPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    learningPathService.getAll()
      .then(res => setPaths(res.data.data))
      .catch(() => toast.error("Không thể tải danh sách lộ trình"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-900/80 via-indigo-900/60 to-purple-900/80 border border-brand-700/30 p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-brand-300 text-sm font-medium mb-2">
            <Sparkles className="h-4 w-4" />
            Học có hệ thống hơn
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">🗺️ Lộ trình học tập</h1>
          <p className="text-slate-400 max-w-xl">
            Khám phá các lộ trình học tập được thiết kế bài bản từ cơ bản đến nâng cao. 
            Đăng ký 1 lần, tự động ghi danh tất cả khóa học trong lộ trình.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard icon={Map} label="Lộ trình" value={paths.length} />
        <StatCard icon={BookOpen} label="Tổng khóa học" value={paths.reduce((s, p) => s + p.totalCourses, 0)} />
        <StatCard icon={GraduationCap} label="Đang theo học" value={paths.filter(p => (p.progressPercent ?? 0) > 0).length} />
      </div>

      {/* Path Grid */}
      {paths.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Map className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg">Chưa có lộ trình học tập nào được công khai.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {paths.map(path => (
            <PathCard key={path.id} path={path} />
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: React.ComponentType<{className?: string}>; label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
          <Icon className="h-5 w-5 text-brand-400" />
        </div>
        <div>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function PathCard({ path }: { path: LearningPath }) {
  const progress = path.progressPercent ?? 0;
  const isStarted = progress > 0;
  const isCompleted = progress >= 100;

  return (
    <Link href={`/dashboard/paths/${path.id}`}>
      <Card className="group h-full overflow-hidden hover:border-brand-500/40 transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/10 cursor-pointer">
        {/* Thumbnail */}
        <div className="relative h-44 bg-gradient-to-br from-slate-800 to-slate-900 overflow-hidden">
          {path.thumbnailUrl ? (
            <img src={path.thumbnailUrl} alt={path.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Map className="h-16 w-16 text-slate-600" />
            </div>
          )}
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {isCompleted && (
              <Badge className="bg-green-500/90 text-white text-xs">
                <CheckCircle2 className="h-3 w-3 mr-1" /> Hoàn thành
              </Badge>
            )}
            {!path.isPublished && (
              <Badge variant="secondary" className="text-xs">Draft</Badge>
            )}
          </div>
          {/* Course count badge */}
          <div className="absolute bottom-3 right-3">
            <Badge variant="secondary" className="bg-black/60 text-white border-0 text-xs">
              <BookOpen className="h-3 w-3 mr-1" />
              {path.totalCourses} khóa học
            </Badge>
          </div>
        </div>

        <CardContent className="p-5 space-y-3">
          <div>
            <h3 className="font-bold text-white group-hover:text-brand-300 transition-colors line-clamp-2 mb-1">
              {path.title}
            </h3>
            {path.description && (
              <p className="text-slate-500 text-sm line-clamp-2">{path.description}</p>
            )}
          </div>

          <p className="text-xs text-slate-600">Tạo bởi {path.creatorName}</p>

          {/* Progress (chỉ hiển thị nếu đã bắt đầu) */}
          {isStarted && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Tiến độ</span>
                <span className={isCompleted ? "text-green-400" : "text-brand-400"}>
                  {path.completedCourses}/{path.totalCourses} khóa
                </span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
          )}

          {/* CTA */}
          <Button
            variant={isStarted ? "outline" : "default"}
            size="sm"
            className="w-full gap-2 mt-2"
          >
            {isCompleted ? (
              <><CheckCircle2 className="h-4 w-4 text-green-400" /> Xem lại</>
            ) : isStarted ? (
              <>Tiếp tục học <ArrowRight className="h-4 w-4" /></>
            ) : (
              <>Xem lộ trình <ChevronRight className="h-4 w-4" /></>
            )}
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
}
